import { useEffect, useState } from 'react';
import { Jelly } from 'ldrs/react';
import 'ldrs/react/Jelly.css';
import { siteConfig } from '../config/site.config';
import { startLoaderStalkSound } from '../utils/sound';

declare global {
  interface Window {
    /** Optional global readiness Promise a custom backend/SDK script can attach before load. */
    __ATELIER_BACKEND_READY__?: Promise<unknown>;
  }
}

interface SiteLoaderProps {
  leaving: boolean;
}

/**
 * Full-screen <Jelly /> splash screen rendered above initial site markup until
 * BOTH the minimum display time (2.8s) AND full document/font/image/backend readiness finish.
 */
export function SiteLoader({ leaving }: SiteLoaderProps) {
  return (
    <div
      className={`site-loader ${leaving ? 'site-loader--leaving' : ''}`.trim()}
      role="status"
      aria-live="polite"
      aria-label={siteConfig.loader.ariaLabel}
    >
      <Jelly
        size={siteConfig.loader.size}
        speed={siteConfig.loader.speed}
        color={siteConfig.loader.color}
      />
    </div>
  );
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

/**
 * Coordinates the initial splash gate: waits at least `minDurationMs` (default 2800ms)
 * AND waits until DOM assets, fonts, eager images, optional backend health, and initial paint settle.
 */
export function useInitialSiteLoader() {
  const enabled: boolean = siteConfig.loader.enabled;
  const [isContentReady, setIsContentReady] = useState<boolean>(!enabled);
  const [isLoaderLeaving, setIsLoaderLeaving] = useState<boolean>(false);
  const [isLoaderMounted, setIsLoaderMounted] = useState<boolean>(enabled);

  useEffect(() => {
    if (!enabled) return;

    let cancelled = false;
    const abortController = new AbortController();
    let fadeTimer: number | undefined;
    let minTimer: number | undefined;

    document.documentElement.classList.add('is-site-loading');
    const loaderAudio = startLoaderStalkSound();

    const minDelayPromise = new Promise<void>((resolve) => {
      minTimer = window.setTimeout(resolve, siteConfig.loader.minDurationMs);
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
      setIsContentReady(true);
      setIsLoaderLeaving(true);

      fadeTimer = window.setTimeout(() => {
        if (!cancelled) {
          setIsLoaderMounted(false);
        }
      }, LOADER_FADE_MS);
    });

    return () => {
      cancelled = true;
      abortController.abort();
      loaderAudio.stop();
      if (minTimer !== undefined) window.clearTimeout(minTimer);
      if (fadeTimer !== undefined) window.clearTimeout(fadeTimer);
      document.documentElement.classList.remove('is-site-loading');
    };
  }, [enabled]);

  return {
    isContentReady,
    isLoaderLeaving,
    isLoaderMounted,
  };
}
