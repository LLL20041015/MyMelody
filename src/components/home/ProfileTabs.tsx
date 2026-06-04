'use client';

import { useState, type ReactNode } from 'react';

type TabKey = 'timeline' | 'thoughts';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'timeline', label: '大事件时间线' },
  { key: 'thoughts', label: '个人感想' },
];

interface ProfileTabsProps {
  timeline: ReactNode;
  thoughts: ReactNode;
}

export default function ProfileTabs({ timeline, thoughts }: ProfileTabsProps) {
  const [active, setActive] = useState<TabKey>('timeline');

  return (
    <section className="border-t border-line pt-8">
      <div
        role="tablist"
        aria-label="内容分区"
        className="flex gap-8 border-b border-line"
      >
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(tab.key)}
              className={`-mb-px border-b-2 pb-3 text-sm tracking-wide transition-colors ${
                isActive
                  ? 'border-accent text-foreground'
                  : 'border-transparent text-faint hover:text-muted'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="pt-10">
        <div hidden={active !== 'timeline'}>{timeline}</div>
        <div hidden={active !== 'thoughts'}>{thoughts}</div>
      </div>
    </section>
  );
}
