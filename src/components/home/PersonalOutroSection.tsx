'use client';

import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from './useScrollProgress';

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

// A big, bold closing word — heavy compressed caps, stacked (poster scale).
const HEADLINE = ['THANK', 'YOU'];

// Frequently-used contact methods, shown in the footer.
const CONTACTS: { label: string; value: string; href?: string }[] = [
  { label: 'WeChat', value: '16631799297' },
  { label: 'Email', value: 'lll20041015@outlook.com', href: 'mailto:lll20041015@outlook.com' },
  { label: 'GitHub', value: 'lll20041015@outlook.com' },
];

export default function PersonalOutroSection() {
  const reduced = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const navLeftRef = useRef<HTMLDivElement>(null);
  const navPillRef = useRef<HTMLAnchorElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const lineRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const thumb1Ref = useRef<HTMLDivElement>(null);
  const thumb2Ref = useRef<HTMLDivElement>(null);
  const thumb3Ref = useRef<HTMLDivElement>(null);
  const columnsRef = useRef<HTMLDivElement>(null);

  // Layered scroll reveal, written straight to refs (no per-frame setState).
  useEffect(() => {
    // r = reveal progress (0..1, runs on the entry, done by the time it pins).
    // flow = continuous parallax (0..1, runs mostly through the pinned hold) so
    // the panel never freezes into a static slide.
    const applyState = (r: number, flow: number) => {
      const fEase = ease(flow);
      const panelR = ease(clamp(r / 0.3));
      const navR = ease(clamp((r - 0.12) / 0.22));
      const colsR = ease(clamp((r - 0.5) / 0.32));

      const panel = panelRef.current;
      if (panel) {
        panel.style.opacity = String(Math.min(1, panelR * 1.4));
        panel.style.transform = `translate3d(0, ${lerp(34, 0, panelR)}px, 0) scale(${lerp(0.975, 1, panelR)})`;
      }
      if (navLeftRef.current) navLeftRef.current.style.opacity = String(navR * 0.9);
      const pill = navPillRef.current;
      if (pill) {
        pill.style.opacity = String(navR);
        pill.style.transform = `translate3d(0, ${lerp(-8, 0, navR) - fEase * 8}px, 0)`;
      }

      // Per-line reveal stays INSIDE the overflow-hidden wrappers (slide-up only,
      // so it is never clipped at full reveal).
      const lines = lineRefs.current;
      for (let i = 0; i < lines.length; i += 1) {
        const el = lines[i];
        if (!el) continue;
        const lr = ease(clamp((r - 0.18 - i * 0.06) / 0.3));
        el.style.transform = `translateY(${lerp(115, 0, lr)}%)`;
        el.style.opacity = String(Math.min(1, lr * 1.5));
      }
      // The whole headline block parallaxes as one layer (not clipped).
      if (headlineRef.current) {
        headlineRef.current.style.transform = `translate3d(0, ${-fEase * 40}px, 0)`;
      }

      // FIG.02 (lower) parallaxes deep; FIG.01 (near the top) stays gentle so it
      // never drifts into the pill.
      if (thumb1Ref.current) {
        const r1 = ease(clamp((r - 0.24) / 0.4));
        thumb1Ref.current.style.opacity = String(r1);
        thumb1Ref.current.style.transform = `translate3d(0, ${lerp(64, 0, r1) - fEase * 108}px, 0)`;
      }
      if (thumb2Ref.current) {
        const r2 = ease(clamp((r - 0.3) / 0.4));
        thumb2Ref.current.style.opacity = String(r2);
        thumb2Ref.current.style.transform = `translate3d(0, ${lerp(88, 0, r2) - fEase * 46}px, 0)`;
      }
      if (thumb3Ref.current) {
        const r3 = ease(clamp((r - 0.27) / 0.4));
        thumb3Ref.current.style.opacity = String(r3);
        thumb3Ref.current.style.transform = `translate3d(0, ${lerp(76, 0, r3) - fEase * 74}px, 0)`;
      }
      if (columnsRef.current) {
        columnsRef.current.style.opacity = String(colsR);
        columnsRef.current.style.transform = `translate3d(0, ${lerp(40, 0, colsR) - fEase * 30}px, 0)`;
      }
    };

    if (reduced) {
      applyState(1, 0);
      return;
    }

    let frame = 0;
    const update = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      // p: 0 as the panel touches the viewport bottom, 0.5 at pin, 1 at the end
      // of the pinned hold (section is 200vh => pin travel = one viewport).
      const p = clamp((vh - rect.top) / (2 * vh));
      // reveal on the entry; parallax mostly through the hold so nothing freezes.
      applyState(clamp(p / 0.5), clamp((p - 0.42) / 0.58));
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

  // Big bold poster caps; the stacked words read large and heavy.
  const lineStyle = {
    fontFamily: 'var(--font-display)',
    fontWeight: 800,
    letterSpacing: '-0.03em',
    lineHeight: 0.86,
    textTransform: 'uppercase' as const,
    transform: 'translateY(115%)',
    opacity: 0,
    willChange: 'transform, opacity',
  };

  return (
    <section id="end" ref={sectionRef} className="relative h-[200vh] bg-background text-foreground">
      <div className="sticky top-0 flex min-h-[100dvh] items-end justify-center px-0">
        {/* Immersive black panel; full-bleed horizontally, a small cold-grey float
            gap only at the top — the bottom runs flush-black to the page edge. */}
        <div
          ref={panelRef}
          className="relative flex h-[calc(100dvh-0.75rem)] w-full flex-col justify-between overflow-hidden rounded-t-[26px] px-5 py-5 sm:h-[calc(100dvh-1.25rem)] sm:rounded-t-[40px] sm:px-10 sm:py-9 lg:px-14"
          style={{
            backgroundColor: '#0e0f12',
            color: '#cfd1d4',
            opacity: 0,
            transform: 'translate3d(0, 70px, 0) scale(0.965)',
            willChange: 'transform, opacity',
          }}
        >
          {/* left vertical micro nav */}
          <div
            ref={navLeftRef}
            aria-hidden
            className="personal-micro pointer-events-none absolute left-3 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-6 text-white/45 sm:left-5 sm:flex"
            style={{ opacity: 0 }}
          >
            <span className="[writing-mode:vertical-rl]">© LULEI LIU</span>
            <span className="h-12 w-px bg-white/15" />
            <span className="[writing-mode:vertical-rl]">MYMELODY INDEX</span>
          </div>

          {/* top row: back-to-top pill */}
          <div className="flex items-start justify-end">
            <a
              ref={navPillRef}
              href="#top"
              className="personal-micro inline-flex items-center gap-2 rounded-full border border-white/22 px-4 py-2 text-white/80 outline-none transition hover:bg-white hover:text-black focus-visible:bg-white focus-visible:text-black active:translate-y-px"
              style={{ opacity: 0 }}
            >
              BACK TO TOP
              <span aria-hidden className="text-[1.1em] leading-none">↑</span>
            </a>
          </div>

          {/* giant thin headline + floating photo thumbnails */}
          <div className="relative sm:pl-10">
            <div ref={headlineRef} style={{ willChange: 'transform' }}>
            <h2
              className="select-none"
              style={{
                fontSize: 'clamp(3.8rem, 22vw, 19rem)',
                transform: 'scaleX(0.9)',
                transformOrigin: 'left center',
                color: '#e9eaeb',
              }}
            >
              {HEADLINE.map((line, i) => (
                <span key={line} className="block overflow-hidden">
                  <span
                    ref={(el) => {
                      lineRefs.current[i] = el;
                    }}
                    className="block whitespace-nowrap"
                    style={lineStyle}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </h2>
            </div>

            {/* Editorial photo thumbnails (own photos in /public/works; the gradient
                stays as a graceful fallback if an image is missing). */}
            <div
              ref={thumb2Ref}
              aria-hidden
              className="absolute right-[2%] top-[3%] hidden h-[108px] w-[152px] overflow-hidden rounded-[14px] sm:block lg:h-[128px] lg:w-[186px]"
              style={{
                opacity: 0,
                backgroundColor: '#3a3e45',
                backgroundImage:
                  'linear-gradient(155deg, #565b63 0%, #2a2d33 70%), repeating-linear-gradient(135deg, rgba(255,255,255,0.04) 0 2px, transparent 2px 7px)',
                backgroundBlendMode: 'overlay',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08), inset 0 0 0 1px rgba(255,255,255,0.05)',
                clipPath: 'polygon(0 0, 100% 0, 100% 100%, 12% 100%, 0 84%)',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/works/fig1.jpg"
                alt=""
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: 'center' }}
              />
              <span
                className="personal-micro absolute bottom-2 left-3 text-white/70"
                style={{ textShadow: '0 1px 5px rgba(0,0,0,0.55)' }}
              >
                FIG. 01
              </span>
            </div>
            <div
              ref={thumb1Ref}
              aria-hidden
              className="absolute right-[20%] top-[52%] hidden h-[150px] w-[120px] overflow-hidden rounded-[14px] sm:block lg:h-[182px] lg:w-[146px]"
              style={{
                opacity: 0,
                backgroundColor: '#33363c',
                backgroundImage:
                  'linear-gradient(200deg, #4c515a 0%, #232529 75%), repeating-linear-gradient(45deg, rgba(255,255,255,0.035) 0 2px, transparent 2px 7px)',
                backgroundBlendMode: 'overlay',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07), inset 0 0 0 1px rgba(255,255,255,0.05)',
                clipPath: 'polygon(0 0, 88% 0, 100% 14%, 100% 100%, 0 100%)',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/works/fig2.jpg"
                alt=""
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: 'center 30%' }}
              />
              <span
                className="personal-micro absolute bottom-2 left-3 text-white/70"
                style={{ textShadow: '0 1px 5px rgba(0,0,0,0.55)' }}
              >
                FIG. 02
              </span>
            </div>
            <div
              ref={thumb3Ref}
              aria-hidden
              className="absolute right-[6%] top-[62%] hidden h-[172px] w-[128px] overflow-hidden rounded-[14px] sm:block lg:h-[208px] lg:w-[152px]"
              style={{
                opacity: 0,
                backgroundColor: '#34373d',
                backgroundImage:
                  'linear-gradient(165deg, #50555d 0%, #25282d 72%), repeating-linear-gradient(115deg, rgba(255,255,255,0.035) 0 2px, transparent 2px 7px)',
                backgroundBlendMode: 'overlay',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07), inset 0 0 0 1px rgba(255,255,255,0.05)',
                clipPath: 'polygon(0 0, 100% 0, 100% 84%, 88% 100%, 0 100%)',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/works/fig3.jpg"
                alt=""
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: 'center' }}
              />
              <span
                className="personal-micro absolute bottom-2 left-3 text-white/70"
                style={{ textShadow: '0 1px 5px rgba(0,0,0,0.55)' }}
              >
                FIG. 03
              </span>
            </div>
          </div>

          {/* footer: frequently-used contact methods */}
          <div
            ref={columnsRef}
            className="grid grid-cols-1 gap-y-5 sm:grid-cols-3 sm:gap-x-10 sm:gap-y-0 lg:items-end"
            style={{ opacity: 0 }}
          >
            {CONTACTS.map((contact) => (
              <div key={contact.label}>
                <p className="personal-micro text-white/40">{contact.label}</p>
                {contact.href ? (
                  <a
                    href={contact.href}
                    className="mt-2 inline-block break-all text-[0.95rem] tracking-[0.02em] text-white/80 underline-offset-4 outline-none transition hover:text-white hover:underline focus-visible:text-white focus-visible:underline"
                  >
                    {contact.value}
                  </a>
                ) : (
                  <p className="mt-2 select-all break-all text-[0.95rem] tracking-[0.02em] text-white/80">
                    {contact.value}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
