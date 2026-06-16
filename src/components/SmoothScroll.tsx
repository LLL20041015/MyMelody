'use client';

import { useEffect } from 'react';

// Assembled modules sit ~1.68 viewports down the 300vh hero stage.
const MODULES_VIEWPORT_FACTOR = 1.68;

// Lightweight Lenis-style smooth scroll for the home page: it hijacks the wheel
// and eases the real scroll position toward a target, so the whole page glides
// instead of stepping. It also owns the "return to the modules view" restore
// when arriving from a sub-page. Mounted only on the home route (via page.tsx).
export default function SmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const modulesPos = () => MODULES_VIEWPORT_FACTOR * (window.innerHeight || 1);

    // Returning from a module detail lands on the assembled module view.
    let restored = false;
    try {
      if (sessionStorage.getItem('returnTo') === 'modules') {
        sessionStorage.removeItem('returnTo');
        restored = true;
      }
    } catch {}
    if (restored) {
      const jump = () => window.scrollTo({ top: modulesPos(), behavior: 'instant' });
      jump();
      requestAnimationFrame(() => requestAnimationFrame(jump));
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    // Touch / reduced motion keep native scrolling; just make the restore stick.
    if (reduceMotion || coarse) {
      if (!restored) return;
      const t = window.setTimeout(() => window.scrollTo({ top: modulesPos(), behavior: 'instant' }), 140);
      return () => window.clearTimeout(t);
    }

    const EASE = 0.1;
    let target = restored ? modulesPos() : window.scrollY;
    let current = target;
    if (restored) window.scrollTo({ top: current, behavior: 'instant' });
    // Briefly swallow wheel input so trackpad fling after the back gesture cannot
    // carry the page off the restored modules view.
    const lockUntil = restored ? performance.now() + 420 : 0;
    let raf = 0;
    let running = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const tick = () => {
      const delta = target - current;
      current += delta * EASE;
      if (Math.abs(delta) < 0.5) {
        current = target;
        window.scrollTo({ top: current, behavior: 'instant' });
        running = false;
        return;
      }
      window.scrollTo({ top: current, behavior: 'instant' });
      raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return; // pinch-zoom
      event.preventDefault();
      if (performance.now() < lockUntil) return; // absorb residual fling
      if (!running) {
        current = window.scrollY;
        target = window.scrollY;
      }
      target = Math.min(Math.max(target + event.deltaY, 0), maxScroll());
      start();
    };

    // keyboard / scrollbar / programmatic scrolls keep the engine in sync
    const onScroll = () => {
      if (running || performance.now() < lockUntil) return;
      current = window.scrollY;
      target = window.scrollY;
    };

    const onResize = () => {
      target = Math.min(target, maxScroll());
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return null;
}
