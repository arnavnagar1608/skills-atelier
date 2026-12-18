const TAU = Math.PI * 2;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const db = (value: number) => Math.pow(10, value / 20);

export interface LoaderAudioHandle {
  stop: () => void;
}

interface BootstrapLoaderAudioHandle extends LoaderAudioHandle {
  isStopped?: () => boolean;
}

declare global {
  interface Window {
    __ATELIER_AUDIO_CTX__?: AudioContext;
    __ATELIER_LOADER_START_TS__?: number;
    __ATELIER_LOADER_BYTES__?: Uint8Array;
    __ATELIER_LOADER_BUFFER__?: Promise<AudioBuffer>;
    __ATELIER_LOADER_AUDIO__?: BootstrapLoaderAudioHandle;
  }
}

let sharedAudioCtx: AudioContext | null = null;

let cachedDewBufferPromise: Promise<AudioBuffer> | null = null;
let resolvedDewBuffer: AudioBuffer | null = null;

let cachedScrollBufferPromise: Promise<AudioBuffer> | null = null;
let resolvedScrollBuffer: AudioBuffer | null = null;

let cachedTickertapeBufferPromise: Promise<AudioBuffer> | null = null;
let resolvedTickertapeBuffer: AudioBuffer | null = null;

let cachedLoaderBubblesPromise: Promise<AudioBuffer> | null = null;
let resolvedLoaderBubblesBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    if (window.__ATELIER_AUDIO_CTX__ && window.__ATELIER_AUDIO_CTX__.state !== 'closed') {
      sharedAudioCtx = window.__ATELIER_AUDIO_CTX__;
      return sharedAudioCtx;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedAudioCtx = new AudioCtx({ latencyHint: 'interactive' });
    window.__ATELIER_AUDIO_CTX__ = sharedAudioCtx;
  }
  return sharedAudioCtx;
}

function primeAudioContext(ctx: AudioContext): void {
  try {
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => undefined);
    }
    const silent = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = silent;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore hardware prime errors
  }
}

function getTargetSampleRate(): number {
  if (typeof window !== 'undefined' && window.__ATELIER_AUDIO_CTX__) {
    return window.__ATELIER_AUDIO_CTX__.sampleRate;
  }
  if (sharedAudioCtx) {
    return sharedAudioCtx.sampleRate;
  }
  return 44100;
}

function scheduleIdleTask(task: () => void, fallbackDelayMs: number): void {
  if (typeof window === 'undefined') return;
  const ric = (
    window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    }
  ).requestIdleCallback;
  if (typeof ric === 'function') {
    ric(() => task(), { timeout: fallbackDelayMs + 400 });
  } else {
    window.setTimeout(task, fallbackDelayMs);
  }
}

function seededRandom(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Fast room impulse generator using recurrence multipliers instead of per-sample Math.pow/Math.exp.
 */
function createRoomImpulse(
  context: BaseAudioContext,
  decay: number,
  predelay: number,
  damp: number,
  seed: number
): AudioBuffer {
  const rate = context.sampleRate;
  const length = Math.ceil((decay * 1.15 + predelay) * rate);
  const buffer = context.createBuffer(2, length, rate);
  const taps = [0.0071, 0.0113, 0.0167, 0.0229, 0.0311, 0.0373];

  const startIdx = Math.max(0, Math.ceil(predelay * rate));
  const swellSamples = Math.max(1, Math.round(0.004 * rate));
  const invSwell = 1 / swellSamples;
  const envStep = Math.exp(-6.9 / (decay * rate));
  const BLOCK = 16;
  const dampBlockStep = Math.pow(0.18, BLOCK / (decay * rate));
  const negTauOverRate = -TAU / rate;

  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    const next = seededRandom(seed * 31 + channel * 977 + 17);
    let low = 0;
    let energy = 0;

    const initialTime = Math.max(0, startIdx / rate - predelay);
    let env = Math.exp((-6.9 * initialTime) / decay);
    let dampFactor = Math.pow(0.18, initialTime / decay);
    let a = 1 - Math.exp(negTauOverRate * (damp * dampFactor + 300));
    let blockCountdown = BLOCK;

    for (let i = startIdx; i < length; i += 1) {
      if (blockCountdown === 0) {
        dampFactor *= dampBlockStep;
        a = 1 - Math.exp(negTauOverRate * (damp * dampFactor + 300));
        blockCountdown = BLOCK;
      }
      blockCountdown -= 1;

      low += a * (next() * 2 - 1 - low);
      const relIdx = i - startIdx;
      const swell = relIdx < swellSamples ? relIdx * invSwell : 1;
      const value = low * env * swell;
      data[i] = value;
      energy += value * value;
      env *= envStep;
    }

    const rmsScale = Math.sqrt(energy / Math.max(1, length)) * 3;
    for (let idx = 0; idx < taps.length; idx += 1) {
      const at = Math.round((predelay + taps[idx] * (channel ? 1.13 : 1)) * rate);
      if (at < length) data[at] += (0.5 - idx * 0.06) * rmsScale;
    }

    let total = 0;
    for (let i = startIdx; i < length; i += 1) total += data[i] * data[i];
    const scale = 1 / Math.sqrt(Math.max(total, 1e-12));
    for (let i = startIdx; i < length; i += 1) data[i] *= scale;
  }

  return buffer;
}

