'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { Milestone, Thought } from '@/lib/notion';
import { buildAboutPanels, getPanelRevealState, type ArchivePanel } from './archivePanels';
import { ABOUT_PROFILE, MODULES, PLACES, type ModuleKey } from './storeContent';
import { usePrefersReducedMotion } from './useScrollProgress';

// Accumulated backward over-scroll (px) at the first panel needed to leave.
const BACK_THRESHOLD = 460;

// Mobile collapses the desktop horizontal scroll-jack into a native vertical
// stack (see comment on the render branch). One responsive title size serves
// every panel kind there: it never overflows the full-width column and never
// clips descenders.
const MOBILE_TITLE_STYLE: CSSProperties = {
  fontSize: 'clamp(2.6rem, 11vw, 3.6rem)',
  lineHeight: 1.05,
  letterSpacing: '-0.02em',
  maxWidth: '13ch',
  textWrap: 'balance',
  paddingBottom: '0.12em',
  opacity: 1,
  transformOrigin: 'left center',
};

const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface ArchiveHorizontalPageProps {
  moduleKey: ModuleKey;
  milestones: Milestone[];
  thoughts: Thought[];
}

function displayDate(iso: string) {
  if (!iso) return '';
  const [date] = iso.split('T');
  return date.replace(/-/g, '.');
}

function buildPanels(moduleKey: ModuleKey, milestones: Milestone[], thoughts: Thought[]): ArchivePanel[] {
  if (moduleKey === 'place') {
    return [
      {
        kind: 'standard',
        title: '地点',
        eyebrow: 'M01 / Places',
        body: '生活过、停留过、想去的坐标，都被当成一组可回看的地点标签。',
      },
      ...PLACES.map((place) => ({
        kind: 'standard' as const,
        title: place.place,
        eyebrow: place.year,
        body: place.note,
      })),
    ];
  }

  if (moduleKey === 'timeline') {
    const rows = milestones.length
      ? milestones.map((item) => ({
          kind: 'standard' as const,
          title: item.title,
          eyebrow: displayDate(item.date),
          body: item.description || item.tag || '时间线条目。',
        }))
      : [{ kind: 'standard' as const, title: '时间线还在书写中', eyebrow: 'Empty state', body: 'Notion 里有内容后会自动出现在这里。' }];

    return [
      {
        kind: 'standard',
        title: 'Timeline',
        eyebrow: 'M02 / Timeline',
        body: '按时间保存的经历切片，像一条横向展开的个人履历胶卷。',
      },
      ...rows,
    ];
  }

  if (moduleKey === 'ideas') {
    const rows = thoughts.length
      ? thoughts.map((thought) => ({
          kind: 'standard' as const,
          title: thought.tag || '想法',
          eyebrow: displayDate(thought.date),
          body: thought.content,
        }))
      : [{ kind: 'standard' as const, title: '还没有新的感想', eyebrow: 'Empty state', body: 'Notion 里有内容后会自动出现在这里。' }];

    return [
      {
        kind: 'standard',
        title: '想法',
        eyebrow: 'M03 / Thoughts',
        body: '日常判断、犹豫和闪念，被保存成一组可以横向浏览的短页。',
      },
      ...rows,
    ];
  }

  return buildAboutPanels(ABOUT_PROFILE);
}

const maskOf = (c: number) =>
  `linear-gradient(100deg, #000 0%, #000 ${c}%, transparent ${Math.min(c + 16, 162)}%)`;

