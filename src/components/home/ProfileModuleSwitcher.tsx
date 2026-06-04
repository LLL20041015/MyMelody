'use client';

import Link from 'next/link';
import { type CSSProperties, useState } from 'react';
import { HOME, MODULES, type ModuleKey } from './storeContent';

interface StripFrame {
  left: string;
  top: string;
  width: string;
  height: string;
  mediaX: string;
  activeX: string;
  dimX: string;
}

const FRAMES: Record<ModuleKey, StripFrame> = {
  place: {
    left: '14%',
    top: '23%',
    width: '16%',
    height: '36%',
    mediaX: '-2%',
    activeX: '-6%',
    dimX: '-14px',
  },
  timeline: {
    left: '24%',
    top: '23%',
    width: '23%',
    height: '54%',
    mediaX: '-19%',
    activeX: '-22%',
    dimX: '-4px',
  },
  ideas: {
    left: '40%',
    top: '36%',
    width: '18%',
    height: '44%',
    mediaX: '-39%',
    activeX: '-39%',
    dimX: '8px',
  },
  about: {
    left: '54%',
    top: '23%',
    width: '28%',
    height: '54%',
    mediaX: '-56%',
    activeX: '-52%',
    dimX: '18px',
  },
};

const stripMotion =
  'left 1150ms cubic-bezier(0.16, 1, 0.3, 1), top 1150ms cubic-bezier(0.16, 1, 0.3, 1), width 1150ms cubic-bezier(0.16, 1, 0.3, 1), height 1150ms cubic-bezier(0.16, 1, 0.3, 1), transform 1150ms cubic-bezier(0.16, 1, 0.3, 1), opacity 700ms ease, filter 700ms ease';

const panelMotion =
  'width 1050ms cubic-bezier(0.16, 1, 0.3, 1), height 1050ms cubic-bezier(0.16, 1, 0.3, 1), transform 1050ms cubic-bezier(0.16, 1, 0.3, 1), opacity 700ms ease';

function MegaArtwork() {
  return (
    <svg className="h-full w-full" viewBox="0 0 2600 900" preserveAspectRatio="none" aria-hidden>
      <rect width="2600" height="900" fill="#ffffff" />
      <rect x="100" y="165" width="280" height="420" fill="#66b94f" />
      <rect x="300" y="165" width="360" height="620" fill="#ffe318" />
      <rect x="660" y="355" width="360" height="430" fill="#050505" />
      <rect x="1020" y="355" width="220" height="430" fill="#ff3a62" />
      <rect x="1240" y="165" width="520" height="620" fill="#cfcfcf" />
      <rect x="1760" y="245" width="360" height="500" fill="#2e5fa8" />
      <rect x="2120" y="520" width="210" height="265" fill="#7fc6e6" />
      <rect x="2350" y="300" width="160" height="485" fill="#f2eee5" />

      <path d="M100 785 H2330" stroke="#f1c7c7" strokeWidth="2" />
      <text x="2215" y="820" fill="#151515" fontSize="26" fontFamily="monospace" fontWeight="700">
        LULEI LIU
      </text>
      <text x="165" y="145" fill="#151515" fontSize="26" fontFamily="monospace" opacity="0.34">
        PLACES
      </text>
      <text x="735" y="338" fill="#ffffff" fontSize="26" fontFamily="monospace" opacity="0.58">
        TIMELINE
      </text>
      <text x="1075" y="338" fill="#151515" fontSize="26" fontFamily="monospace" opacity="0.38">
        IDEAS
      </text>
      <text x="1345" y="145" fill="#151515" fontSize="26" fontFamily="monospace" opacity="0.32">
        ABOUT
      </text>
    </svg>
  );
}