function applyCurve(
  param: AudioParam,
  shape: (time: number) => number,
  start: number,
  length: number,
  rate: number,
  map = (v: number) => v
) {
  const steps = clamp(Math.ceil(length * rate), 2, 4096);
  const values = new Float32Array(steps);
  const invSteps = 1 / (steps - 1);
  for (let i = 0; i < steps; i += 1) {
    values[i] = map(shape(i * invSteps * length));
  }
  param.value = values[0];
  param.setValueCurveAtTime(values, start, length);
}

/**
 * O(N) sliding-window RMS loudness measurement using cumulative energy prefix sums.
 */
function measureLoudnessFast(channels: Float32Array[], length: number, rate: number): number {
  if (length <= 0) return 0;
  const numChannels = channels.length;
  const windowSize = Math.min(length, Math.max(1, Math.round(rate * 0.05)));
  const step = Math.max(1, Math.round(windowSize / 2));

  const prefix = new Float64Array(length + 1);
  if (numChannels === 2) {
    const c0 = channels[0];
    const c1 = channels[1];
    let acc = 0;
    for (let i = 0; i < length; i += 1) {
      const s0 = c0[i];
      const s1 = c1[i];
      acc += s0 * s0 + s1 * s1;
      prefix[i + 1] = acc;
    }
  } else {
    let acc = 0;
    for (let i = 0; i < length; i += 1) {
      for (let c = 0; c < numChannels; c += 1) {
        const s = channels[c][i];
        acc += s * s;
      }
      prefix[i + 1] = acc;
    }
  }

  let best = 0;
  for (let start = 0; start < length; start += step) {
    const stop = Math.min(length, start + windowSize);
    const sum = prefix[stop] - prefix[start];
    const meanSq = sum / ((stop - start) * numChannels);
    if (meanSq > best) best = meanSq;
  }
  return Math.sqrt(best);
}

function finalizeBuffer(buffer: AudioBuffer, targetLoudnessDb: number): AudioBuffer {
  const rate = buffer.sampleRate;
  const numChannels = buffer.numberOfChannels;
  const channels = Array.from({ length: numChannels }, (_, idx) => buffer.getChannelData(idx));
  const floor = db(-70);

  let first = channels[0].length;
  for (let c = 0; c < numChannels; c += 1) {
    const data = channels[c];
    for (let i = 0; i < first; i += 1) {
      if (Math.abs(data[i]) > floor) {
        first = i;
        break;
      }
    }
  }

  const lead = Math.max(0, first - Math.round(rate * 0.002));
  if (lead > 0) {
    for (let c = 0; c < numChannels; c += 1) {
      const data = channels[c];
      data.copyWithin(0, lead);
      data.fill(0, data.length - lead);
    }
  }

  let last = 0;
  for (let c = 0; c < numChannels; c += 1) {
    const data = channels[c];
    for (let i = data.length - 1; i > last; i -= 1) {
      if (Math.abs(data[i]) > floor) {
        last = i;
        break;
      }
    }
  }

  const length = Math.max(1, Math.min(buffer.length, last + Math.round(rate * 0.02)));
  const fadeOut = Math.min(Math.round(rate * 0.02), length);
  const fadeIn = Math.max(1, Math.round(rate * 0.0006));

  let sumAll = 0;
  for (let c = 0; c < numChannels; c += 1) {
    const data = channels[c];
    for (let i = 0; i < length; i += 1) sumAll += data[i];
  }
  const mean = sumAll / (length * numChannels);

  const level = measureLoudnessFast(channels, length, rate);
  const target = db(targetLoudnessDb);
  let gain = level > 1e-6 ? target / level : 1;

  let peak = 0;
  for (let c = 0; c < numChannels; c += 1) {
    const data = channels[c];
    for (let i = 0; i < length; i += 1) {
      const absVal = Math.abs(data[i] - mean);
      if (absVal > peak) peak = absVal;
    }
  }
  if (peak * gain > db(-1)) {
    gain = db(-1) / peak;
  }

  const trimmed = new AudioBuffer({
    length,
    numberOfChannels: numChannels,
    sampleRate: rate,
  });

  const fadeStartIdx = length - fadeOut;
  for (let c = 0; c < numChannels; c += 1) {
    const data = channels[c];
    const out = trimmed.getChannelData(c);
    for (let i = 0; i < length; i += 1) {
      let value = (data[i] - mean) * gain;
      if (i < fadeIn) value *= Math.sin(((i / fadeIn) * Math.PI) / 2);
      if (i > fadeStartIdx) {
        const remaining = length - i;
        value *= 0.5 - 0.5 * Math.cos((remaining / fadeOut) * Math.PI);
      }
      out[i] = value > 0.999 ? 0.999 : value < -0.999 ? -0.999 : value;
    }
  }

  return trimmed;
}

