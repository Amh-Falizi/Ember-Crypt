/** Below this height the title, fight info and game over screens shrink to fit. */
const FULL_SIZE_HEIGHT = 430;

/**
 * Keeps the page exactly as big as the part of the screen that is visible.
 * Phone browsers report the old size for a moment after turning the phone, and
 * their own CSS heights can include the address bar, so it is measured here.
 */
export function watchScreenSize(): void {
  const measure = () => {
    const style = document.documentElement.style;
    const typing = document.activeElement instanceof HTMLInputElement;
    const view = window.visualViewport;
    // The keyboard and pinch zoom also shrink the visible part; ignore those
    const visible = view && !typing && Math.abs(view.scale - 1) < 0.01 ? view.height : Infinity;
    const height = Math.min(window.innerHeight, visible);
    style.setProperty('--app-width', `${window.innerWidth}px`);
    style.setProperty('--app-height', `${height}px`);
    style.setProperty('--short-scale', String(Math.min(1, Math.max(0.5, height / FULL_SIZE_HEIGHT))));
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  };
  const settle = () => {
    measure();
    for (const ms of [100, 300, 700, 1500]) window.setTimeout(measure, ms);
  };
  window.addEventListener('resize', measure);
  window.addEventListener('orientationchange', settle);
  window.addEventListener('pageshow', settle);
  window.visualViewport?.addEventListener('resize', measure);
  measure();
}
