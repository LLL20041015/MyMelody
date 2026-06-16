// Placeholder copy. Edit heading, subline, and chips freely.
const HEADING = '你好，我是 Lulei。';
const SUBLINE = '在这里记录我的经历、想法和正在成为的自己。';
const CHIPS = ['Builder', 'Observer', 'Life Notes'];

export default function Hero() {
  return (
    <header className="pt-16 pb-12 sm:pt-24 sm:pb-16">
      <p className="personal-micro text-accent">
        MyMelody
      </p>

      <h1 className="personal-display-strong mt-6 text-3xl text-foreground sm:text-4xl">
        {HEADING}
      </h1>

      <p className="personal-copy mt-5 max-w-md text-base leading-relaxed text-muted">
        {SUBLINE}
      </p>

      <ul className="mt-8 flex flex-wrap gap-2.5">
        {CHIPS.map((chip) => (
          <li
            key={chip}
            className="personal-micro border border-line px-3 py-1 text-muted"
          >
            {chip}
          </li>
        ))}
      </ul>
    </header>
  );
}
