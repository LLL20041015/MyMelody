'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type CSSProperties, memo, useEffect, useRef, useState } from 'react';
import { MODULES, type ModuleKey } from './storeContent';
import { usePrefersReducedMotion } from './useScrollProgress';
import KeywordField, { type KeywordFieldHandle } from './KeywordField';

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// The hero name keeps cycling. Sizes are curated per string so each one fills a
// similar, generous width while staying on one line. Edit text/size freely.
interface CycleName {
  text: string;
  size: string;
  cjk?: boolean;
}

const CYCLE_NAMES: CycleName[] = [
  { text: 'TripleL', size: 'clamp(4.5rem, 16vw, 13rem)' },
  { text: 'LLL', size: 'clamp(6rem, 22vw, 17rem)' },
  { text: '刘璐磊', size: 'clamp(5.5rem, 19vw, 16rem)', cjk: true },
  { text: '书寓', size: 'clamp(6.5rem, 24vw, 18.5rem)', cjk: true },
  { text: 'Lulei Liu', size: 'clamp(3.8rem, 13vw, 10.5rem)' },
  { text: 'Welcome to MyMelody', size: 'clamp(2.1rem, 7vw, 5.6rem)' },
  { text: 'Devout', size: 'clamp(4.8rem, 17vw, 13.5rem)' },
];

const NAME_CYCLE_MS = 2600;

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
  place: { left: '14%', top: '24%', width: '16%', height: '36%', mediaX: '-2%', activeX: '-6%', dimX: '-14px' },
  timeline: { left: '24%', top: '24%', width: '23%', height: '52%', mediaX: '-19%', activeX: '-22%', dimX: '-4px' },
  ideas: { left: '40%', top: '36%', width: '18%', height: '44%', mediaX: '-39%', activeX: '-39%', dimX: '8px' },
  about: { left: '54%', top: '24%', width: '28%', height: '52%', mediaX: '-56%', activeX: '-52%', dimX: '18px' },
};

const MODULE_SENTENCE = '天行健，君子以自强不息';

// One shared easing/duration language (tokens live in globals.css).
const stripMotion =
  'left var(--dur-mid) var(--ease), top var(--dur-mid) var(--ease), width var(--dur-mid) var(--ease), height var(--dur-mid) var(--ease), transform var(--dur-mid) var(--ease), opacity var(--dur-fast) ease, filter var(--dur-fast) ease';

// Cool, large project-panel artwork: big blocks, one accent, a diagonal cut.
const MegaArtwork = memo(function MegaArtwork() {
  return (
    <svg className="h-full w-full" viewBox="0 0 2600 900" preserveAspectRatio="none" aria-hidden>
      <rect width="2600" height="900" fill="var(--paper-soft)" />
      <rect x="90" y="150" width="540" height="620" fill="var(--accent)" opacity="0.9" />
      <rect x="630" y="150" width="300" height="620" fill="var(--paper-deep)" />
      <polygon points="980,770 980,320 1400,320 980,770" fill="var(--foreground)" opacity="0.92" />
      <rect x="1400" y="150" width="560" height="620" fill="#c7cace" />
      <rect x="1990" y="240" width="350" height="530" fill="#8b9098" opacity="0.85" />
      <path d="M90 770 H2340" stroke="var(--line)" strokeWidth="2" />
      <text x="2225" y="808" fill="var(--foreground)" fontSize="26" fontFamily="monospace" fontWeight="700">
        LULEI LIU
      </text>
    </svg>
  );
});

