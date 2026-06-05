'use client';

import { type CSSProperties, useRef } from 'react';
import { HOME } from './storeContent';
import { usePrefersReducedMotion, useScrollProgress } from './useScrollProgress';

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const HERO_TITLE = 'PERSONAL INDEX OF LULEI LIU';
const HEADLINE = ['PERSONAL', 'INDEX OF', 'LULEI LIU'];
const NAV_ITEMS = [
  { label: 'Profile', href: '#profile' },
  { label: 'Closing', href: '#end' },
];

function InterfaceArtwork({ motion }: { motion: number }) {
  const lift = lerp(34, 0, motion);
  const reveal = `${lerp(18, 0, motion)}%`;

  return (
    <div
      className="editorial-interface relative h-full min-h-[420px] overflow-hidden border border-white/12 bg-[#080808]"
      style={
        {
          '--hero-accent': '#b8d98a',
          opacity: lerp(0.2, 1, motion),
          transform: `translate3d(${lerp(-38, 0, motion)}px, ${lift}px, 0)`,
          clipPath: `inset(${reveal} ${reveal} ${reveal} 0)`,
        } as CSSProperties
      }
      aria-hidden
    >
      <div className="absolute inset-0 editorial-grid-dark" />
      <div className="absolute left-[8%] top-[12%] h-[72%] w-[58%] border border-white/14 bg-white/[0.03]">
        <div className="h-9 border-b border-white/12 bg-white/8" />
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 640 520" preserveAspectRatio="none">
          <path
            d="M44 390 C118 330 126 212 216 206 C306 200 304 338 392 320 C482 302 470 128 596 98"
            fill="none"
            stroke="#d9ecbf"
            strokeWidth="6"
            strokeLinecap="round"
            opacity="0.92"
          />
          <path
            d="M22 246 C110 250 154 160 228 174 C304 188 316 254 386 238 C462 222 492 162 616 178"
            fill="none"
            stroke="#8ab9cf"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.76"
          />
          <path
            d="M90 92 C160 120 192 82 238 108 C296 142 274 218 342 238 C424 262 454 218 574 282"
            fill="none"
            stroke="#e0c55d"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.64"
          />
          {[96, 212, 330, 458, 566].map((x, index) => (
            <circle
              key={x}
              cx={x}
              cy={[388, 208, 236, 218, 104][index]}
              r={index === 1 ? 9 : 6}
              fill="#050505"
              stroke="#f5f0e8"
              strokeWidth="3"
            />
          ))}
        </svg>
        <div className="absolute bottom-6 left-6 font-mono text-[10px] uppercase leading-none tracking-[0.24em] text-white/44">
          Route memory / selected coordinates
        </div>
      </div>

      <div className="absolute bottom-[8%] right-[8%] h-[58%] w-[38%] border-[12px] border-[#d8d8d4] bg-[#f3f1ea] shadow-[0_24px_80px_rgb(0_0_0/0.45)] sm:border-[18px]">
        <div className="absolute inset-0 bg-[#f7f6f1]">
          <svg className="h-full w-full" viewBox="0 0 360 560" preserveAspectRatio="none">
            <path d="M36 420 C118 380 112 226 196 226 C278 226 250 114 340 92" fill="none" stroke="#dcb84f" strokeWidth="5" />
            <path d="M20 166 C78 186 130 130 178 152 C236 178 232 284 326 284" fill="none" stroke="#76b7d1" strokeWidth="4" />
            <path d="M60 92 L118 138 L164 118 L212 184 L290 166" fill="none" stroke="#b66a7c" strokeWidth="3" />
          </svg>
          <div className="absolute left-[18%] top-[28%] h-3 w-3 rounded-full border-2 border-black bg-white" />
          <div className="absolute left-[42%] top-[49%] h-4 w-4 rounded-full border-2 border-black bg-white" />
          <div className="absolute bottom-7 left-1/2 flex w-[72%] -translate-x-1/2 items-center justify-between border border-black/8 bg-white px-4 py-3 font-mono text-[9px] uppercase text-black">
            <span>Now</span>
            <span>Index</span>
          </div>
        </div>
      </div>

      <div className="absolute right-[10%] top-[14%] w-[32%] border border-white/12 bg-black/76 p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/46">Live archive</p>
        <div className="mt-5 space-y-3">
          {['Places', 'Timeline', 'Thoughts', 'Self'].map((item, index) => (
            <div key={item} className="flex items-center gap-3 border-t border-white/10 pt-3">
              <span className="h-2 w-2 bg-[var(--hero-accent)]" />
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/58">
                0{index + 1} / {item}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PersonalIntroSection() {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const raw = useScrollProgress(ref);
  const progress = reduced ? 1 : raw;
  const opening = reduced ? 1 : ease(clamp(0.72 + progress * 0.28));
  const titleMotion = reduced ? 1 : ease(clamp(0.92 + progress * 0.08));
  const bodyMotion = reduced ? 1 : ease(clamp(0.86 + progress * 0.14));

  return (
    <section id="intro" ref={ref} className="relative h-[185vh] bg-black text-[#f4f0ea]">
      <div className="sticky top-0 min-h-screen overflow-hidden bg-black">
        <div className="pointer-events-none absolute inset-3 border border-white/10 sm:inset-5" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/12" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-white/12" />

        <header className="relative z-30 flex items-start justify-between gap-6 px-5 pt-6 font-mono uppercase sm:px-9 sm:pt-8">
          <div>
            <a href="#top" className="text-[11px] leading-none tracking-[0.26em] text-white outline-none transition hover:text-white/72 focus-visible:text-[#b8d98a]">
              {HOME.name}
            </a>
            <p className="mt-2 text-[9px] tracking-[0.24em] text-white/42">{HOME.location} / {HOME.title}</p>
          </div>
          <nav className="flex flex-col items-end gap-2 text-[9px] tracking-[0.22em] text-white/44 sm:flex-row sm:gap-5">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} className="outline-none transition hover:text-white focus-visible:text-[#b8d98a]">
                {item.label}
              </a>
            ))}
          </nav>
        </header>

        <div className="relative z-10 grid min-h-[calc(100vh-5rem)] grid-cols-1 gap-9 px-5 pb-12 pt-10 sm:px-9 lg:grid-cols-[minmax(0,0.92fr)_minmax(440px,0.78fr)] lg:items-center lg:gap-12 lg:pb-16 lg:pt-4">
          <div className="order-2 h-[48vh] min-h-[420px] lg:order-1 lg:h-[72vh]">
            <InterfaceArtwork motion={opening} />
          </div>

          <div className="order-1 flex flex-col justify-center lg:order-2">
            <p
              className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/42"
              style={{
                opacity: bodyMotion,
                transform: `translateY(${lerp(18, 0, bodyMotion)}px)`,
              }}
            >
              2026 / Personal archive interface
            </p>

            <h1
              className="editorial-condensed mt-7 max-w-[720px] text-6xl uppercase leading-[0.78] text-white sm:text-7xl lg:text-8xl xl:text-9xl"
              aria-label={HERO_TITLE}
            >
              {HEADLINE.map((line, index) => {
                const local = ease(clamp((titleMotion * HEADLINE.length - index) / 1.2));
                return (
                  <span
                    key={line}
                    className="block overflow-hidden"
                    style={{
                      opacity: local,
                      transform: `translate3d(0, ${lerp(42, 0, local)}px, 0)`,
                    }}
                  >
                    {line}
                  </span>
                );
              })}
            </h1>

            <div
              className="mt-8 max-w-[620px] border-t border-white/14 pt-6 text-base leading-relaxed text-white/50 sm:text-lg"
              style={{
                opacity: bodyMotion,
                transform: `translateY(${lerp(28, 0, bodyMotion)}px)`,
              }}
            >
              <p>{HOME.intro}</p>
              <p className="mt-4 text-white/38">{HOME.chineseIntro}</p>
            </div>
          </div>
        </div>

        <div className="absolute bottom-5 left-5 z-20 font-mono text-[9px] uppercase tracking-[0.24em] text-white/32 sm:left-9">
          Scroll / Explore modules
        </div>
      </div>
    </section>
  );
}
