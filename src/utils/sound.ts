const TAU = Math.PI * 2;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const db = (value: number) => Math.pow(10, value / 20);

let sharedAudioCtx: AudioContext | null = null;
let cachedDewBufferPromise: Promise<AudioBuffer> | null = null;
let cachedScrollBufferPromise: Promise<AudioBuffer> | null = null;
let cachedTickertapeBufferPromise: Promise<AudioBuffer> | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    sharedAudioCtx = new AudioCtx({ latencyHint: 'interactive' });
  }
  return sharedAudioCtx;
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

  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    const next = seededRandom(seed * 31 + channel * 977 + 17);
    let low = 0;
    let energy = 0;
    for (let i = 0; i < length; i += 1) {
      const time = i / rate - predelay;
      if (time < 0) continue;
      const cutoff = damp * Math.pow(0.18, time / decay) + 300;
      const a = 1 - Math.exp((-TAU * cutoff) / rate);
      low += a * (next() * 2 - 1 - low);
      const swell = Math.min(1, time / 0.004);
      const value = low * Math.exp((-6.9 * time) / decay) * swell;
      data[i] = value;
      energy += value * value;
    }
    taps.forEach((tap, index) => {
      const at = Math.round((predelay + tap * (channel ? 1.13 : 1)) * rate);
      if (at < length) data[at] += (0.5 - index * 0.06) * Math.sqrt(energy / length) * 3;
    });
    let total = 0;
    for (let i = 0; i < length; i += 1) total += data[i] * data[i];
    const scale = 1 / Math.sqrt(Math.max(total, 1e-12));
    for (let i = 0; i < length; i += 1) data[i] *= scale;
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
  for (let i = 0; i < steps; i += 1) {
    values[i] = map(shape((i / (steps - 1)) * length));
  }
  param.value = values[0];
  param.setValueCurveAtTime(values, start, length);
}

function measureLoudness(channels: Float32Array[], rate: number): number {
  const windowSize = Math.max(1, Math.round(rate * 0.05));
  let best = 0;
  const length = channels[0].length;
  for (let start = 0; start < length; start += Math.round(windowSize / 2)) {
    let sum = 0;
    const stop = Math.min(length, start + windowSize);
    for (let i = start; i < stop; i += 1) {
      for (const data of channels) sum += data[i] * data[i];
    }
    best = Math.max(best, sum / ((stop - start) * channels.length));
  }
  return Math.sqrt(best);
}

function finalizeBuffer(buffer: AudioBuffer, targetLoudnessDb: number): AudioBuffer {
  const rate = buffer.sampleRate;
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, idx) =>
    buffer.getChannelData(idx)
  );
  const floor = db(-70);

  let first = channels[0].length;
  channels.forEach((data) => {
    for (let i = 0; i < first; i += 1) {
      if (Math.abs(data[i]) > floor) {
        first = i;
        break;
      }
    }
  });

  const lead = Math.max(0, first - Math.round(rate * 0.002));
  if (lead > 0) {
    channels.forEach((data) => {
      data.copyWithin(0, lead);
      data.fill(0, data.length - lead);
    });
  }

  let last = 0;
  channels.forEach((data) => {
    for (let i = data.length - 1; i > last; i -= 1) {
      if (Math.abs(data[i]) > floor) {
        last = i;
        break;
      }
    }
  });

  const length = Math.min(buffer.length, last + Math.round(rate * 0.02));
  const fadeOut = Math.min(Math.round(rate * 0.02), length);
  const fadeIn = Math.round(rate * 0.0006);

  let mean = 0;
  channels.forEach((data) => {
    for (let i = 0; i < length; i += 1) mean += data[i];
  });
  mean /= length * channels.length;

  const level = measureLoudness(channels, rate);
  const target = db(targetLoudnessDb);
  let gain = level > 1e-6 ? target / level : 1;

  let peak = 0;
  channels.forEach((data) => {
    for (let i = 0; i < length; i += 1) {
      peak = Math.max(peak, Math.abs(data[i] - mean));
    }
  });
  if (peak * gain > db(-1)) {
    gain = db(-1) / peak;
  }

  const trimmed = new AudioBuffer({
    length: Math.max(1, length),
    numberOfChannels: buffer.numberOfChannels,
    sampleRate: rate,
  });

  channels.forEach((data, channelIdx) => {
    const out = trimmed.getChannelData(channelIdx);
    for (let i = 0; i < length; i += 1) {
      let value = (data[i] - mean) * gain;
      if (i < fadeIn) value *= Math.sin(((i / fadeIn) * Math.PI) / 2);
      const remaining = length - i;
      if (remaining < fadeOut) {
        value *= 0.5 - 0.5 * Math.cos((remaining / fadeOut) * Math.PI);
      }
      out[i] = Math.abs(value) > 0.999 ? Math.sign(value) * 0.999 : value;
    }
  });

  return trimmed;
}

