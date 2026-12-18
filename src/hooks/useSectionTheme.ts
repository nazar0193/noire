import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Scroll-driven chapter colours. Any element with data-theme="ink|paper|sand|…"
 * that crosses the middle of the viewport sets the page background and text
 * colour; CSS transitions do the cross-fade.
 */
/** Browser-chrome tint per chapter (mobile address bar, PWA title bar). */
const CHROME: Record<string, string> = { ink: '#121110', paper: '#f2ede4', sand: '#ddd2c1', umber: '#241c16' };

export function useSectionTheme() {
  const { pathname } = useLocation();
  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;
    const update = () => {
      raf = 0;
      const els = document.querySelectorAll<HTMLElement>('[data-theme]');
      const mid = window.innerHeight * 0.5;
      let theme = 'ink';
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) theme = el.dataset.theme || 'ink';
      });
      if (root.dataset.chapter !== theme) {
        root.dataset.chapter = theme;
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', CHROME[theme] ?? CHROME.ink);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    // Wait a beat for the new route to mount
    const t = window.setTimeout(update, 60);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);
}
