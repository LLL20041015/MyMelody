import { formatDate, type Thought } from '@/lib/notion';

interface ThoughtListProps {
  thoughts: Thought[];
}

export default function ThoughtList({ thoughts }: ThoughtListProps) {
  if (thoughts.length === 0) {
    return <p className="personal-copy text-sm text-faint">还没有新的感想。</p>;
  }

  return (
    <div className="divide-y divide-line">
      {thoughts.map((thought) => (
        <article key={thought.id} className="py-7 first:pt-0 last:pb-0">
          <p className="personal-copy whitespace-pre-wrap text-base leading-relaxed text-foreground">
            {thought.content}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <time className="personal-micro text-faint">
              {formatDate(thought.date)}
            </time>
            {thought.tag && (
              <span className="personal-micro border border-line px-2 py-0.5 text-muted">
                {thought.tag}
              </span>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}
