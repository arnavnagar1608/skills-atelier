import {
  setProgrammaticScrollActive,
  startTickertapeScrollSound,
  type ScrollSoundHandle,
} from './sound';

let activeScrollAnimation: number | null = null;
let activeScrollSound: ScrollSoundHandle | null = null;

/**
 * Smoothly scrolls the window to an element by ID, accounting for the sticky
 * site header and any visible sticky section sub-navigation bar.
 */
export function smoothScrollToElement(targetId: string, extraOffset = 14): boolean {
  const target = document.getElementById(targetId);
  if (!target) return false;

  if (activeScrollAnimation !== null) {
    cancelAnimationFrame(activeScrollAnimation);
    activeScrollAnimation = null;
    setProgrammaticScrollActive(false);
  }
  if (activeScrollSound) {
    activeScrollSound.stop();
    activeScrollSound = null;
  }

  const headerEl = document.querySelector<HTMLElement>('.site-header');
  const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 0;

  const mobileTocEl = document.querySelector<HTMLElement>('.pc-mobile-toc');
  const mobileTocHeight =
    mobileTocEl && window.getComputedStyle(mobileTocEl).display !== 'none'
      ? mobileTocEl.getBoundingClientRect().height
      : 0;

  const targetTop = Math.max(
    0,
    window.scrollY + target.getBoundingClientRect().top - headerHeight - mobileTocHeight - extraOffset,
  );

  const startY = window.scrollY;
  const distance = targetTop - startY;
  if (Math.abs(distance) < 2) return true;

  const duration = Math.min(620, Math.max(320, Math.abs(distance) * 0.35));
  const startTime = performance.now();
  setProgrammaticScrollActive(true);
  let scrollSound: ScrollSoundHandle | null = null;

  const easeInOutCubic = (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  function step(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeInOutCubic(progress);
    window.scrollTo(0, startY + distance * eased);

    if (!scrollSound && elapsed > 0) {
      scrollSound = startTickertapeScrollSound();
      activeScrollSound = scrollSound;
    }
    scrollSound?.updateProgress(progress);

    if (progress < 1) {
      activeScrollAnimation = requestAnimationFrame(step);
    } else {
      activeScrollAnimation = null;
      setProgrammaticScrollActive(false);
      if (scrollSound) {
        scrollSound.stop();
        if (activeScrollSound === scrollSound) {
          activeScrollSound = null;
        }
      }
    }
  }

  activeScrollAnimation = requestAnimationFrame(step);
  return true;
}