const midiToHz = (midi: number) => Number((440 * Math.pow(2, (midi - 69) / 12)).toFixed(2));

function canPlayOpusWebm(): boolean {
  if (typeof Audio === 'undefined') return false;
  try {
    return new Audio().canPlayType('audio/webm; codecs="opus"') !== '';
  } catch {
    return false;
  }
}

function fetchAndDecodeAudio(ctx: AudioContext, url: string): Promise<AudioBuffer> {
  return fetch(url)
    .then((res) => {
      if (!res.ok) throw new Error(`Failed to load ${url}`);
      return res.arrayBuffer();
    })
    .then((arr) => ctx.decodeAudioData(arr));
}

function getLoaderBubblesBuffer(ctx: AudioContext): Promise<AudioBuffer> {
  if (resolvedLoaderBubblesBuffer) {
    return Promise.resolve(resolvedLoaderBubblesBuffer);
  }
  if (!cachedLoaderBubblesPromise) {
    const loadWithMp3Fallback = () => {
      const preferredUrl = canPlayOpusWebm()
        ? '/audio/loader-bubbles.webm'
        : '/audio/loader-bubbles.mp3';
      return fetchAndDecodeAudio(ctx, preferredUrl).catch(() =>
        preferredUrl.endsWith('.mp3')
          ? Promise.reject(new Error('Failed to decode loader-bubbles.mp3'))
          : fetchAndDecodeAudio(ctx, '/audio/loader-bubbles.mp3')
      );
    };

    let sourcePromise: Promise<AudioBuffer>;
    if (typeof window !== 'undefined' && window.__ATELIER_LOADER_BUFFER__) {
      sourcePromise = window.__ATELIER_LOADER_BUFFER__.catch(() => loadWithMp3Fallback());
    } else if (typeof window !== 'undefined' && window.__ATELIER_LOADER_BYTES__) {
      const copy = window.__ATELIER_LOADER_BYTES__.buffer.slice(0) as ArrayBuffer;
      sourcePromise = ctx.decodeAudioData(copy).catch(() => loadWithMp3Fallback());
    } else {
      sourcePromise = loadWithMp3Fallback();
    }

    cachedLoaderBubblesPromise = sourcePromise
      .then((buf) => {
        resolvedLoaderBubblesBuffer = buf;
        return buf;
      })
      .catch((err) => {
        cachedLoaderBubblesPromise = null;
        throw err;
      });
  }
  return cachedLoaderBubblesPromise;
}

let activeLoaderHandle: LoaderAudioHandle | null = null;

/**
 * Starts (or adopts the pre-React inline bootstrap handle for) a single looping
 * loader sound for as long as the loading screen is active.
 */
