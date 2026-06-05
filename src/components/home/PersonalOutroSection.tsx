'use client';

import { useRef } from 'react';
import { HOME } from './storeContent';
import { usePrefersReducedMotion, useScrollProgress } from './useScrollProgress';

const OUTRO_TITLE = 'ALWAYS IN PROGRESS';
const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export default function PersonalOutroSection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const raw = useScrollProgress(ref);
  const reveal = reduced ? 1 : ease(clamp((raw - 0.08) / 0.66));

  return (
    <section id="end" ref={ref} className="relative h-[170vh] bg-black text-[#f4f0ea]">
      <div className="sticky top-0 min-h-screen overflow-hidden bg-black">
        <div className="pointer-events-none absolute inset-3 border border-white/10 sm:inset-5" />
        <div className="absolute inset-x-0 top-0 h-px bg-white/12" />

        <header className="absolute inset-x-0 top-0 z-30 flex items-start justify-between px-5 pt-6 font-mono uppercase sm:px-9 sm:pt-8">
          <div>
            <p className="text-[11px] leading-none tracking-[0.26em] text-white/82">{HOME.name}</p>
            <p className="mt-2 text-[9px] tracking-[0.22em] text-white/42">End frame / Still moving</p>
          </div>
          <p className="text-right text-[9px] leading-relaxed tracking-[0.22em] text-white/42">
            {HOME.location}
            <br />
            {HOME.title}
          </p>
        </header>

        <div className="grid min-h-screen grid-cols-1 px-5 pb-24 pt-28 sm:px-9 lg:grid-cols-[minmax(0,1fr)_520px] lg:items-end lg:gap-16 lg:pt-20">
          <div
            style={{
              opacity: reveal,
              transform: `translate3d(0, ${lerp(88, 0, reveal)}px, 0)`,
            }}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/38">Closing statement</p>
            <h2
              className="editorial-condensed mt-6 max-w-[960px] text-6xl uppercase leading-[0.78] text-white sm:text-7xl lg:text-8xl xl:text-9xl"
              aria-label={OUTRO_TITLE}
            >
              <span className="block">Always</span>
              <span className="block">in</span>
              <span className="block">progress</span>
            </h2>
          </div>

          <div
            className="mt-14 border-t border-white/14 pt-6 lg:mb-7 lg:mt-0"
            style={{
              opacity: reveal,
              transform: `translate3d(0, ${lerp(58, 0, reveal)}px, 0)`,
            }}
          >
            <p className="text-xl leading-relaxed text-white/60 sm:text-2xl">{HOME.chineseIntro}</p>
            <p className="mt-5 text-base leading-relaxed text-white/36">{HOME.intro}</p>

            <div className="mt-9 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
              <a
                href="mailto:hello@example.com"
                className="inline-flex min-h-12 items-center border border-white/46 px-5 text-white outline-none transition hover:bg-white hover:text-black focus-visible:border-[#b8d98a] focus-visible:text-[#b8d98a]"
              >
                Let us talk
              </a>
              <a
                href="#top"
                className="inline-flex min-h-12 items-center border border-white/18 px-5 text-white/58 outline-none transition hover:border-white/64 hover:text-white focus-visible:border-[#b8d98a] focus-visible:text-[#b8d98a]"
              >
                Back to top
              </a>
            </div>
          </div>
        </div>

        <footer className="absolute inset-x-0 bottom-0 z-30 overflow-hidden border-t border-white/12 px-5 py-5 font-mono text-[10px] uppercase tracking-[0.24em] text-white/32 sm:px-9">
          <span className="editorial-marquee block whitespace-nowrap">
            {HOME.name} / places / timeline / thoughts / self / always in progress / {HOME.name} /
          </span>
        </footer>
      </div>
    </section>
  );
}