export default function ProfileModuleSwitcher() {
  const [active, setActive] = useState<ModuleKey | null>(null);
  const activeMeta = MODULES.find((module) => module.key === active);

  return (
    <section id="profile" className="relative min-h-screen overflow-hidden bg-white px-5 py-6 sm:px-9">
      <div className="pointer-events-none absolute inset-3 border border-foreground/6 sm:inset-5" />

      <header className="relative z-30 mx-auto flex max-w-[1260px] items-start justify-between gap-6 pt-3 font-mono uppercase text-foreground">
        <div>
          <p className="text-[10px] tracking-[0.26em] text-foreground/60">{HOME.title}</p>
          <p className="mt-2 text-[10px] tracking-[0.26em] text-foreground/34">{HOME.location}</p>
        </div>
        <p className="max-w-[250px] text-right text-[10px] leading-relaxed tracking-[0.22em] text-foreground/42">
          Four rooms
          <br />
          selected archive
        </p>
      </header>

      <div className="relative mx-auto h-[calc(100vh-4rem)] min-h-[720px] max-w-[1260px]">
        <p
          className={[
            'pointer-events-none absolute bottom-[8%] right-[12%] z-40 border-b-2 border-foreground pb-1 font-mono text-[11px] font-bold uppercase leading-none tracking-normal text-foreground transition duration-700',
            active ? 'translate-y-5 opacity-0' : 'translate-y-0 opacity-100',
          ].join(' ')}
        >
          {HOME.name}
        </p>

        <div className="absolute inset-0">
          {MODULES.map((module, index) => {
            const frame = FRAMES[module.key];
            const isActive = active === module.key;
            const hasActive = active !== null;
            const isDimmed = hasActive && !isActive;
            const stripStyle = {
              '--dim-x': frame.dimX,
              '--media-x': isActive ? frame.activeX : frame.mediaX,
              left: isActive ? '6%' : frame.left,
              top: isActive ? '10%' : frame.top,
              width: isActive ? '88%' : frame.width,
              height: isActive ? '74%' : frame.height,
              zIndex: isActive ? 50 : 20,
              transform: isDimmed
                ? `translate3d(${frame.dimX}, 18px, 0) scale(0.94)`
                : 'translate3d(0, 0, 0) scale(1)',
              opacity: isDimmed ? 0.24 : 1,
              filter: isDimmed ? 'blur(1px)' : 'none',
              transition: stripMotion,
              transitionDelay: `${index * 22}ms`,
              willChange: 'left, top, width, height, transform, opacity, filter',
            } as CSSProperties;
            const mediaStyle = {
              position: 'absolute',
              top: '50%',
              left: 0,
              height: '100vh',
              width: '210vw',
              transform: `translate3d(${isActive ? frame.activeX : frame.mediaX}, -50%, 0) scale(${isActive ? 1 : 1.01})`,
              transformOrigin: 'center',
              transition: 'transform 1250ms cubic-bezier(0.16, 1, 0.3, 1)',
              willChange: 'transform',
            } as CSSProperties;
            const topSliceStyle = {
              position: 'absolute',
              top: 0,
              right: 0,
              width: isActive ? '100%' : '38%',
              height: isActive ? '22%' : 0,
              background: 'rgb(255 255 255 / 0.68)',
              transition: panelMotion,
              willChange: 'width, height, transform',
            } as CSSProperties;
            const bottomSliceStyle = {
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: isActive ? '64%' : '42%',
              height: '26%',
              transform: isActive ? 'translateY(0)' : 'translateY(100%)',
              background: 'rgb(255 255 255 / 0.68)',
              transition: panelMotion,
              willChange: 'width, height, transform',
            } as CSSProperties;
            const labelStyle = {
              position: 'absolute',
              left: 'clamp(1.5rem, 5vw, 4.5rem)',
              bottom: 'clamp(1.5rem, 5vw, 4.5rem)',
              zIndex: 5,
              display: 'block',
              opacity: isActive ? 1 : 0,
              transform: isActive ? 'translate3d(0, 0, 0)' : 'translate3d(0, 34px, 0)',
              transition:
                'opacity 700ms ease 130ms, transform 900ms cubic-bezier(0.16, 1, 0.3, 1) 130ms',
              willChange: 'opacity, transform',
            } as CSSProperties;

            return (
              <Link
                key={module.key}
                href={`/archive/${module.key}`}
                aria-label={`Open ${module.label}`}
                className={[
                  'karina-strip group absolute block overflow-hidden bg-white outline-none',
                  isActive ? 'is-active' : '',
                  isDimmed ? 'is-dimmed' : '',
                ].join(' ')}
                style={stripStyle}
                onMouseEnter={() => setActive(module.key)}
                onMouseLeave={() => setActive(null)}
                onPointerEnter={() => setActive(module.key)}
                onPointerLeave={() => setActive(null)}
                onPointerDown={() => setActive(module.key)}
                onFocus={() => setActive(module.key)}
                onBlur={() => setActive(null)}
              >
                <span className="karina-strip__media" style={mediaStyle}>
                  <MegaArtwork />
                </span>
                <span
                  className="karina-strip__wash"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(120deg, rgb(255 255 255 / 0.16), transparent 45%)',
                    opacity: isActive ? 1 : 0,
                    transition: 'opacity 700ms ease',
                  }}
                />
                <span className="karina-strip__slice karina-strip__slice--top" style={topSliceStyle} />
                <span className="karina-strip__slice karina-strip__slice--bottom" style={bottomSliceStyle} />

                <span className="karina-strip__label" style={labelStyle}>
                  <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-foreground/48">
                    {module.index} / {module.en}
                  </span>
                  <span className="mt-3 block text-[clamp(4rem,11vw,10rem)] font-extralight leading-[0.78] tracking-normal text-foreground">
                    {module.label}
                  </span>
                  <span className="mt-5 block max-w-[340px] text-lg leading-relaxed text-foreground/58">
                    {module.hint}
                  </span>
                </span>
              </Link>
            );
          })}
        </div>

        <div
          className={[
            'pointer-events-none absolute bottom-[7%] left-[13%] z-40 max-w-[520px] transition duration-700',
            active ? 'translate-y-0 opacity-100' : 'translate-y-5 opacity-0',
          ].join(' ')}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-foreground/42">
            {activeMeta ? `${activeMeta.index} / selected room` : 'Personal index'}
          </p>
          <p className="mt-3 text-[clamp(3rem,7vw,7rem)] font-extralight leading-[0.82] text-foreground">
            {activeMeta?.label}
          </p>
        </div>
      </div>
    </section>
  );
}
