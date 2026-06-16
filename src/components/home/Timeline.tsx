import { formatDate, type Milestone } from '@/lib/notion';

interface TimelineProps {
  items: Milestone[];
}

export default function Timeline({ items }: TimelineProps) {
  if (items.length === 0) {
    return <p className="personal-copy text-sm text-faint">时间线还在书写中。</p>;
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
            className="absolute -left-[3px] top-1.5 h-1.5 w-1.5 bg-accent"
          />

          <time className="personal-micro text-faint">
            {formatDate(item.date)}
          </time>

          <h3 className="personal-display-strong mt-1.5 text-base text-foreground">
            {item.title}
          </h3>

          {item.description && (
            <p className="personal-copy mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted">
              {item.description}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-3">
            {item.tag && (
              <span className="personal-micro border border-line px-2 py-0.5 text-muted">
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