const midiToHz = (midi: number) => Number((440 * Math.pow(2, (midi - 69) / 12)).toFixed(2));

export interface LoaderAudioHandle {
  stop: () => void;
}

let cachedLoaderBubblesPromise: Promise<AudioBuffer> | null = null;

async function getLoaderBubblesBuffer(ctx: AudioContext): Promise<AudioBuffer> {
  if (!cachedLoaderBubblesPromise) {
    cachedLoaderBubblesPromise = fetch('/audio/loader-bubbles.mp3')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load loader-bubbles.mp3');
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr));
  }
  return cachedLoaderBubblesPromise;
}

/**
 * Starts the looping "Scroll Digital Bubbles" loader sound for as long as the loading screen is active.
 * Automatically loops while loading is active, and stops cleanly as soon as loading completes.
 * If browser autoplay policy blocks initial audio, it resumes on first pointer/key interaction
 * only while the loader is still active.
 */
export interface LoaderAudioHandle {
  stop: () => void;
}

export function startLoaderStalkSound(): LoaderAudioHandle {
  let stopped = false;
  let source: AudioBufferSourceNode | null = null;
  let gainNode: GainNode | null = null;
  let resumeListenerActive = false;

  const tryStart = async () => {
    if (stopped) return;
    try {
      const ctx = getAudioContext();
      if (!ctx || stopped) return;

      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          // Ignore autoplay restriction until user gesture
        }
      }
      if (ctx.state !== 'running' || stopped) return;

      const buffer = await getLoaderBubblesBuffer(ctx);
      if (stopped || source) return;

      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.loop = true;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(1.35, ctx.currentTime + 0.08);

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.knee.value = 6;
      limiter.ratio.value = 4;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.15;

      node.connect(gain);
      gain.connect(limiter);
      limiter.connect(ctx.destination);
      node.start();

      source = node;
      gainNode = gain;
      detachUnlockListeners();
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  };

  const onGesture = () => {
    if (!stopped) {
      void tryStart();
    }
  };

  const attachUnlockListeners = () => {
    if (resumeListenerActive) return;
    resumeListenerActive = true;
    document.addEventListener('pointerdown', onGesture, { capture: true, passive: true });
    document.addEventListener('keydown', onGesture, { capture: true, passive: true });
  };

  const detachUnlockListeners = () => {
    if (!resumeListenerActive) return;
    resumeListenerActive = false;
    document.removeEventListener('pointerdown', onGesture, { capture: true });
    document.removeEventListener('keydown', onGesture, { capture: true });
  };

  attachUnlockListeners();
  void tryStart();

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      detachUnlockListeners();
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

