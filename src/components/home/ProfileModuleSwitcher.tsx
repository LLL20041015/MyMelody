'use client';

import Link from 'next/link';
import { type CSSProperties, useRef } from 'react';
import { HOME, MODULES, type ModuleMeta } from './storeContent';
import { usePrefersReducedMotion, useScrollProgress } from './useScrollProgress';

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

function ModuleVisual({ module, progress, reverse }: { module: ModuleMeta; progress: number; reverse: boolean }) {
  const rows = [module.en, module.visualLabel, module.metric, HOME.location];
  const clip = `${lerp(22, 0, progress)}%`;

  return (
    <div
      className="editorial-visual relative min-h-[360px] overflow-hidden border border-white/12 bg-[#070707] sm:min-h-[520px] lg:min-h-[640px]"
      style={
        {
          '--module-accent': module.color,
          clipPath: `inset(${clip} ${reverse ? 0 : clip} ${clip} ${reverse ? clip : 0})`,
          transform: `translate3d(0, ${lerp(46, 0, progress)}px, 0)`,
        } as CSSProperties
      }
      aria-hidden
    >
      <div className="absolute inset-0 editorial-grid-dark opacity-70" />
      <div className="absolute inset-6 border border-white/10 sm:inset-8" />

      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 900 720" preserveAspectRatio="none">
        <path
          d="M70 526 C190 392 196 240 328 254 C472 270 426 484 572 456 C708 430 716 196 844 150"
          fill="none"
          stroke="var(--module-accent)"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.9"
        />
        <path
          d="M96 158 C186 194 220 118 312 154 C424 198 408 344 528 360 C636 374 700 296 820 320"
          fill="none"
          stroke="#f0eee6"
          strokeWidth="3"
          strokeLinecap="round"
          opacity="0.48"
        />
        <path
          d="M114 610 L220 520 L336 558 L448 442 L584 474 L760 360"
          fill="none"
          stroke="#f0eee6"
          strokeWidth="2"
          strokeDasharray="10 16"
          opacity="0.34"
        />
        {[128, 292, 450, 590, 742].map((x, index) => (
          <g key={x}>
            <circle
              cx={x}
              cy={[478, 256, 378, 456, 282][index]}
              r={index === 2 ? 18 : 12}
              fill="#050505"
              stroke="#f7f3ea"
              strokeWidth="4"
            />
            <text
              x={x + 28}
              y={[482, 260, 382, 460, 286][index]}
              fill="#f7f3ea"
              fontFamily="monospace"
              fontSize="18"
              opacity="0.52"
            >
              {module.index}-{index + 1}
            </text>
          </g>
        ))}
      </svg>

      <div className="absolute left-6 top-6 w-[72%] max-w-[420px] border border-white/12 bg-black/74 p-5 sm:left-8 sm:top-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/42">{module.visualLabel}</p>
        <div className="mt-5 grid gap-3">
          {rows.map((row, index) => (
            <div key={row} className="flex items-center justify-between border-t border-white/10 pt-3 font-mono uppercase">
              <span className="text-[10px] tracking-[0.2em] text-white/40">0{index + 1}</span>
              <span className="text-right text-[10px] tracking-[0.2em] text-white/64">{row}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="absolute bottom-6 right-6 border border-white/12 bg-white px-5 py-4 text-black sm:bottom-8 sm:right-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em]">{module.metric}</p>
      </div>
    </div>
  );
}

function ModuleCaseStudy({ module, index }: { module: ModuleMeta; index: number }) {
  const ref = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const raw = useScrollProgress(ref);
  const progress = reduced ? 1 : ease(clamp(raw / 0.62));
  const reverse = index % 2 === 1;

  return (
    <section
      ref={ref}
      className="editorial-module-section relative min-h-screen overflow-hidden bg-black px-5 py-20 text-[#f4f0ea] sm:px-9 lg:py-0"
      style={{ '--module-accent': module.color } as CSSProperties}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-white/10" />
      <div className="mx-auto grid min-h-screen max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
        <div className={reverse ? 'lg:order-2' : ''}>
          <ModuleVisual module={module} progress={progress} reverse={reverse} />
        </div>

        <div
          className={reverse ? 'lg:order-1' : ''}
          style={{
            opacity: progress,
            transform: `translate3d(0, ${lerp(48, 0, progress)}px, 0)`,
          }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/42">
            {module.index} / {module.en} / {HOME.title}
          </p>
          <h2 className="editorial-condensed mt-6 max-w-[680px] text-6xl uppercase leading-[0.82] text-white sm:text-7xl lg:text-8xl">
            {module.editorialTitle}
          </h2>
          <p className="mt-7 max-w-[560px] border-t border-white/14 pt-6 text-lg leading-relaxed text-white/54 sm:text-xl">
            {module.statement}
          </p>
          <p className="mt-5 max-w-[460px] text-base leading-relaxed text-white/34">{module.hint}</p>

          <Link
            href={`/archive/${module.key}`}
            className="mt-10 inline-flex min-h-12 items-center border border-white/24 px-5 font-mono text-[10px] uppercase tracking-[0.24em] text-white outline-none transition hover:border-white hover:bg-white hover:text-black focus-visible:border-[var(--module-accent)] focus-visible:text-[var(--module-accent)]"
            aria-label={`Open ${module.en} archive`}
          >
            Open archive
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function ProfileModuleSwitcher() {
  return (
    <section id="profile" className="bg-black">
      {MODULES.map((module, index) => (
        <ModuleCaseStudy key={module.key} module={module} index={index} />
      ))}
    </section>
  );
}