export function startLoaderStalkSound(): LoaderAudioHandle {
  if (activeLoaderHandle) {
    return activeLoaderHandle;
  }

  if (typeof window !== 'undefined' && window.__ATELIER_LOADER_AUDIO__) {
    const bootHandle = window.__ATELIER_LOADER_AUDIO__;
    if (!bootHandle.isStopped || !bootHandle.isStopped()) {
      const wrapped: LoaderAudioHandle = {
        stop: () => {
          activeLoaderHandle = null;
          bootHandle.stop();
        },
      };
      activeLoaderHandle = wrapped;
      return wrapped;
    }
  }

  let stopped = false;
  let source: AudioBufferSourceNode | null = null;
  let gainNode: GainNode | null = null;
  let resumeListenerActive = false;

  const ctx = getAudioContext();

  const startWithDecodedBuffer = (buffer: AudioBuffer): boolean => {
    if (stopped || source || !ctx || ctx.state !== 'running') return false;
    try {
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.loop = true;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(1.35, ctx.currentTime + 0.06);

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.knee.value = 6;
      limiter.ratio.value = 4;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.15;

      node.connect(gain);
      gain.connect(limiter);
      limiter.connect(ctx.destination);
      node.start(0);

      source = node;
      gainNode = gain;
      detachUnlockListeners();
      return true;
    } catch {
      return false;
    }
  };

  const tryResumeAndPlay = () => {
    if (stopped || source || !ctx) return;
    if (ctx.state === 'suspended') {
      primeAudioContext(ctx);
      void ctx
        .resume()
        .then(() => {
          if (!stopped && !source && resolvedLoaderBubblesBuffer) {
            startWithDecodedBuffer(resolvedLoaderBubblesBuffer);
          }
        })
        .catch(() => undefined);
    }
    if (resolvedLoaderBubblesBuffer) {
      startWithDecodedBuffer(resolvedLoaderBubblesBuffer);
    }
  };

  const unlockEvents = [
    'pointerdown',
    'pointerup',
    'mousedown',
    'touchstart',
    'touchmove',
    'touchend',
    'click',
    'keydown',
    'wheel',
  ] as const;

  const attachUnlockListeners = () => {
    if (resumeListenerActive || typeof window === 'undefined') return;
    resumeListenerActive = true;
    for (const evt of unlockEvents) {
      window.addEventListener(evt, tryResumeAndPlay, { capture: true, passive: true });
    }
  };

  const detachUnlockListeners = () => {
    if (!resumeListenerActive || typeof window === 'undefined') return;
    resumeListenerActive = false;
    for (const evt of unlockEvents) {
      window.removeEventListener(evt, tryResumeAndPlay, { capture: true });
    }
  };

  if (ctx) {
    attachUnlockListeners();
    tryResumeAndPlay();
    // Eagerly decode in parallel — NEVER gated behind `await ctx.resume()`
    void getLoaderBubblesBuffer(ctx)
      .then((buffer) => {
        if (!startWithDecodedBuffer(buffer)) {
          tryResumeAndPlay();
        }
      })
      .catch(() => undefined);
  }

  const handle: LoaderAudioHandle = {
    stop: () => {
      if (activeLoaderHandle === handle) {
        activeLoaderHandle = null;
      }
      if (stopped) return;
      stopped = true;
      detachUnlockListeners();
      try {
        if (source && gainNode && ctx) {
          const now = ctx.currentTime;
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(Math.max(0.001, gainNode.gain.value), now);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          const srcToStop = source;
          window.setTimeout(() => {
            try {
              srcToStop.stop();
              srcToStop.disconnect();
            } catch {
              // Already stopped
            }
          }, 160);
        } else if (source) {
          source.stop();
          source.disconnect();
        }
      } catch {
        // Ignore stop errors
      }
      source = null;
      gainNode = null;
    },
  };
  activeLoaderHandle = handle;
  return handle;
}

/**
 * Renders the React Bits Sound Lab "Dew" preset ("A round, liquid pop that lifts as it lands").
 */
async function renderDewBuffer(rate: number): Promise<AudioBuffer> {
  const reverbMix = 0.1;
  const reverbDecay = 0.32;
  const reverbPredelay = 0.01;
  const reverbDamp = 5000;
  const body = 0.18;
  const end = body + reverbDecay * 1.1 + reverbPredelay + 0.05;

  const offline = new OfflineAudioContext(2, Math.ceil(end * rate), rate);
  const bus = offline.createGain();
  const nyquist = rate / 2 - 100;

  const layers = [
    { from: 380, to: 820, time: 0.045, attack: 0.003, decay: 0.07, gainDb: 0 },
    { from: 190, to: 410, time: 0.045, attack: 0.003, decay: 0.045, gainDb: -17 },
  ];

  const k = 5;
  const expNegK = Math.exp(-k);
  const invDenom = 1 / (1 - expNegK);
  const fall = (y: number) => (Math.exp(-k * y) - expNegK) * invDenom;

  for (const layer of layers) {
    const span = Math.min(layer.attack + layer.decay + 0.01, end);
    const out = offline.createGain();
    out.gain.value = db(layer.gainDb);
    out.connect(bus);

    const amp = offline.createGain();
    applyCurve(
      amp.gain,
      (t) => {
        if (t <= 0) return 0;
        if (t < layer.attack) return Math.sin(((t / layer.attack) * Math.PI) / 2);
        const dt = t - layer.attack;
        if (dt < layer.decay) return fall(dt / layer.decay);
        return 0;
      },
      0,
      span,
      600
    );
    amp.connect(out);

    const osc = offline.createOscillator();
    osc.type = 'sine';
    const ratio = layer.to / layer.from;
    applyCurve(
      osc.frequency,
      (t) => {
        const y = clamp(t / layer.time, 0, 1);
        const oneMinusY = 1 - y;
        const e = 1 - oneMinusY * oneMinusY;
        return layer.from * Math.pow(ratio, e);
      },
      0,
      span,
      400,
      (v) => clamp(v, 1, nyquist)
    );
    osc.connect(amp);
    osc.start(0);
    osc.stop(span);
  }

  const highpass = offline.createBiquadFilter();
  highpass.type = 'highpass';
  highpass.frequency.value = 24;
  highpass.Q.value = 0.6;

  const lowpass = offline.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = clamp(6500, 400, rate / 2 - 200);
  lowpass.Q.value = 0.5;

  bus.connect(highpass);
  highpass.connect(lowpass);

  const mix = offline.createGain();
  lowpass.connect(mix);

  const convolver = offline.createConvolver();
  convolver.normalize = false;
  convolver.buffer = createRoomImpulse(offline, reverbDecay, reverbPredelay, reverbDamp, 14);

  const wet = offline.createGain();
  wet.gain.value = reverbMix * 2.2;
  lowpass.connect(convolver);
  convolver.connect(wet);
  wet.connect(mix);

  mix.connect(offline.destination);

  const rendered = await offline.startRendering();
  return finalizeBuffer(rendered, -14);
}

