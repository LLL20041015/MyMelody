'use client';

import { useRef } from 'react';
import { HOME } from './storeContent';
import { usePrefersReducedMotion, useScrollProgress } from './useScrollProgress';

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export default function PersonalOutroSection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const raw = useScrollProgress(ref);
  const progress = reduced ? 1 : raw;
  const reveal = clamp((progress - 0.08) / 0.58);

  return (
    <section id="end" ref={ref} className="relative h-[190vh] bg-foreground">
      <div className="sticky top-0 h-screen overflow-hidden bg-foreground text-background">
        <div className="absolute inset-0 bg-background" style={{ opacity: 1 - reveal }} aria-hidden />
        <div className="pointer-events-none absolute inset-3 border border-background/12 sm:inset-5" />

        <header className="absolute inset-x-0 top-0 z-30 flex items-start justify-between px-5 pt-6 font-mono uppercase sm:px-9 sm:pt-8">
          <div>
            <p className="text-[11px] leading-none tracking-[0.26em] text-background/82">{HOME.name}</p>
            <p className="mt-2 text-[9px] tracking-[0.22em] text-background/45">End state</p>
          </div>
          <p className="text-right text-[9px] uppercase leading-relaxed tracking-[0.22em] text-background/45">
            Personal index
            <br />
            Always changing
          </p>
        </header>

        <div className="absolute inset-x-0 top-[17%] z-10 px-5 sm:px-9">
          <h2
            className="text-[clamp(4.8rem,15vw,15rem)] font-extralight uppercase leading-[0.72] tracking-normal text-background"
            style={{
              opacity: reveal,
              transform: `translateY(${lerp(90, 0, reveal)}px)`,
            }}
          >
            Thanks
            <br />
            for
            <br />
            reading
          </h2>
        </div>

        <div
          className="absolute bottom-28 left-5 z-20 max-w-[620px] border-t border-background/18 pt-5 text-lg leading-relaxed text-background/64 sm:bottom-24 sm:left-auto sm:right-9 sm:w-[520px] sm:text-2xl"
          style={{
            opacity: reveal,
            transform: `translateY(${lerp(56, 0, reveal)}px)`,
          }}
        >
          <p>{HOME.chineseIntro}</p>
          <div className="mt-7 flex flex-wrap gap-3 font-mono text-[10px] uppercase tracking-[0.2em]">
            <a
              href="mailto:hello@example.com"
              className="rounded-full border border-background/52 px-5 py-3 text-background transition hover:bg-background hover:text-foreground"
            >
              Let us talk
            </a>
            <a
              href="#top"
              className="rounded-full border border-background/22 px-5 py-3 text-background/65 transition hover:border-background/60 hover:text-background"
            >
              Back to top
            </a>
          </div>
        </div>

        <footer className="absolute inset-x-0 bottom-0 z-30 overflow-hidden border-t border-background/12 px-5 py-5 font-mono text-[10px] uppercase tracking-[0.24em] text-background/36 sm:px-9">
          <span className="silencio-marquee block whitespace-nowrap">
            {HOME.name} / locations / timeline / thoughts / self / {HOME.name} /
          </span>
        </footer>
      </div>
    </section>
  );
}
