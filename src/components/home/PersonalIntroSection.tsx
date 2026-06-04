'use client';

import { useRef } from 'react';
import { HOME } from './storeContent';
import { usePrefersReducedMotion, useScrollProgress } from './useScrollProgress';

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const KINETIC_LINES = [
  { text: 'GOOD', fromX: -9 },
  { text: 'THINKING AS', fromX: 8 },
  { text: 'A BASIS', fromX: -4 },
];

export default function PersonalIntroSection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const raw = useScrollProgress(ref);
  const progress = reduced ? 1 : raw;
  const title = ease(clamp(progress / 0.36));
  const phrase = ease(clamp((progress - 0.16) / 0.62));
  const details = ease(clamp((progress - 0.58) / 0.3));

  return (
    <section id="intro" ref={ref} className="relative h-[260vh] bg-background">
      <div className="personal-surface sticky top-0 h-screen overflow-hidden bg-background">
        <div className="pointer-events-none absolute inset-3 border border-foreground/10 sm:inset-5" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-foreground/16" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-foreground/16" />

        <header className="absolute inset-x-0 top-0 z-30 flex items-start justify-between px-5 pt-6 font-mono uppercase sm:px-9 sm:pt-8">
          <div>
            <p className="text-[11px] leading-none tracking-[0.26em] text-foreground">{HOME.name}</p>
            <p className="mt-2 text-[9px] tracking-[0.24em] text-foreground/45">{HOME.title}</p>
          </div>
          <div className="text-right text-[9px] leading-relaxed tracking-[0.22em] text-foreground/45">
            {HOME.location}
            <br />
            Selected words
          </div>
        </header>

        <div className="pointer-events-none absolute left-5 top-1/2 z-20 hidden -translate-y-1/2 font-sans text-[30px] font-light uppercase leading-none tracking-normal text-foreground/88 [writing-mode:vertical-rl] sm:block">
          Personal index @ self service
        </div>
        <div className="pointer-events-none absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 font-mono text-[11px] uppercase leading-none tracking-[0.2em] text-foreground/36 [writing-mode:vertical-rl] sm:block">
          locations / time / ideas / self
        </div>

        <p
          className="absolute left-1/2 top-[13%] z-30 hidden -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.14em] text-foreground/55 sm:block"
          style={{
            opacity: 1 - phrase * 0.18,
            transform: `translateX(-50%) translateY(${lerp(0, -14, phrase)}px)`,
          }}
        >
          Lulei Liu @ personal index
        </p>

        <div
          className="absolute inset-x-0 top-[18%] z-10 px-5 text-center sm:top-[14%]"
          style={{
            opacity: 1 - title,
            transform: `translateY(${lerp(0, -116, title)}px) scale(${lerp(1, 0.9, title)})`,
          }}
        >
          <p className="mx-auto mb-5 max-w-xl text-sm leading-relaxed text-foreground/48 sm:text-base">
            {HOME.chineseIntro}
          </p>
          <h1 className="mx-auto max-w-[1180px] text-[clamp(5.2rem,15vw,15rem)] font-extralight uppercase leading-[0.72] tracking-normal text-foreground">
            <span className="block">Lulei</span>
            <span className="block">Liu</span>
          </h1>
        </div>

        <div
          className="absolute inset-x-0 top-[25%] z-20 px-5 text-center sm:top-[23%]"
          style={{ opacity: phrase }}
        >
          <div className="mx-auto max-w-[1280px]">
            <h2 className="text-[clamp(4.6rem,12.4vw,13rem)] font-extralight uppercase leading-[0.82] tracking-normal text-foreground">
              {KINETIC_LINES.map((line, index) => {
                const local = ease(clamp((phrase * KINETIC_LINES.length - index) / 1.7));
                return (
                  <span
                    key={line.text}
                    className="block will-change-transform"
                    style={{
                      opacity: local,
                      transform: `translate3d(${lerp(line.fromX, 0, local)}vw, ${lerp(58, 0, local)}px, 0) scale(${lerp(0.96, 1, local)})`,
                    }}
                  >
                    {line.text}
                  </span>
                );
              })}
            </h2>
            <p
              className="mx-auto mt-8 max-w-[650px] text-[clamp(1rem,2vw,1.7rem)] leading-relaxed text-foreground/56"
              style={{
                opacity: details,
                transform: `translateY(${lerp(34, 0, details)}px)`,
              }}
            >
              {HOME.intro}
            </p>
          </div>
        </div>

        <div
          className="absolute bottom-[11%] left-1/2 z-20 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground/42"
          style={{ opacity: details }}
        >
          Scroll to discover
        </div>

        <footer className="absolute inset-x-0 bottom-0 z-30 overflow-hidden border-t border-foreground/12 px-5 py-5 font-mono text-[10px] uppercase tracking-[0.24em] text-foreground/42 sm:px-9">
          <span className="silencio-marquee block whitespace-nowrap">
            Welcome to a personal index / places / timeline / thoughts / self / Welcome to a personal index /
          </span>
        </footer>
      </div>
    </section>
  );
}