function getDewBuffer(rate = getTargetSampleRate()): Promise<AudioBuffer> {
  if (resolvedDewBuffer) return Promise.resolve(resolvedDewBuffer);
  if (!cachedDewBufferPromise) {
    cachedDewBufferPromise = renderDewBuffer(rate)
      .then((buf) => {
        resolvedDewBuffer = buf;
        return buf;
      })
      .catch((err) => {
        cachedDewBufferPromise = null;
        throw err;
      });
  }
  return cachedDewBufferPromise;
}

/**
 * Renders a soft, subtle liquid tick for user scrolling (~45ms, -28 dB).
 */
async function renderScrollTickBuffer(rate: number): Promise<AudioBuffer> {
  const span = 0.055;
  const offline = new OfflineAudioContext(2, Math.ceil((span + 0.04) * rate), rate);
  const nyquist = rate / 2 - 100;

  const amp = offline.createGain();
  const attack = 0.002;
  const decay = 0.038;
  const k = 6;
  const expNegK = Math.exp(-k);
  const invDenom = 1 / (1 - expNegK);
  const fall = (y: number) => (Math.exp(-k * y) - expNegK) * invDenom;

  applyCurve(
    amp.gain,
    (t) => {
      if (t <= 0) return 0;
      if (t < attack) return Math.sin(((t / attack) * Math.PI) / 2);
      const dt = t - attack;
      if (dt < decay) return fall(dt / decay);
      return 0;
    },
    0,
    span,
    600
  );

  const osc = offline.createOscillator();
  osc.type = 'sine';
  const ratio = 760 / 520;
  applyCurve(
    osc.frequency,
    (t) => {
      const y = clamp(t / 0.025, 0, 1);
      const oneMinusY = 1 - y;
      const e = 1 - oneMinusY * oneMinusY;
      return 520 * Math.pow(ratio, e);
    },
    0,
    span,
    400,
    (v) => clamp(v, 1, nyquist)
  );

  const lowpass = offline.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = clamp(3600, 400, rate / 2 - 200);
  lowpass.Q.value = 0.5;

  osc.connect(amp);
  amp.connect(lowpass);
  lowpass.connect(offline.destination);
  osc.start(0);
  osc.stop(span);

  const rendered = await offline.startRendering();
  return finalizeBuffer(rendered, -28);
}

function getScrollTickBuffer(rate = getTargetSampleRate()): Promise<AudioBuffer> {
  if (resolvedScrollBuffer) return Promise.resolve(resolvedScrollBuffer);
  if (!cachedScrollBufferPromise) {
    cachedScrollBufferPromise = renderScrollTickBuffer(rate)
      .then((buf) => {
        resolvedScrollBuffer = buf;
        return buf;
      })
      .catch((err) => {
        cachedScrollBufferPromise = null;
        throw err;
      });
  }
  return cachedScrollBufferPromise;
}

/**
 * Renders React Bits Sound Lab "Tickertape" preset with tuned params:
 * #sound=tickertape&pitch=2&tone=0.04&length=0.79&space=-0.66&punch=0.15&variation=0.1
 */
