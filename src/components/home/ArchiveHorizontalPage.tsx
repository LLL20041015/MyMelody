'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Milestone, Thought } from '@/lib/notion';
import { ABOUT, MODULES, PLACES, type ModuleKey } from './storeContent';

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

function buildPanels(moduleKey: ModuleKey, milestones: Milestone[], thoughts: Thought[]) {
  if (moduleKey === 'place') {
    return [
      {
        title: '地点',
        eyebrow: 'M01 / Places',
        body: '生活过、停留过、想去的坐标，都被当成一组可回看的地点标签。',
      },
      ...PLACES.map((place) => ({
        title: place.place,
        eyebrow: place.year,
        body: place.note,
      })),
    ];
  }

  if (moduleKey === 'timeline') {
    const rows = milestones.length
      ? milestones.map((item) => ({
          title: item.title,
          eyebrow: displayDate(item.date),
          body: item.description || item.tag || '时间线条目。',
        }))
      : [{ title: '时间线还在书写中', eyebrow: 'Empty state', body: 'Notion 里有内容后会自动出现在这里。' }];

    return [
      {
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
          title: thought.tag || '想法',
          eyebrow: displayDate(thought.date),
          body: thought.content,
        }))
      : [{ title: '还没有新的感想', eyebrow: 'Empty state', body: 'Notion 里有内容后会自动出现在这里。' }];

    return [
      {
        title: '想法',
        eyebrow: 'M03 / Thoughts',
        body: '日常判断、犹豫和闪念，被保存成一组可以横向浏览的短页。',
      },
      ...rows,
    ];
  }

  return [
    {
      title: ABOUT.heading,
      eyebrow: 'M04 / About',
      body: ABOUT.body,
    },
    ...ABOUT.chips.map((chip) => ({
      title: chip,
      eyebrow: 'Identity tag',
      body: '这是一个可以继续扩写的自我介绍标签。',
    })),
  ];
}

export default function ArchiveHorizontalPage({
  moduleKey,
  milestones,
  thoughts,
}: ArchiveHorizontalPageProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const touchYRef = useRef(0);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const frameRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);
  const moduleMeta = MODULES.find((item) => item.key === moduleKey) ?? MODULES[0];
  const panels = buildPanels(moduleKey, milestones, thoughts);
  const panelCount = Math.max(panels.length, 1);

  useEffect(() => {
    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
    };
  }, []);

  useEffect(() => {
    const publish = (next: number) => {
      setProgress(next);
      setActive(Math.min(Math.round(next * (panelCount - 1)), panelCount - 1));
    };

    const animate = () => {
      const current = progressRef.current;
      const target = targetProgressRef.current;
      const next = current + (target - current) * 0.14;
      const settled = Math.abs(target - next) < 0.0008;

      progressRef.current = settled ? target : next;
      publish(progressRef.current);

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
      const range = Math.max(window.innerHeight * Math.max(panelCount - 1, 1) * 1.05, 1);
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
    publish(0);

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [panelCount]);

  return (
    <main
      ref={sectionRef}
      className="h-screen overflow-hidden"
      style={{
        backgroundColor: moduleMeta.softColor,
        color: moduleMeta.textColor,
      }}
    >
      <div className="relative h-screen overflow-hidden">
        <div className="personal-grid absolute inset-0 opacity-85" />
        <div
          className="pointer-events-none absolute -left-[12vw] bottom-[-18vh] h-[48vh] w-[58vw] rounded-tr-[90px] opacity-70"
          style={{
            backgroundColor: moduleMeta.color,
            transform: `translate3d(${progress * 18}vw, ${progress * -6}vh, 0)`,
          }}
        />
        <div
          className="pointer-events-none absolute right-[-10vw] top-[8vh] h-[30vh] w-[44vw] rounded-bl-[80px] bg-background/42"
          style={{ transform: `translate3d(${progress * -20}vw, ${progress * 10}vh, 0)` }}
        />

        <header className="absolute inset-x-0 top-0 z-30 flex items-start justify-between px-5 pt-6 font-mono uppercase sm:px-9 sm:pt-8">
          <div>
            <p className="text-[10px] tracking-[0.24em] opacity-55">{moduleMeta.index} / {moduleMeta.en}</p>
            <p className="mt-2 text-[10px] tracking-[0.24em] opacity-38">
              {String(active + 1).padStart(2, '0')} / {String(panelCount).padStart(2, '0')}
            </p>
          </div>
          <Link
            href="/"
            className="rounded-full border border-foreground/18 bg-background/44 px-4 py-2 text-[10px] tracking-[0.18em] backdrop-blur-md transition hover:bg-foreground hover:text-background"
          >
            Back
          </Link>
        </header>

        <div
          className="absolute inset-y-0 left-0 flex items-stretch gap-[10vw] px-[8vw] will-change-transform"
          style={{
            width: `${panelCount * 86 + (panelCount - 1) * 10}vw`,
            transform: `translate3d(${-progress * (panelCount - 1) * 96}vw, 0, 0)`,
            transition: 'transform 120ms linear',
          }}
        >
          {panels.map((panel, index) => (
            <article
              key={`${panel.title}-${index}`}
              className="relative flex h-screen w-[86vw] shrink-0 items-center overflow-visible"
            >
              <div
                className="pointer-events-none absolute left-[6vw] top-[16vh] h-[32vh] w-[34vw] rounded-br-[80px] opacity-45"
                style={{
                  backgroundColor: index % 2 === 0 ? moduleMeta.color : 'rgb(255 255 255 / 0.48)',
                  transform: `translate3d(${(progress * panelCount - index) * 4}vw, 0, 0)`,
                }}
              />
              <div
                className="pointer-events-none absolute -right-[10vw] top-[9vh] font-mono text-[clamp(9rem,24vw,22rem)] uppercase leading-none tracking-normal opacity-[0.045]"
                style={{
                  transform: `translate3d(${(index - progress * (panelCount - 1)) * -3}vw, 0, 0)`,
                }}
              >
                {String(index + 1).padStart(2, '0')}
              </div>

              <div className="relative z-10 grid w-full gap-8 sm:grid-cols-[0.78fr_0.72fr] sm:items-end">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] opacity-46">
                    {panel.eyebrow}
                  </p>
                  <h1
                    className="mt-6 max-w-[11ch] text-[clamp(4.7rem,11.5vw,12rem)] font-extralight leading-[0.76] tracking-normal"
                    style={{
                      opacity: Math.max(0.28, 1 - Math.abs(progress * (panelCount - 1) - index) * 0.28),
                      transform: `translate3d(${(index - progress * (panelCount - 1)) * 2.5}vw, 0, 0)`,
                    }}
                  >
                      {panel.title}
                  </h1>
                </div>
                <p
                  className="max-w-[640px] border-t border-foreground/18 pt-6 text-xl leading-relaxed opacity-70 sm:text-[1.65rem] sm:leading-relaxed"
                  style={{
                    transform: `translate3d(${(index - progress * (panelCount - 1)) * 1.4}vw, 0, 0)`,
                  }}
                >
                  {panel.body}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="absolute inset-x-5 bottom-6 z-40 h-px bg-foreground/14 sm:inset-x-9">
          <div
            className="h-full bg-foreground"
            style={{ width: `${Math.max(progress * 100, 2)}%` }}
          />
        </div>
      </div>
    </main>
  );
}
