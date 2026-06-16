'use client';

import { formatDate, type Thought } from '@/lib/notion';

// Read-only detail pane (access tier). Calm typesetting, no form controls.
export default function ThoughtReader({ thought }: { thought: Thought | null }) {
  if (!thought) {
    return (
      <div className="ideas-rise flex h-full min-h-[40dvh] items-center">
        <p className="personal-copy max-w-[34ch] text-base leading-[1.8] text-foreground/40">
          选择左侧的一条想法，在这里安静地读。
        </p>
      </div>
    );
  }

  return (
    <article className="ideas-rise flex h-full flex-col">
      <div className="personal-micro flex items-center justify-between gap-3 text-foreground/45">
        <span>{formatDate(thought.date) || '—'}</span>
        {thought.tag ? <span className="text-foreground/55">{thought.tag}</span> : null}
      </div>
      <div className="mt-7 border-t border-foreground/12 pt-7">
        <p className="personal-copy whitespace-pre-wrap text-[1.35rem] leading-[1.85] text-foreground/85 sm:text-[1.5rem]">
          {thought.content || '（空白想法）'}
        </p>
      </div>
    </article>
  );
}
