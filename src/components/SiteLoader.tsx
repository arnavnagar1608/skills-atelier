import { useEffect, useState, type CSSProperties } from 'react';
import { siteConfig } from '../config/site.config';
import { startLoaderStalkSound } from '../utils/sound';

declare global {
  interface Window {
    /** Optional global readiness Promise a custom backend/SDK script can attach before load. */
    __ATELIER_BACKEND_READY__?: Promise<unknown>;
    /** High-resolution timestamp captured immediately when index.html parses. */
    __ATELIER_LOADER_START_TS__?: number;
  }
}

interface SiteLoaderProps {
  leaving: boolean;
}

const INITIAL_LOADER_ID = 'initial-site-loader';

function getPreRenderedLoaderEl(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  return document.getElementById(INITIAL_LOADER_ID);
}

/**
 * Full-screen Jelly splash screen.
 * Adopts the zero-latency `#initial-site-loader` already rendered in `index.html` so the
 * animation starts at 0ms before JS bundles arrive and never resets or flickers on hydration.
 * Falls back to an inline SVG Jelly loader if mounted without the pre-rendered HTML node.
 */
export function SiteLoader({ leaving }: SiteLoaderProps) {
  const [hasPreRenderedNode] = useState<boolean>(() => Boolean(getPreRenderedLoaderEl()));

  useEffect(() => {
    const el = getPreRenderedLoaderEl();
    if (!el) return;

    el.setAttribute('aria-label', siteConfig.loader.ariaLabel);
    const container = el.querySelector<HTMLElement>('.ij-container');
    if (container) {
      container.style.setProperty('--uib-size', `${siteConfig.loader.size}px`);
      container.style.setProperty('--uib-color', siteConfig.loader.color);
      container.style.setProperty('--uib-speed', `${siteConfig.loader.speed}s`);
    }

    if (leaving) {
      el.classList.add('site-loader--leaving');
    } else {
      el.classList.remove('site-loader--leaving');
    }
  }, [leaving]);

  if (hasPreRenderedNode) {
    return null;
  }

  const sizeNum = parseInt(String(siteConfig.loader.size), 10) || 40;
  const halfSize = sizeNum / 2;
  const jellyStyle = {
    '--uib-size': `${sizeNum}px`,
    '--uib-color': siteConfig.loader.color,
    '--uib-speed': `${siteConfig.loader.speed}s`,
  } as CSSProperties;

  return (
    <div
      className={`site-loader ${leaving ? 'site-loader--leaving' : ''}`.trim()}
      role="status"
      aria-live="polite"
      aria-label={siteConfig.loader.ariaLabel}
    >
      <div className="ij-container" style={jellyStyle}>
        <div className="ij-inner">
          <svg
            className="ij-svg"
            x="0px"
            y="0px"
            viewBox={`0 0 ${sizeNum} ${halfSize}`}
            height={halfSize}
            width={sizeNum}
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            <circle className="ij-dot" />
            <circle className="ij-dot" />
            <defs>
              <filter id="ij-ooze-filter">
                <feGaussianBlur in="SourceGraphic" stdDeviation={sizeNum / 8} result="blur" />
                <feColorMatrix
                  in="blur"
                  mode="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7"
                  result="ooze"
                />
                <feBlend in="SourceGraphic" in2="ooze" />
              </filter>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  );
}

function removePreRenderedLoader(): void {
  const el = getPreRenderedLoaderEl();
  if (el && el.parentNode) {
    el.parentNode.removeChild(el);
  }
}

function withSafetyTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T | void> {
  if (timeoutMs <= 0) {
    return promise.catch(() => undefined);
  }
  return new Promise((resolve) => {
    const timer = window.setTimeout(resolve, timeoutMs);
    promise
      .then((value) => {
        window.clearTimeout(timer);
        resolve(value);
      })
      .catch(() => {
        window.clearTimeout(timer);
        resolve();
      });
  });
}

function waitForWindowLoad(timeoutMs: number): Promise<void> {
  if (document.readyState === 'complete') {
    return Promise.resolve();
  }
  const loadPromise = new Promise<void>((resolve) => {
    window.addEventListener('load', () => resolve(), { once: true });
  });
  return withSafetyTimeout(loadPromise, timeoutMs).then(() => undefined);
}

function waitForFontsReady(timeoutMs: number): Promise<void> {
  if (!('fonts' in document) || !document.fonts?.ready) {
    return Promise.resolve();
  }
  return withSafetyTimeout(document.fonts.ready, timeoutMs).then(() => undefined);
}

function waitForInitialImages(timeoutMs: number): Promise<void> {
  const images = Array.from(document.querySelectorAll('img')).filter(
    (img) => img.loading !== 'lazy' && !img.complete
  );
  if (images.length === 0) {
    return Promise.resolve();
  }

  const allImages = Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          const finish = () => {
            if (typeof img.decode === 'function') {
              img.decode().catch(() => undefined).finally(resolve);
            } else {
              resolve();
            }
          };
          img.addEventListener('load', finish, { once: true });
          img.addEventListener('error', () => resolve(), { once: true });
        })
    )
  ).then(() => undefined);

  return withSafetyTimeout(allImages, timeoutMs).then(() => undefined);
}