export default function ProfileModuleSwitcher() {
  const [active, setActive] = useState<ModuleKey | null>(null);
  const [entering, setEntering] = useState<ModuleKey | null>(null);
  const router = useRouter();

  const sectionRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  const [nameIndex, setNameIndex] = useState(0);
  const currentName = CYCLE_NAMES[nameIndex % CYCLE_NAMES.length];

  // Refs for every continuously-animated element. The scroll timeline writes
  // transform/opacity/filter/mask straight to these nodes inside one rAF loop —
  // no per-frame setState, so the heavy tree never re-renders while scrolling.
  const nameWrapRef = useRef<HTMLDivElement>(null);
  const cueRef = useRef<HTMLDivElement>(null);
  const sentenceWrapRef = useRef<HTMLDivElement>(null);
  const sentenceTextRef = useRef<HTMLParagraphElement>(null);
  const modulesGroupRef = useRef<HTMLDivElement>(null);
  const keywordRef = useRef<KeywordFieldHandle>(null);

  // Clicking a module expands it to fullscreen, then routes into the detail.
  const enterModule = (key: ModuleKey, href: string) => {
    if (entering) return;
    setActive(key);
    setEntering(key);
    const delay = reduced ? 0 : 640;
    window.setTimeout(() => router.push(href), delay);
  };

  // Cycle the hero name (paused for reduced motion).
  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => {
      setNameIndex((i) => (i + 1) % CYCLE_NAMES.length);
    }, NAME_CYCLE_MS);
    return () => window.clearInterval(timer);
  }, [reduced]);

  // The continuous scroll choreography, written imperatively to refs.
  useEffect(() => {
    const apply = (progress: number) => {
      const title = ease(clamp(progress / 0.12));
      const phrase = ease(clamp((progress - 0.07) / 0.26));
      const phraseExit = ease(clamp((progress - 0.36) / 0.09));
      const reveal = ease(clamp((progress - 0.45) / 0.12));
      const assemble = ease(clamp((progress - 0.56) / 0.22));
      const modReveal = ease(clamp((progress - 0.6) / 0.2));
      const tail = ease(clamp((progress - 0.8) / 0.2));
      const vh = window.innerHeight || 1;

      const nameWrap = nameWrapRef.current;
      if (nameWrap) {
        nameWrap.style.opacity = String(1 - title);
        nameWrap.style.transform = `translate3d(0, ${lerp(0, -120, title)}px, 0) scale(${lerp(1, 0.92, title)})`;
      }
      const cue = cueRef.current;
      if (cue) cue.style.opacity = String((1 - phraseExit) * (1 - reveal));

      keywordRef.current?.update(phrase, phraseExit);

      const sentenceWrap = sentenceWrapRef.current;
      if (sentenceWrap) {
        // transform-only vertical travel (centre -> header) + tail parallax
        sentenceWrap.style.transform = `translateY(${lerp(0.45, 0.13, assemble) * vh}px) translateY(-50%) translateY(${-tail * 18}px)`;
      }
      const sentenceText = sentenceTextRef.current;
      if (sentenceText) {
        const cut = lerp(-22, 132, reveal);
        const mask = `linear-gradient(90deg, #000 0%, #000 ${cut}%, transparent ${cut + 17}%)`;
        sentenceText.style.opacity = String(Math.min(1, reveal * 1.1));
        sentenceText.style.transform = `scale(${lerp(1, 0.78, assemble)})`;
        sentenceText.style.maskImage = mask;
        sentenceText.style.setProperty('-webkit-mask-image', mask);
      }
      const modulesGroup = modulesGroupRef.current;
      if (modulesGroup) {
        modulesGroup.style.opacity = String(modReveal);
        modulesGroup.style.transform = `translate3d(0, ${lerp(72, 0, modReveal) - tail * 36}px, 0)`;
        modulesGroup.style.pointerEvents = modReveal > 0.92 ? 'auto' : 'none';
      }
    };

    if (reduced) {
      apply(1);
      return;
    }

    let frame = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const distance = Math.max(rect.height - window.innerHeight, 1);
      apply(clamp(-rect.top / distance));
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
  }, [reduced]);

  const nameStyle: CSSProperties = currentName.cjk
    ? {
        fontSize: currentName.size,
        fontFamily: 'var(--font-cjk)',
        fontWeight: 300,
        letterSpacing: '0.06em',
        whiteSpace: 'nowrap',
      }
    : { fontSize: currentName.size, whiteSpace: 'nowrap' };

  return (
    <section ref={sectionRef} id="profile" className="personal-surface relative h-[300vh] text-foreground">
      <div className="sticky top-0 h-[100dvh] overflow-hidden px-5 py-6 sm:pl-[4.25rem] sm:pr-9">
        <div className="relative mx-auto h-full min-h-[680px] max-w-[1260px]">
          {/* Compressed poster name — centered, cycling */}
          <div
            ref={nameWrapRef}
            className="pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-5 text-center"
            style={{ opacity: 1 }}
          >
            <h1 className="sr-only">Lulei Liu</h1>
            <div className="flex min-h-[22vh] items-center justify-center sm:min-h-[28vh]" aria-hidden>
              <div className={currentName.cjk ? 'inline-block' : 'poster-compress inline-block'}>
                {reduced ? (
                  <span
                    className="poster leading-[0.85] text-foreground/94"
                    style={{ fontSize: 'clamp(3.8rem, 13vw, 10.5rem)', whiteSpace: 'nowrap' }}
                  >
                    Lulei Liu
                  </span>
                ) : (
                  <span
                    key={nameIndex}
                    className={`cycle-name leading-[0.85] text-foreground/94 ${currentName.cjk ? '' : 'poster'}`}
                    style={nameStyle}
                  >
                    {currentName.text}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Keyword field (placeholder data now; later sourced from Notion) */}
          <KeywordField ref={keywordRef} reduced={reduced} />

          {/* Scroll cue */}
          <div
            ref={cueRef}
            className="pointer-events-none absolute bottom-[7.5%] left-1/2 z-30 -translate-x-1/2"
            style={{ opacity: 1 }}
          >
            <p className="discover-blink personal-micro text-foreground/58">SCROLL TO DISCOVER</p>
          </div>

          {/* 天行健，君子以自强不息 — centered, then rises into the module header */}
          <div
            ref={sentenceWrapRef}
            className="pointer-events-none absolute inset-x-0 top-0 z-10 px-5 text-center sm:px-0"
            style={{ transform: `translateY(45dvh) translateY(-50%)` }}
          >
            <p
              ref={sentenceTextRef}
              className="kinetic-sentence inline-block text-foreground"
              style={{ transformOrigin: 'center top', willChange: 'opacity, transform' }}
            >
              {MODULE_SENTENCE}
            </p>
          </div>

          {/* Modules */}
          <div ref={modulesGroupRef} className="absolute inset-0 z-20" style={{ opacity: 0, pointerEvents: 'none' }}>
            {MODULES.map((module) => {
              const frame = FRAMES[module.key];
              const isActive = active === module.key;
              const isEntering = entering === module.key;
              const enteringOther = entering !== null && !isEntering;
              const isDimmed = !isEntering && active !== null && !isActive;
              const promoted = active !== null || entering !== null;
              const stripStyle = {
                left: isEntering ? '0%' : isActive ? '6%' : frame.left,
                top: isEntering ? '0%' : isActive ? '10%' : frame.top,
                width: isEntering ? '100%' : isActive ? '88%' : frame.width,
                height: isEntering ? '100%' : isActive ? '74%' : frame.height,
                zIndex: isEntering ? 60 : isActive ? 50 : 20,
                transform: isDimmed ? `translate3d(${frame.dimX}, 18px, 0) scale(0.94)` : 'translate3d(0, 0, 0) scale(1)',
                opacity: enteringOther ? 0 : isDimmed ? 0.24 : 1,
                filter: isDimmed ? 'blur(1px)' : 'none',
                transition: stripMotion,
                // promote only while a hover/enter transition is in flight
                willChange: promoted ? 'transform, opacity, filter, left, top, width, height' : 'auto',
              } as CSSProperties;
              const mediaStyle = {
                position: 'absolute',
                top: '50%',
                left: 0,
                height: '100dvh',
                width: '210vw',
                transform: `translate3d(${isActive ? frame.activeX : frame.mediaX}, -50%, 0) scale(${isActive ? 1 : 1.01})`,
                transformOrigin: 'center',
                transition: 'transform var(--dur-slow) var(--ease)',
                willChange: promoted ? 'transform' : 'auto',
              } as CSSProperties;
              const lockHover = () => entering !== null;

              return (
                <Link
                  key={module.key}
                  href={`/archive/${module.key}`}
                  aria-label={`Open ${module.label}`}
                  className="absolute block overflow-hidden bg-background outline-none"
                  style={stripStyle}
                  onClick={(e) => {
                    // allow modifier-clicks to open in a new tab as usual
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                    e.preventDefault();
                    enterModule(module.key, `/archive/${module.key}`);
                  }}
                  onMouseEnter={() => {
                    if (!lockHover()) setActive(module.key);
                  }}
                  onMouseLeave={() => {
                    if (!lockHover()) setActive(null);
                  }}
                  onPointerEnter={() => {
                    if (!lockHover()) setActive(module.key);
                  }}
                  onPointerLeave={() => {
                    if (!lockHover()) setActive(null);
                  }}
                  onFocus={() => {
                    if (!lockHover()) setActive(module.key);
                  }}
                  onBlur={() => {
                    if (!lockHover()) setActive(null);
                  }}
                >
                  <span style={mediaStyle}>
                    <MegaArtwork />
                  </span>
                  <span
                    className="absolute inset-0"
                    style={{
                      background: 'rgb(22 23 26 / 0.06)',
                      opacity: isActive ? 1 : 0,
                      transition: 'opacity var(--dur-fast) ease',
                    }}
                  />
                  <span
                    className="absolute bottom-0 left-0 bg-background/72"
                    style={{
                      width: isActive ? '64%' : '42%',
                      height: '26%',
                      transform: isActive ? 'translateY(0)' : 'translateY(100%)',
                      transition: 'width var(--dur-mid) var(--ease), transform var(--dur-mid) var(--ease)',
                    }}
                  />
                  <span
                    className="absolute z-10 block"
                    style={{
                      left: 'clamp(1.5rem, 5vw, 4.5rem)',
                      bottom: 'clamp(1.5rem, 5vw, 4.5rem)',
                      opacity: isActive ? 1 : 0,
                      transform: isActive ? 'translate3d(0, 0, 0)' : 'translate3d(0, 34px, 0)',
                      transition: 'opacity var(--dur-fast) ease 130ms, transform var(--dur-mid) var(--ease) 130ms',
                    }}
                  >
                    <span className="personal-micro text-foreground/48">
                      {module.index} / {module.en}
                    </span>
                    <span className="poster mt-3 block text-[4rem] leading-[0.82] text-foreground sm:text-[7rem] lg:text-[9.5rem]">
                      {module.label}
                    </span>
                    <span className="personal-copy mt-5 block max-w-[340px] text-lg leading-relaxed text-foreground/62">
                      {module.hint}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
