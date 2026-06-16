'use client';

import { useEffect, useState } from 'react';

// Scroll-driven motion is now written imperatively (ref + rAF) inside each
// component, so there is no shared scroll-progress hook here. We only need a
// reduced-motion signal that components read to gate continuous animation.
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return reduced;
}
