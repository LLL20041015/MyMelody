'use client';

import { useEffect } from 'react';

const EDGE_EPSILON = 1;

function hasScrollableAncestor(target: EventTarget | null, deltaY: number) {
  if (!(target instanceof Element) || deltaY === 0) return false;

  let element: Element | null = target;

  while (element && element !== document.body && element !== document.documentElement) {
    const style = window.getComputedStyle(element);
    const scrollsY = style.overflowY === 'auto' || style.overflowY === 'scroll';

    if (scrollsY && element.scrollHeight > element.clientHeight + EDGE_EPSILON) {
      const canScrollUp = element.scrollTop > EDGE_EPSILON;
      const canScrollDown =
        element.scrollTop + element.clientHeight < element.scrollHeight - EDGE_EPSILON;

      if ((deltaY < 0 && canScrollUp) || (deltaY > 0 && canScrollDown)) {
        return true;
      }
    }

    element = element.parentElement;
  }

  return false;
}

function shouldLockBoundary(deltaY: number, target: EventTarget | null) {
  if (deltaY === 0 || hasScrollableAncestor(target, deltaY)) return false;

  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const scrollHeight = Math.max(
    document.body.scrollHeight,
    document.documentElement.scrollHeight,
  );
  const maxScrollTop = Math.max(0, scrollHeight - window.innerHeight);
  const atTop = scrollTop <= EDGE_EPSILON;
  const atBottom = scrollTop >= maxScrollTop - EDGE_EPSILON;

  return (atTop && deltaY < 0) || (atBottom && deltaY > 0);
}

export default function ScrollBoundaryLock() {
  useEffect(() => {
    let lastTouchY = 0;

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;

      if (shouldLockBoundary(event.deltaY, event.target)) {
        event.preventDefault();
      }
    };

    const onTouchStart = (event: TouchEvent) => {
      lastTouchY = event.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (event: TouchEvent) => {
      const currentY = event.touches[0]?.clientY ?? lastTouchY;
      const deltaY = lastTouchY - currentY;
      lastTouchY = currentY;

      if (shouldLockBoundary(deltaY, event.target)) {
        event.preventDefault();
      }
    };

    window.addEventListener('wheel', onWheel, { capture: true, passive: false });
    window.addEventListener('touchstart', onTouchStart, { capture: true, passive: true });
    window.addEventListener('touchmove', onTouchMove, { capture: true, passive: false });

    return () => {
      window.removeEventListener('wheel', onWheel, { capture: true });
      window.removeEventListener('touchstart', onTouchStart, { capture: true });
      window.removeEventListener('touchmove', onTouchMove, { capture: true });
    };
  }, []);

  return null;
}