async function waitForBackendReadiness(
  healthUrl: string,
  timeoutMs: number,
  signal: AbortSignal
): Promise<void> {
  const tasks: Promise<unknown>[] = [];

  if (window.__ATELIER_BACKEND_READY__) {
    tasks.push(withSafetyTimeout(window.__ATELIER_BACKEND_READY__, timeoutMs));
  }

  const trimmedUrl = healthUrl.trim();
  if (trimmedUrl.length > 0) {
    const controller = new AbortController();
    const abortOnUnmount = () => controller.abort();
    signal.addEventListener('abort', abortOnUnmount, { once: true });

    const timer =
      timeoutMs > 0 ? window.setTimeout(() => controller.abort(), timeoutMs) : undefined;

    const healthCheck = fetch(trimmedUrl, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    })
      .catch(() => undefined)
      .finally(() => {
        if (timer !== undefined) window.clearTimeout(timer);
        signal.removeEventListener('abort', abortOnUnmount);
      });

    tasks.push(healthCheck);
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}

function waitForPaintFrames(): Promise<void> {
  return new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

const LOADER_FADE_MS = 280;
let activeLoaderMountCount = 0;

/**
 * Coordinates the initial splash gate: counts elapsed time from `index.html` parse
 * (`__ATELIER_LOADER_START_TS__`) so slow network loads don't double-wait, while fast loads
 * still respect `minDurationMs` (default 2800ms) and full DOM/font/image/backend readiness.
 */
export function useInitialSiteLoader() {
  const enabled: boolean = siteConfig.loader.enabled;
  const [isContentReady, setIsContentReady] = useState<boolean>(!enabled);
  const [isLoaderLeaving, setIsLoaderLeaving] = useState<boolean>(false);
  const [isLoaderMounted, setIsLoaderMounted] = useState<boolean>(enabled);

  useEffect(() => {
    if (!enabled) {
      window.__ATELIER_LOADER_AUDIO__?.stop();
      document.documentElement.classList.remove('is-site-loading');
      removePreRenderedLoader();
      return;
    }

    activeLoaderMountCount += 1;
    let cancelled = false;
    const abortController = new AbortController();
    let fadeTimer: number | undefined;
    let minTimer: number | undefined;

    document.documentElement.classList.add('is-site-loading');
    const loaderAudio = startLoaderStalkSound();

    const bootStart =
      typeof window.__ATELIER_LOADER_START_TS__ === 'number'
        ? window.__ATELIER_LOADER_START_TS__
        : performance.now();
    const elapsedSinceHtmlParse = Math.max(0, performance.now() - bootStart);
    const remainingMinMs = Math.max(0, siteConfig.loader.minDurationMs - elapsedSinceHtmlParse);

    const minDelayPromise = new Promise<void>((resolve) => {
      minTimer = window.setTimeout(resolve, remainingMinMs);
    });

    const readinessPromise = (async () => {
      await Promise.all([
        waitForWindowLoad(siteConfig.loader.assetSafetyTimeoutMs),
        waitForFontsReady(siteConfig.loader.assetSafetyTimeoutMs),
        waitForInitialImages(siteConfig.loader.assetSafetyTimeoutMs),
        waitForBackendReadiness(
          siteConfig.loader.backendHealthUrl,
          siteConfig.loader.backendTimeoutMs,
          abortController.signal
        ),
      ]);
      await waitForPaintFrames();
    })();

    Promise.all([minDelayPromise, readinessPromise]).then(() => {
      if (cancelled) return;

      loaderAudio.stop();
      document.documentElement.classList.remove('is-site-loading');
      getPreRenderedLoaderEl()?.classList.add('site-loader--leaving');
      setIsContentReady(true);
      setIsLoaderLeaving(true);

      fadeTimer = window.setTimeout(() => {
        if (!cancelled) {
          removePreRenderedLoader();
          setIsLoaderMounted(false);
        }
      }, LOADER_FADE_MS);
    });

    return () => {
      cancelled = true;
      activeLoaderMountCount = Math.max(0, activeLoaderMountCount - 1);
      abortController.abort();
      if (minTimer !== undefined) window.clearTimeout(minTimer);
      if (fadeTimer !== undefined) window.clearTimeout(fadeTimer);

      // Guard against React StrictMode simulated unmount-remount stopping pre-React loader audio
      window.setTimeout(() => {
        if (activeLoaderMountCount === 0) {
          loaderAudio.stop();
          document.documentElement.classList.remove('is-site-loading');
          removePreRenderedLoader();
        }
      }, 0);
    };
  }, [enabled]);

  return {
    isContentReady,
    isLoaderLeaving,
    isLoaderMounted,
  };
}