async function renderTickertapeBuffer(rate: number): Promise<AudioBuffer> {
  const pitchMul = Math.pow(2, 2 / 12);
  const lengthScale = 0.79;
  const punchGain = db(0.15 * 6);
  const count = 14;
  const gap = 0.045 * lengthScale;
  const decay = 0.015 * lengthScale;
  const baseFreq = midiToHz(86) * pitchMul;
  const rand = seededRandom(333);

  const reverbMix = Math.max(0, 0.06 * (1 - 0.66));
  const reverbDecay = 0.2 * (1 - 0.66 * 0.5);
  const totalDuration = count * gap + decay + reverbDecay + 0.08;

  const offline = new OfflineAudioContext(2, Math.ceil(totalDuration * rate), rate);
  const bus = offline.createGain();
  const nyquist = rate / 2 - 100;

  const attack = 0.0015;
  const span = attack + decay + 0.008;
  const k = 6;
  const expNegK = Math.exp(-k);
  const invDenom = 1 / (1 - expNegK);
  const fall = (y: number) => (Math.exp(-k * y) - expNegK) * invDenom;

  // Precompute shared amplitude envelope curve once for all 14 ticks
  const curveSteps = clamp(Math.ceil(span * 600), 2, 4096);
  const sharedAmpCurve = new Float32Array(curveSteps);
  const invCurveSteps = 1 / (curveSteps - 1);
  for (let i = 0; i < curveSteps; i += 1) {
    const t = i * invCurveSteps * span;
    if (t <= 0) sharedAmpCurve[i] = 0;
    else if (t < attack) sharedAmpCurve[i] = Math.sin(((t / attack) * Math.PI) / 2);
    else {
      const dt = t - attack;
      sharedAmpCurve[i] = dt < decay ? fall(dt / decay) : 0;
    }
  }

  let at = 0;
  for (let idx = 0; idx < count; idx += 1) {
    const jitter = 1 + (rand() - 0.5) * 0.1;
    const freq = clamp(baseFreq * jitter, 40, nyquist);
    const gainDb = -rand() * 2;
    const pan = clamp((rand() * 2 - 1) * 0.25, -1, 1);

    const out = offline.createGain();
    out.gain.value = db(gainDb) * punchGain;

    const panner = offline.createStereoPanner();
    panner.pan.value = pan;
    out.connect(panner);
    panner.connect(bus);

    const amp = offline.createGain();
    amp.gain.value = sharedAmpCurve[0];
    amp.gain.setValueCurveAtTime(sharedAmpCurve, at, span);
    amp.connect(out);

    const osc = offline.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(amp);
    osc.start(at);
    osc.stop(at + span);

    at += gap;
  }

  const lowpass = offline.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = clamp(7000 * Math.pow(2, 0.04 * 1.5), 400, rate / 2 - 200);
  lowpass.Q.value = 0.5;
  bus.connect(lowpass);

  const mix = offline.createGain();
  lowpass.connect(mix);

  if (reverbMix > 0.001) {
    const convolver = offline.createConvolver();
    convolver.normalize = false;
    convolver.buffer = createRoomImpulse(offline, reverbDecay, 0.01, 5000, 333);
    const wet = offline.createGain();
    wet.gain.value = reverbMix * 2;
    lowpass.connect(convolver);
    convolver.connect(wet);
    wet.connect(mix);
  }

  mix.connect(offline.destination);
  const rendered = await offline.startRendering();
  return finalizeBuffer(rendered, -12);
}

function getTickertapeBuffer(rate = getTargetSampleRate()): Promise<AudioBuffer> {
  if (resolvedTickertapeBuffer) return Promise.resolve(resolvedTickertapeBuffer);
  if (!cachedTickertapeBufferPromise) {
    cachedTickertapeBufferPromise = renderTickertapeBuffer(rate)
      .then((buf) => {
        resolvedTickertapeBuffer = buf;
        return buf;
      })
      .catch((err) => {
        cachedTickertapeBufferPromise = null;
        throw err;
      });
  }
  return cachedTickertapeBufferPromise;
}

const TICKERTAPE_PEAK_GAIN = 0.24;

export interface ScrollSoundHandle {
  updateProgress: (progress: number) => void;
  stop: () => void;
}

/**
 * Plays the tuned Tickertape sound while a navbar smooth-scroll animation runs,
 * gently fading out as the scroll approaches its destination.
 * Uses a synchronous zero-latency fast path when the buffer is pre-warmed.
 */
