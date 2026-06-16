'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from './home/useScrollProgress';

const STRIP_ITEMS = Array.from({ length: 10 }, (_, index) => index);
// Big bold vertical headline that reveals as you scroll down. Edit freely.
const RAIL_HEADLINE = 'PERSONAL INDEX OF LULEI LIU';

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function WelcomeStrip() {
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLParagraphElement>(null);
  const railMotionRef = useRef<HTMLDivElement>(null);
  // The rail belongs to the home index only — hide it inside module sub-pages.
  const onHome = pathname === '/';

  // Continuous scroll values are written straight to the DOM via refs (one rAF
  // per scroll tick), so the rail never triggers a React re-render while moving.
  useEffect(() => {
    if (!onHome) return;
    const container = containerRef.current;
    const headline = headlineRef.current;
    const railMotion = railMotionRef.current;
    if (!container || !headline || !railMotion) return;

    if (reduced) {
      container.style.opacity = '1';
      headline.style.opacity = '0.92';
      headline.style.transform = 'translate3d(0, 0, 0)';
      railMotion.style.transform = 'translate3d(0, 0, 0)';
      return;
    }

    let frame = 0;
    const update = () => {
      const vh = window.innerHeight || 1;
      const drift = clamp(window.scrollY / Math.max(vh * 1.55, 1));
      const head = ease(clamp((drift - 0.03) / 0.3));

      // The rail leaves together with the GOOD/keyword page, just before 天行健.
      let railFade = 1;
      const hero = document.getElementById('profile');
      if (hero) {
        const rect = hero.getBoundingClientRect();
        const prog = clamp(-rect.top / Math.max(rect.height - vh, 1));
        railFade = 1 - ease(clamp((prog - 0.28) / 0.12));
      }

      container.style.opacity = String(railFade);
      headline.style.opacity = String(head * 0.92);
      headline.style.transform = `translate3d(0, ${lerp(58, -38, drift)}px, 0)`;
      railMotion.style.transform = `translate3d(0, ${lerp(-4, 64, drift)}px, 0)`;
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [reduced, onHome]);

  if (!onHome) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-40 hidden h-[100dvh] items-center gap-4 pl-2.5 sm:flex sm:pl-4"
      style={{ opacity: 1 }}
    >
      <p
        ref={headlineRef}
        className="welcome-rail-headline whitespace-nowrap text-foreground [writing-mode:vertical-rl]"
        style={{ opacity: 0, transform: 'translate3d(0, 58px, 0)' }}
      >
        {RAIL_HEADLINE}
      </p>

      <div
        ref={railMotionRef}
        className="welcome-rail-motion relative flex w-9 justify-center"
        style={{ transform: 'translate3d(0, -4px, 0)' }}
      >
        <div className="welcome-capsule h-[27dvh] min-h-[180px] max-h-[300px] w-9 overflow-hidden rounded-full bg-transparent">
          <div className="welcome-strip-track flex min-h-[200dvh] flex-col items-center gap-6 py-7">
            {STRIP_ITEMS.map((item) => (
              <span
                key={item}
                className="welcome-strip-text whitespace-nowrap text-foreground/55 [writing-mode:vertical-rl]"
              >
                WELCOME TO MYMELODY
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