export default function ArchiveHorizontalPage({
  moduleKey,
  milestones,
  thoughts,
}: ArchiveHorizontalPageProps) {
  const router = useRouter();
  const reduced = usePrefersReducedMotion();

  const mainRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const numRefs = useRef<(HTMLDivElement | null)[]>([]);
  const ebRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const tiRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const boRefs = useRef<(HTMLParagraphElement | null)[]>([]);
  const secRefs = useRef<(HTMLElement | null)[]>([]);

  const touchYRef = useRef(0);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const frameRef = useRef(0);
  const backRef = useRef(0);
  const navigatingRef = useRef(false);

  // Decided before paint (useLayoutEffect) so the correct layout is committed
  // before the mount fade reveals it — no flash of the desktop track on phones.
  const [isMobile, setIsMobile] = useState(false);

  const moduleMeta = MODULES.find((item) => item.key === moduleKey) ?? MODULES[0];
  const panels = buildPanels(moduleKey, milestones, thoughts);
  const isAbout = moduleKey === 'about';
  const panelCount = Math.max(panels.length, 1);
  const maxIndex = Math.max(panelCount - 1, 0);
  const panelWidth = isAbout ? 70 : 58;
  const panelGap = isAbout ? 8 : 9;
  const edgePadding = isAbout ? 14 : 24;
  const trackStep = panelWidth + panelGap;
  const trackWidth = panelCount * panelWidth + Math.max(panelCount - 1, 0) * panelGap + edgePadding * 2;

  useIsoLayoutEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Desktop pins the page (scroll drives the horizontal track). Mobile scrolls
  // natively, so it must NOT lock body overflow.
  useEffect(() => {
    if (isMobile) return;
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, [isMobile]);

  // Fade the detail in on mount so the home module-expand hands off seamlessly.
  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const r = requestAnimationFrame(() => {
      el.style.opacity = '1';
    });
    return () => cancelAnimationFrame(r);
  }, []);

  // Mobile: lightweight scroll-reveal for each vertical section. The content
  // elements are already visible (opacity set in markup); only the section
  // wrapper fades/rises in. Collapses to instant under reduced motion.
  useEffect(() => {
    if (!isMobile) return;
    const els = secRefs.current.filter(Boolean) as HTMLElement[];
    if (reduced) {
      els.forEach((e) => {
        e.style.opacity = '1';
        e.style.transform = 'none';
      });
      return;
    }
    els.forEach((e) => {
      e.style.opacity = '0';
      e.style.transform = 'translateY(18px)';
      e.style.transition = 'opacity var(--dur-mid) var(--ease), transform var(--dur-mid) var(--ease)';
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const t = entry.target as HTMLElement;
          t.style.opacity = '1';
          t.style.transform = 'none';
          io.unobserve(t);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [isMobile, reduced, panelCount]);

  useEffect(() => {
    if (isMobile) return;
    // Paint all scroll-driven styles straight to the DOM with no per-frame setState.
    const paint = (p: number) => {
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${-p * maxIndex * trackStep}vw, 0, 0)`;
      }
      const vi = p * maxIndex;
      for (let i = 0; i < panelCount; i += 1) {
        const distance = Math.abs(vi - i);
        const focus = 1 - Math.min(distance, 1);
        const reveal = getPanelRevealState(reduced ? (focus > 0.5 ? 1 : 0) : focus);

        const num = numRefs.current[i];
        if (num) {
          num.style.opacity = String(0.018 + focus * 0.05);
          num.style.transform = `translate3d(${(i - vi) * -2.6}vw, 0, 0)`;
        }
        const eb = ebRefs.current[i];
        if (eb) {
          eb.style.opacity = String(reduced ? reveal.opacity : reveal.opacity * 0.72);
          eb.style.transform = `translate3d(${(i - vi) * 1.2}vw, ${reveal.y * 0.35}px, 0)`;
          if (!reduced) {
            const m = maskOf(reveal.maskCut);
            eb.style.maskImage = m;
            eb.style.setProperty('-webkit-mask-image', m);
          }
        }
        const ti = tiRefs.current[i];
        if (ti) {
          ti.style.opacity = String(reveal.opacity);
          ti.style.transform = `translate3d(${(i - vi) * 1.8}vw, ${reveal.y}px, 0) scale(${reveal.scale})`;
          if (!reduced) {
            const m = maskOf(reveal.maskCut);
            ti.style.maskImage = m;
            ti.style.setProperty('-webkit-mask-image', m);
          }
        }
        const bo = boRefs.current[i];
        if (bo) {
          bo.style.opacity = String(reduced ? reveal.opacity * 0.72 : reveal.opacity * 0.78);
          bo.style.transform = `translate3d(${(i - vi) * 1.1}vw, ${reveal.y * 0.72}px, 0)`;
          if (!reduced) {
            const m = maskOf(Math.max(0, reveal.maskCut - 8));
            bo.style.maskImage = m;
            bo.style.setProperty('-webkit-mask-image', m);
          }
        }
      }
    };

    const setPullBack = (pb: number) => {
      if (mainRef.current) {
        mainRef.current.style.opacity = String(1 - pb * 0.16);
        mainRef.current.style.transform = `translate3d(0, ${pb * 22}px, 0) scale(${1 - pb * 0.018})`;
      }
      if (hintRef.current) {
        hintRef.current.style.opacity = String(pb);
        hintRef.current.style.transform = `translate3d(0, ${(1 - pb) * -10}px, 0)`;
      }
    };

    const animate = () => {
      const target = targetProgressRef.current;
      const current = progressRef.current;
      const smoothing = reduced ? 1 : 0.14;
      const next = current + (target - current) * smoothing;
      const settled = Math.abs(target - next) < 0.0008;
      progressRef.current = settled ? target : next;
      paint(progressRef.current);
      if (settled) {
        frameRef.current = 0;
        return;
      }
      frameRef.current = requestAnimationFrame(animate);
    };

    const queue = () => {
      if (frameRef.current) return;
      frameRef.current = requestAnimationFrame(animate);
    };

    const push = (delta: number) => {
      if (navigatingRef.current) return;
      const range = Math.max(window.innerHeight * Math.max(panelCount - 1, 1) * 1.05, 1);
      const atStart = targetProgressRef.current <= 0.001;

      // Reverse over-scroll at the first panel returns to the home modules page.
      if (atStart && delta < 0) {
        backRef.current = Math.min(backRef.current - delta, BACK_THRESHOLD * 1.25);
        const pb = Math.min(backRef.current / BACK_THRESHOLD, 1);
        setPullBack(pb);
        if (pb >= 1) {
          navigatingRef.current = true;
          if (mainRef.current) mainRef.current.style.opacity = '0';
          try {
            sessionStorage.setItem('returnTo', 'modules');
          } catch {}
          window.setTimeout(() => router.push('/', { scroll: false }), 320);
        }
        return;
      }

      if (delta > 0 && backRef.current > 0) {
        backRef.current = Math.max(0, backRef.current - delta * 1.5);
        setPullBack(Math.min(backRef.current / BACK_THRESHOLD, 1));
      }

      targetProgressRef.current = Math.min(Math.max(targetProgressRef.current + delta / range, 0), 1);
      queue();
    };

    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
      event.preventDefault();
      push(event.deltaY);
    };
    const onTouchStart = (event: TouchEvent) => {
      touchYRef.current = event.touches[0]?.clientY ?? 0;
    };
    const onTouchMove = (event: TouchEvent) => {
      const nextY = event.touches[0]?.clientY ?? touchYRef.current;
      const delta = touchYRef.current - nextY;
      touchYRef.current = nextY;
      event.preventDefault();
      push(delta * 1.7);
    };

    progressRef.current = 0;
    targetProgressRef.current = 0;
    backRef.current = 0;
    paint(0);

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [isMobile, panelCount, maxIndex, trackStep, reduced, router]);

  // Shared panel content for both layouts. The only mobile differences: titles
  // use one responsive size, the eyebrow/title/body start visible (no scroll-
  // jack paint loop reveals them), and the footer meta is in normal flow.
  const ebStyle: CSSProperties = { opacity: isMobile ? 1 : 0 };
  const titleProps = (kind: ArchivePanel['kind']) => {
    if (isMobile) {
      return { className: 'poster mt-6 text-foreground', style: MOBILE_TITLE_STYLE };
    }
    if (kind === 'ledger') {
      return {
        className: 'poster mt-6 text-foreground',
        style: {
          opacity: 0,
          transformOrigin: 'left center',
          fontSize: 'clamp(2.5rem, 5.2vw, 5rem)',
          lineHeight: 1.06,
          letterSpacing: '-0.02em',
          maxWidth: '14ch',
          textWrap: 'balance',
          paddingBottom: '0.14em',
        } as CSSProperties,
      };
    }
    if (kind === 'profile') {
      return {
        className: 'poster mt-6 max-w-[8ch] text-[4.9rem] leading-[0.82] text-foreground sm:text-[7.2rem] lg:text-[9rem]',
        style: { opacity: 0, transformOrigin: 'left center' } as CSSProperties,
      };
    }
    if (kind === 'proof') {
      return {
        className: 'poster mt-6 max-w-[10ch] text-[4.5rem] leading-[0.84] text-foreground sm:text-[6.4rem] lg:text-[8rem]',
        style: { opacity: 0, transformOrigin: 'left center' } as CSSProperties,
      };
    }
    return {
      className: 'poster mt-6 max-w-[12ch] text-[4.9rem] leading-[0.82] text-foreground sm:text-[7.2rem] lg:text-[9rem]',
      style: { opacity: 0, transformOrigin: 'left center' } as CSSProperties,
    };
  };

  const renderInner = (panel: ArchivePanel, index: number) => (
    <>
      <div
        ref={(el) => {
          numRefs.current[index] = el;
        }}
        className="pointer-events-none absolute -right-[7vw] top-[18vh] font-mono text-[6rem] font-bold uppercase leading-none tracking-normal text-foreground sm:text-[9rem]"
        style={{ opacity: 0.04 }}
      >
        {String(index + 1).padStart(2, '0')}
      </div>

      {panel.kind === 'profile' ? (
        <div className="relative z-10 grid w-full gap-8 lg:grid-cols-[0.9fr_0.72fr] lg:items-end">
          <div>
            <p
              ref={(el) => {
                ebRefs.current[index] = el;
              }}
              className="personal-micro text-foreground"
              style={ebStyle}
            >
              {panel.eyebrow}
            </p>
            <h1
              ref={(el) => {
                tiRefs.current[index] = el;
              }}
              {...titleProps(panel.kind)}
            >
              {panel.title}
            </h1>
            <p
              ref={(el) => {
                boRefs.current[index] = el;
              }}
              className="personal-copy mt-8 max-w-[38rem] border-l border-foreground/18 pl-6 text-lg leading-[1.7] text-foreground/64 sm:text-[1.32rem]"
              style={ebStyle}
            >
              {panel.body}
            </p>
          </div>

          <div className="grid gap-3 border border-foreground/14 bg-paper-soft/70 p-4 backdrop-blur-sm sm:p-5">
            {panel.rows?.map((row) => (
              <div
                key={row.label}
                className="grid gap-2 border-b border-foreground/10 py-3 last:border-b-0 sm:grid-cols-[6.5rem_1fr]"
              >
                <span className="personal-micro text-foreground/46">{row.label}</span>
                <span>
                  <strong className="personal-copy block text-base font-semibold leading-snug text-foreground sm:text-lg">
                    {row.value}
                  </strong>
                  <span className="personal-copy mt-1 block text-sm leading-relaxed text-foreground/54">
                    {row.note}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : panel.kind === 'ledger' ? (
        <div className="relative z-10 grid w-full gap-8 lg:grid-cols-[0.74fr_0.86fr] lg:items-center">
          <div>
            <p
              ref={(el) => {
                ebRefs.current[index] = el;
              }}
              className="personal-micro text-foreground"
              style={ebStyle}
            >
              {panel.eyebrow}
            </p>
            <h1
              ref={(el) => {
                tiRefs.current[index] = el;
              }}
              {...titleProps(panel.kind)}
            >
              {panel.title}
            </h1>
          </div>

          <div
            ref={(el) => {
              boRefs.current[index] = el;
            }}
            className="personal-copy border-l border-foreground/18 pl-6"
            style={ebStyle}
          >
            <p className="max-w-[36rem] text-base leading-[1.65] text-foreground/66 sm:text-[1.18rem]">
              {panel.body}
            </p>
            <div className="mt-6 hidden gap-3 sm:grid sm:grid-cols-3">
              {panel.bullets?.map((bullet) => (
                <div key={bullet} className="bg-paper-soft/80 p-3 lg:p-4">
                  <span className="personal-micro text-foreground/38">Prompt</span>
                  <span className="mt-3 block text-sm leading-relaxed text-foreground/64">
                    {bullet}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : panel.kind === 'proof' ? (
        <div className="relative z-10 grid w-full gap-8 lg:grid-cols-[0.7fr_0.9fr] lg:items-end">
          <div>
            <p
              ref={(el) => {
                ebRefs.current[index] = el;
              }}
              className="personal-micro text-foreground"
              style={ebStyle}
            >
              {panel.eyebrow}
            </p>
            <h1
              ref={(el) => {
                tiRefs.current[index] = el;
              }}
              {...titleProps(panel.kind)}
            >
              {panel.title}
            </h1>
            <p
              ref={(el) => {
                boRefs.current[index] = el;
              }}
              className="personal-copy mt-8 max-w-[37rem] border-l border-foreground/18 pl-6 text-lg leading-[1.7] text-foreground/64 sm:text-[1.28rem]"
              style={ebStyle}
            >
              {panel.body}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {panel.rows?.map((row) => (
              <div key={row.label} className="min-h-48 bg-foreground p-5 text-background">
                <span className="personal-micro text-background/54">{row.label}</span>
                <strong className="poster mt-8 block text-[2.4rem] leading-[0.9] text-background">
                  {row.value}
                </strong>
                <p className="personal-copy mt-5 text-sm leading-relaxed text-background/62">
                  {row.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="relative z-10 w-full">
          <p
            ref={(el) => {
              ebRefs.current[index] = el;
            }}
            className="personal-micro text-foreground"
            style={ebStyle}
          >
            {panel.eyebrow}
          </p>
          <h1
            ref={(el) => {
              tiRefs.current[index] = el;
            }}
            {...titleProps(panel.kind)}
          >
            {panel.title}
          </h1>
          <p
            ref={(el) => {
              boRefs.current[index] = el;
            }}
            className="personal-copy mt-8 max-w-[40rem] border-l border-foreground/18 pl-6 text-lg leading-[1.7] text-foreground/64 sm:text-[1.4rem]"
            style={ebStyle}
          >
            {panel.body}
          </p>
        </div>
      )}

      <div
        className={
          isMobile
            ? 'personal-micro mt-12 flex items-center gap-5 text-foreground/42'
            : 'personal-micro absolute bottom-[15vh] left-0 flex items-center gap-5 text-foreground/42'
        }
      >
        <span>{moduleMeta.visualLabel}</span>
        <span className="h-px w-16 bg-foreground/18" />
        <span>
          {String(index + 1).padStart(2, '0')} / {String(panelCount).padStart(2, '0')}
        </span>
      </div>
    </>
  );

  return (
    <main
      ref={mainRef}
      className={isMobile ? 'min-h-[100dvh]' : 'h-[100dvh] overflow-hidden'}
      style={{
        backgroundColor: 'var(--background)',
        color: 'var(--foreground)',
        opacity: 0,
        transition: 'opacity 360ms ease, transform 240ms var(--ease)',
      }}
    >
      <header
        className={`personal-micro ${isMobile ? 'fixed' : 'absolute'} right-5 top-6 z-30 sm:right-9 sm:top-8`}
      >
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

      {isMobile ? (
        // Mobile: native vertical scroll of full-width sections. No scroll-jack
        // (so touch sensitivity is the OS default) and natural section heights
        // (so nothing clips). Desktop branch below is unchanged.
        <div className="personal-surface relative">
          {panels.map((panel, index) => (
            <section
              key={`${panel.title}-${index}`}
              ref={(el) => {
                secRefs.current[index] = el;
              }}
              className="relative w-full overflow-hidden px-6 py-16 first:pt-24"
            >
              {renderInner(panel, index)}
            </section>
          ))}
        </div>
      ) : (
        <div className="personal-surface relative h-[100dvh] overflow-hidden">
          <div
            ref={hintRef}
            className="personal-micro pointer-events-none absolute inset-x-0 top-7 z-20 flex justify-center text-foreground sm:top-8"
            style={{ opacity: 0 }}
          >
            <span className="border border-foreground/18 bg-background/55 px-4 py-2 backdrop-blur-md">
              继续滑动 · 返回首页
            </span>
          </div>

          <div
            ref={trackRef}
            className="absolute inset-y-0 left-0 flex items-stretch will-change-transform"
            style={{
              gap: `${panelGap}vw`,
              paddingLeft: `${edgePadding}vw`,
              paddingRight: `${edgePadding}vw`,
              width: `${trackWidth}vw`,
            }}
          >
            {panels.map((panel, index) => (
              <article
                key={`${panel.title}-${index}`}
                className="relative flex h-[100dvh] shrink-0 items-center overflow-visible"
                style={{ width: `${panelWidth}vw` }}
              >
                {renderInner(panel, index)}
              </article>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