export function startTickertapeScrollSound(): ScrollSoundHandle {
  let stopped = false;
  let source: AudioBufferSourceNode | null = null;
  let gainNode: GainNode | null = null;

  const playBufferSync = (ctx: AudioContext, buffer: AudioBuffer) => {
    if (stopped || source) return;
    const node = ctx.createBufferSource();
    node.buffer = buffer;
    node.loop = false;
    node.onended = () => {
      if (source === node) {
        source = null;
        gainNode = null;
      }
    };

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(TICKERTAPE_PEAK_GAIN, ctx.currentTime + 0.03);

    node.connect(gain);
    gain.connect(ctx.destination);
    node.start(0);

    source = node;
    gainNode = gain;
  };

  try {
    const ctx = getAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }
      if (resolvedTickertapeBuffer && ctx.state === 'running') {
        playBufferSync(ctx, resolvedTickertapeBuffer);
      } else {
        void (async () => {
          try {
            if (ctx.state === 'suspended') {
              await ctx.resume();
            }
            if (ctx.state !== 'running' || stopped) return;
            const buffer =
              resolvedTickertapeBuffer ?? (await getTickertapeBuffer(ctx.sampleRate));
            playBufferSync(ctx, buffer);
          } catch {
            // Ignore audio errors
          }
        })();
      }
    }
  } catch {
    // Ignore audio errors
  }

  return {
    updateProgress: (progress: number) => {
      if (stopped || !gainNode || !sharedAudioCtx) return;
      const p = clamp(progress, 0, 1);
      if (p > 0.55) {
        const fade = Math.max(0.02, 1 - (p - 0.55) / 0.45);
        gainNode.gain.setTargetAtTime(
          TICKERTAPE_PEAK_GAIN * fade,
          sharedAudioCtx.currentTime,
          0.035
        );
      }
    },
    stop: () => {
      if (stopped) return;
      stopped = true;
      try {
        const ctx = sharedAudioCtx;
        if (source && gainNode && ctx) {
          const now = ctx.currentTime;
          gainNode.gain.cancelScheduledValues(now);
          gainNode.gain.setValueAtTime(Math.max(0.001, gainNode.gain.value), now);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
          const srcToStop = source;
          window.setTimeout(() => {
            try {
              srcToStop.stop();
              srcToStop.disconnect();
            } catch {
              // Already stopped
            }
          }, 160);
        } else if (source) {
          source.stop();
          source.disconnect();
        }
      } catch {
        // Ignore stop errors
      }
      source = null;
      gainNode = null;
    },
  };
}

export function unlockAudio(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      primeAudioContext(ctx);
    }
    if (!resolvedDewBuffer) {
      void getDewBuffer(ctx.sampleRate).catch(() => undefined);
    }
    if (!resolvedTickertapeBuffer) {
      void getTickertapeBuffer(ctx.sampleRate).catch(() => undefined);
    }
  } catch {
    // Ignore audio initialization failures
  }
}

export async function playDewSound(): Promise<void> {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state !== 'running') {
      void ctx.resume().catch(() => undefined);
    }

    // Zero-latency synchronous fast path when buffer is pre-warmed
    if (resolvedDewBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = resolvedDewBuffer;

      const gain = ctx.createGain();
      gain.gain.value = 1.25;

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return;
    }

    if (ctx.state !== 'running') {
      await ctx.resume();
    }
    const buffer = await getDewBuffer(ctx.sampleRate);
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    gain.gain.value = 1.25;

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore audio errors if blocked by browser policy or unsupported environment
  }
}

export async function playScrollTickSound(): Promise<void> {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    if (ctx.state !== 'running') {
      void ctx.resume().catch(() => undefined);
    }

    if (resolvedScrollBuffer) {
      const source = ctx.createBufferSource();
      source.buffer = resolvedScrollBuffer;

      const gain = ctx.createGain();
      gain.gain.value = 1;

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return;
    }

    if (ctx.state !== 'running') {
      await ctx.resume();
    }
    const buffer = await getScrollTickBuffer(ctx.sampleRate);
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const gain = ctx.createGain();
    gain.gain.value = 1;

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore audio errors if blocked by browser policy or unsupported environment
  }
}

const CLICKABLE_SELECTOR = [
  'button:not(:disabled)',
  '[role="button"]:not([aria-disabled="true"])',
  '[role="tab"]:not([aria-disabled="true"])',
  '[role="menuitem"]:not([aria-disabled="true"])',
  'summary',
  'a[href]:not([aria-disabled="true"])',
  '.skill-card',
  '.related-skill-card',
  '.reel-card',
  'input[type="button"]:not(:disabled)',
  'input[type="submit"]:not(:disabled)',
  'input[type="reset"]:not(:disabled)',
].join(', ');

export function installButtonClickSound(): () => void {
  if (typeof OfflineAudioContext !== 'undefined') {
    // Defer synthesis off the critical initial paint frame so loader screen & loader audio get 100% priority
    scheduleIdleTask(() => {
      void getDewBuffer(getTargetSampleRate()).catch(() => undefined);
    }, 30);
  }

  function onGestureStart() {
    unlockAudio();
  }

  function onDocumentClick(event: MouseEvent) {
    if (!event.isTrusted) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const clickable = target.closest(CLICKABLE_SELECTOR);
    if (!clickable) return;
    void playDewSound();
  }

  document.addEventListener('pointerdown', onGestureStart, { capture: true, passive: true });
  document.addEventListener('pointerup', onGestureStart, { capture: true, passive: true });
  document.addEventListener('touchstart', onGestureStart, { capture: true, passive: true });
  document.addEventListener('touchend', onGestureStart, { capture: true, passive: true });
  document.addEventListener('keydown', onGestureStart, { capture: true, passive: true });
  document.addEventListener('click', onDocumentClick, { capture: true });

  return () => {
    document.removeEventListener('pointerdown', onGestureStart, { capture: true });
    document.removeEventListener('pointerup', onGestureStart, { capture: true });
    document.removeEventListener('touchstart', onGestureStart, { capture: true });
    document.removeEventListener('touchend', onGestureStart, { capture: true });
    document.removeEventListener('keydown', onGestureStart, { capture: true });
    document.removeEventListener('click', onDocumentClick, { capture: true });
  };
}

