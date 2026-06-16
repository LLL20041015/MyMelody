'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';

interface ComingSoonProps {
  index: string; // e.g. M01
  en: string; // e.g. Works
  title: string; // e.g. 个人作品
  subtitle: string; // e.g. 我在做什么？
}

// A calm "under development" landing for a module that isn't built yet. Mirrors
// the cold-grey poster language and fades in on mount so the home module-expand
// transition hands off seamlessly.
export default function ComingSoon({ index, en, title, subtitle }: ComingSoonProps) {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const frame = requestAnimationFrame(() => {
      el.style.opacity = '1';
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <main
      ref={rootRef}
      className="personal-surface relative flex min-h-[100dvh] flex-col items-center justify-center px-6 text-foreground"
      style={{ backgroundColor: 'var(--background)', opacity: 0, transition: 'opacity 420ms ease' }}
    >
      <header className="personal-micro absolute right-5 top-6 sm:right-9 sm:top-8">
        <Link
          href="/"
          scroll={false}
          onClick={() => {
            try {
              sessionStorage.setItem('returnTo', 'modules');
            } catch {}
          }}
          className="border border-foreground/20 bg-background/46 px-4 py-2 backdrop-blur-md transition hover:bg-foreground hover:text-background active:translate-y-px"
        >
          Back
        </Link>
      </header>

      <div className="ideas-rise w-full max-w-[42rem]">
        <p className="personal-micro text-foreground/45">
          {index} · {en}
        </p>
        <h1 className="poster mt-5 text-[3.4rem] leading-[0.86] text-foreground sm:text-[5rem]">
          {title}
        </h1>
        <p className="personal-copy mt-5 text-lg leading-relaxed text-foreground/55">{subtitle}</p>

        <div className="mt-10 flex items-center gap-3 border-t border-foreground/12 pt-7">
          <span className="h-1.5 w-1.5 rounded-full bg-foreground/55 motion-safe:animate-pulse" aria-hidden />
          <span className="personal-micro text-foreground/55">Work in progress</span>
        </div>
        <p className="personal-copy mt-4 text-base leading-relaxed text-foreground/50">
          此模块正在开发中，敬请期待。
        </p>
      </div>
    </main>
  );
}