/**
 * Renders the React Bits Sound Lab "Dew" preset ("A round, liquid pop that lifts as it lands"):
 * - seed: 14, duration: 0.18s, loudness: -19 dB, lowpass: 6500 Hz
 * - room reverb: mix 0.1, decay 0.32s, predelay 0.01s, damp 5000 Hz
 * - layer 1: sine 380 -> 820 Hz (time 0.045s, curve 2), env attack 0.003s / decay 0.07s / curve 5
 * - layer 2: sine 190 -> 410 Hz (time 0.045s, curve 2), gain -17 dB, env attack 0.003s / decay 0.045s / curve 5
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

  for (const layer of layers) {
    const span = Math.min(layer.attack + layer.decay + 0.01, end);
    const out = offline.createGain();
    out.gain.value = db(layer.gainDb);
    out.connect(bus);

    const amp = offline.createGain();
    const k = 5;
    const fall = (y: number) => (Math.exp(-k * y) - Math.exp(-k)) / (1 - Math.exp(-k));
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
    applyCurve(
      osc.frequency,
      (t) => {
        const y = clamp(t / layer.time, 0, 1);
        const e = 1 - Math.pow(1 - y, 2);
        return layer.from * Math.pow(layer.to / layer.from, e);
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

function getDewBuffer(rate = 48000): Promise<AudioBuffer> {
  if (!cachedDewBufferPromise) {
    cachedDewBufferPromise = renderDewBuffer(rate).catch((err) => {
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
  const fall = (y: number) => (Math.exp(-k * y) - Math.exp(-k)) / (1 - Math.exp(-k));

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
  applyCurve(
    osc.frequency,
    (t) => {
      const y = clamp(t / 0.025, 0, 1);
      const e = 1 - Math.pow(1 - y, 2);
      return 520 * Math.pow(760 / 520, e);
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

function getScrollTickBuffer(rate = 48000): Promise<AudioBuffer> {
  if (!cachedScrollBufferPromise) {
    cachedScrollBufferPromise = renderScrollTickBuffer(rate).catch((err) => {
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
  const pitchMul = Math.pow(2, 2 / 12); // pitch = +2 semitones
  const lengthScale = 0.79;
  const punchGain = db(0.15 * 6);
  const count = 14;
  const gap = 0.045 * lengthScale;
  const decay = 0.015 * lengthScale;
  const baseFreq = midiToHz(86) * pitchMul;
  const rand = seededRandom(333);

  const reverbMix = Math.max(0, 0.06 * (1 - 0.66)); // space = -0.66
  const reverbDecay = 0.2 * (1 - 0.66 * 0.5);
  const totalDuration = count * gap + decay + reverbDecay + 0.08;

  const offline = new OfflineAudioContext(2, Math.ceil(totalDuration * rate), rate);
  const bus = offline.createGain();
  const nyquist = rate / 2 - 100;

  let at = 0;
  for (let idx = 0; idx < count; idx += 1) {
    const jitter = 1 + (rand() - 0.5) * 0.1; // variation = 0.1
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
    const attack = 0.0015;
    const span = attack + decay + 0.008;
    const k = 6;
    const fall = (y: number) => (Math.exp(-k * y) - Math.exp(-k)) / (1 - Math.exp(-k));

    applyCurve(
      amp.gain,
      (t) => {
        if (t <= 0) return 0;
        if (t < attack) return Math.sin(((t / attack) * Math.PI) / 2);
        const dt = t - attack;
        if (dt < decay) return fall(dt / decay);
        return 0;
      },
      at,
      span,
      600
    );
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
  lowpass.frequency.value = clamp(7000 * Math.pow(2, 0.04 * 1.5), 400, rate / 2 - 200); // tone = 0.04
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

function getTickertapeBuffer(rate = 48000): Promise<AudioBuffer> {
  if (!cachedTickertapeBufferPromise) {
    cachedTickertapeBufferPromise = renderTickertapeBuffer(rate).catch((err) => {
      cachedTickertapeBufferPromise = null;
      throw err;
    });
  }
  return cachedTickertapeBufferPromise;
}

const TICKERTAPE_PEAK_GAIN = 0.55;

export interface ScrollSoundHandle {
  updateProgress: (progress: number) => void;
  stop: () => void;
}

/**
 * Plays the tuned Tickertape sound while a navbar smooth-scroll animation runs,
 * gently fading out as the scroll approaches its destination.
 */
export function startTickertapeScrollSound(): ScrollSoundHandle {
  let stopped = false;
  let source: AudioBufferSourceNode | null = null;
  let gainNode: GainNode | null = null;

  const startAsync = async () => {
    try {
      const ctx = getAudioContext();
      if (!ctx || stopped) return;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (ctx.state !== 'running' || stopped) return;

      const buffer = await getTickertapeBuffer(ctx.sampleRate);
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
      node.start();

      source = node;
      gainNode = gain;
    } catch {
      // Ignore audio errors
    }
  };

  void startAsync();

  return {
    updateProgress: (progress: number) => {
      if (stopped || !gainNode || !sharedAudioCtx) return;
      const p = clamp(progress, 0, 1);
      // Keep full volume for first 55% of scroll, then smoothly taper down to near-zero at destination
      if (p > 0.55) {
        const fade = Math.max(0.02, 1 - (p - 0.55) / 0.45);
        gainNode.gain.setTargetAtTime(TICKERTAPE_PEAK_GAIN * fade, sharedAudioCtx.currentTime, 0.035);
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
      void ctx.resume();
    }
    void getDewBuffer(ctx.sampleRate).catch(() => undefined);
  } catch {
    // Ignore audio initialization failures
  }
}

export async function playDewSound(): Promise<void> {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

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
    source.start();
  } catch {
    // Ignore audio errors if blocked by browser policy or unsupported environment
  }
}

export async function playScrollTickSound(): Promise<void> {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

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
    source.start();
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
  // Warm up the Dew buffer at default sampleRate so first click has zero render delay
  if (typeof OfflineAudioContext !== 'undefined') {
    void getDewBuffer(48000).catch(() => undefined);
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
  document.addEventListener('keydown', onGestureStart, { capture: true, passive: true });
  document.addEventListener('click', onDocumentClick, { capture: true });

  return () => {
    document.removeEventListener('pointerdown', onGestureStart, { capture: true });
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
    void getTickertapeBuffer(48000).catch(() => undefined);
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
    if (delta < 1) return;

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
    }, 140);
  }

  window.addEventListener('scroll', onUserScroll, { passive: true });

  return () => {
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
    void getScrollTickBuffer(48000).catch(() => undefined);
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