let programmaticScrollDepth = 0;

export function setProgrammaticScrollActive(active: boolean): void {
  programmaticScrollDepth = Math.max(0, programmaticScrollDepth + (active ? 1 : -1));
}

/**
 * Plays the tuned Tickertape sound during normal user scrolling (wheel, touch, scrollbar, keyboard),
 * fading out smoothly ~140ms after the user stops scrolling.
 */
export function installUserScrollSound(): () => void {
  if (typeof OfflineAudioContext !== 'undefined') {
    scheduleIdleTask(() => {
      void getTickertapeBuffer(getTargetSampleRate()).catch(() => undefined);
    }, 80);
  }

  let activeHandle: ScrollSoundHandle | null = null;
  let idleTimer: number | undefined;
  let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;

  function onUserScroll() {
    if (programmaticScrollDepth > 0) {
      lastScrollY = window.scrollY;
      return;
    }

    const delta = Math.abs(window.scrollY - lastScrollY);
    lastScrollY = window.scrollY;
    if (delta < 4) return;

    if (!activeHandle) {
      activeHandle = startTickertapeScrollSound();
    }

    if (idleTimer !== undefined) {
      window.clearTimeout(idleTimer);
    }

    idleTimer = window.setTimeout(() => {
      if (activeHandle) {
        activeHandle.stop();
        activeHandle = null;
      }
      idleTimer = undefined;
    }, 45);
  }

  function onMobileGestureUnlock() {
    unlockAudio();
  }

  window.addEventListener('touchstart', onMobileGestureUnlock, { passive: true });
  window.addEventListener('touchmove', onMobileGestureUnlock, { passive: true });
  window.addEventListener('touchend', onMobileGestureUnlock, { passive: true });
  window.addEventListener('wheel', onMobileGestureUnlock, { passive: true });
  window.addEventListener('scroll', onUserScroll, { passive: true });

  return () => {
    window.removeEventListener('touchstart', onMobileGestureUnlock);
    window.removeEventListener('touchmove', onMobileGestureUnlock);
    window.removeEventListener('touchend', onMobileGestureUnlock);
    window.removeEventListener('wheel', onMobileGestureUnlock);
    window.removeEventListener('scroll', onUserScroll);
    if (idleTimer !== undefined) {
      window.clearTimeout(idleTimer);
    }
    if (activeHandle) {
      activeHandle.stop();
      activeHandle = null;
    }
  };
}

export function installScrollSound(): () => void {
  if (typeof OfflineAudioContext !== 'undefined') {
    scheduleIdleTask(() => {
      void getScrollTickBuffer(getTargetSampleRate()).catch(() => undefined);
    }, 120);
  }

  let lastScrollY = typeof window !== 'undefined' ? window.scrollY : 0;
  let accumulatedDelta = 0;
  let lastTickTime = 0;
  let lastUserScrollInput = 0;

  const STEP_PX = 140;
  const MIN_INTERVAL_MS = 90;
  const USER_INPUT_WINDOW_MS = 1200;

  function onUserScrollGesture() {
    lastUserScrollInput = performance.now();
    unlockAudio();
  }

  function onScroll() {
    const currentY = window.scrollY;
    const delta = Math.abs(currentY - lastScrollY);
    lastScrollY = currentY;

    const now = performance.now();
    if (now - lastUserScrollInput > USER_INPUT_WINDOW_MS) {
      accumulatedDelta = 0;
      return;
    }

    accumulatedDelta += delta;
    if (accumulatedDelta >= STEP_PX && now - lastTickTime >= MIN_INTERVAL_MS) {
      accumulatedDelta = 0;
      lastTickTime = now;
      void playScrollTickSound();
    }
  }

  window.addEventListener('wheel', onUserScrollGesture, { passive: true });
  window.addEventListener('touchmove', onUserScrollGesture, { passive: true });
  window.addEventListener('keydown', onUserScrollGesture, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });

  return () => {
    window.removeEventListener('wheel', onUserScrollGesture);
    window.removeEventListener('touchmove', onUserScrollGesture);
    window.removeEventListener('keydown', onUserScrollGesture);
    window.removeEventListener('scroll', onScroll);
  };
}
