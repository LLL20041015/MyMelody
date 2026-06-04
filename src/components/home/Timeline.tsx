import { formatDate, type Milestone } from '@/lib/notion';

interface TimelineProps {
  items: Milestone[];
}

export default function Timeline({ items }: TimelineProps) {
  if (items.length === 0) {
    return <p className="text-sm text-faint">时间线还在书写中。</p>;
  }

  return (
    <ol className="space-y-10">
      {items.map((item) => (
        <li
          key={item.id}
          className="relative border-l border-line pl-6 sm:pl-8"
        >
          <span
            aria-hidden
            className="absolute -left-[3px] top-1.5 h-1.5 w-1.5 rounded-full bg-accent"
          />

          <time className="font-mono text-xs tracking-wide text-faint">
            {formatDate(item.date)}
          </time>

          <h3 className="mt-1.5 text-base font-medium text-foreground">
            {item.title}
          </h3>

          {item.description && (
            <p className="mt-2 text-sm leading-relaxed text-muted whitespace-pre-wrap">
              {item.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            {item.tag && (
              <span className="rounded-full border border-line px-2 py-0.5 font-mono text-[11px] tracking-wide text-muted">
                {item.tag}
              </span>
            )}
            {item.url && (
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-accent underline underline-offset-4 decoration-line hover:decoration-accent"
              >
                查看
              </a>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
