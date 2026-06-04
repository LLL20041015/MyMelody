// Placeholder copy — edit heading / subline / chips freely.
const HEADING = '你好，我是 Lulei。';
const SUBLINE = '在这里记录我的经历、想法和正在成为的自己。';
const CHIPS = ['Product-minded', 'Builder', 'Life Notes'];

export default function Hero() {
  return (
    <header className="pt-16 pb-12 sm:pt-24 sm:pb-16">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">
        MyMelody
      </p>

      <h1 className="mt-6 text-3xl sm:text-4xl font-semibold tracking-tight text-foreground">
        {HEADING}
      </h1>

      <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
        {SUBLINE}
      </p>

      <ul className="mt-8 flex flex-wrap gap-2.5">
        {CHIPS.map((chip) => (
          <li
            key={chip}
            className="rounded-full border border-line px-3 py-1 font-mono text-xs tracking-wide text-muted"
          >
            {chip}
          </li>
        ))}
      </ul>
    </header>
  );
}
