'use client';

import {
  type CSSProperties,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';

const clamp = (n: number) => Math.min(Math.max(n, 0), 1);
const ease = (t: number) => 1 - Math.pow(1 - clamp(t), 3);

// Word bank. Each visit surfaces a random handful (see pickSubset), so the
// field reads as freshly composed every load rather than a fixed list.
// Later this can be fed from a Notion "keywords" table.
const WORD_BANK = [
  '好奇心',
  'Restraint',
  '审美',
  'London',
  'Becoming',
  '诚实',
  'Curiosity',
  '留白',
  '社会价值',
  '增量',
  '求索',
  '自我提升',
  '算法',
  'Learner',
  'Observer',
  '竞技',
];

// How many words to show on a given load.
const MIN_SHOWN = 7;
const MAX_SHOWN = 9;

// Pick a random subset of the bank, so different words appear each visit.
function pickSubset(bank: string[]): string[] {
  const shuffled = [...bank].sort(() => Math.random() - 0.5);
  const span = MAX_SHOWN - MIN_SHOWN + 1;
  const count = Math.min(bank.length, MIN_SHOWN + Math.floor(Math.random() * span));
  return shuffled.slice(0, count);
}

const isCJK = (s: string) => /[㐀-鿿]/.test(s);

interface Placed {
  text: string;
  top: number;
  left: number;
  size: number; // rem (moderate)
  weight: number;
  baseOpacity: number;
  italic: boolean;
}

function buildLayout(words: string[]): Placed[] {
  const n = words.length;
  const cols = Math.min(3, Math.ceil(Math.sqrt(n)));
  const rows = Math.ceil(n / cols);
  const shuffled = [...words].sort(() => Math.random() - 0.5);

  return shuffled.map((text, i) => {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const jx = (Math.random() - 0.5) * (78 / cols) * 0.5;
    const jy = (Math.random() - 0.5) * (56 / rows) * 0.5;
    const left = 11 + (78 * (c + 0.5)) / cols + jx;
    const top = 22 + (56 * (r + 0.5)) / rows + jy;
    // moderate sizes only — never too big or too small
    const size = 1.8 + Math.random() * 2.3;
    return {
      text,
      top,
      left,
      size,
      weight: Math.random() < 0.32 ? 500 : 300,
      baseOpacity: 0.5 + Math.random() * 0.48,
      italic: Math.random() < 0.16 && !isCJK(text),
    };
  });
}

export interface KeywordFieldHandle {
  // Called every animation frame by the parent's rAF loop — no React re-render.
  update: (phrase: number, exit: number) => void;
}

interface KeywordFieldProps {
  reduced: boolean;
  keywords?: string[];
}

const KeywordField = forwardRef<KeywordFieldHandle, KeywordFieldProps>(function KeywordField(
  { reduced, keywords = WORD_BANK },
  ref,
) {
  // Built on the client so the random subset/positions/sizes are fresh each
  // load (and so there is no SSR/hydration mismatch from Math.random).
  const [layout, setLayout] = useState<Placed[]>([]);
  const spanRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    setLayout(buildLayout(pickSubset(keywords)));
  }, [keywords]);

  useImperativeHandle(
    ref,
    () => ({
      update(phrase: number, exit: number) {
        const spans = spanRefs.current;
        const n = layout.length;
        for (let i = 0; i < n; i += 1) {
          const el = spans[i];
          const kw = layout[i];
          if (!el || !kw) continue;
          const r = reduced ? clamp(phrase) : ease(clamp((phrase * (n + 3) - i) / 3));
          const visible = r * (1 - exit);
          const cut = -18 + r * 130;
          const mask = `linear-gradient(100deg, #000 0%, #000 ${cut}%, transparent ${Math.min(cut + 16, 150)}%)`;
          el.style.opacity = String(visible * kw.baseOpacity);
          el.style.transform = `translate(-50%, -50%) translateY(${(1 - r) * 16 - exit * 28}px)`;
          el.style.filter = reduced ? 'none' : `blur(${(1 - r) * 7 + exit * 7}px)`;
          el.style.maskImage = mask;
          el.style.setProperty('-webkit-mask-image', mask);
        }
      },
    }),
    [layout, reduced],
  );

  return (
    <div className="pointer-events-none absolute inset-0 z-30" aria-hidden>
      {layout.map((kw, i) => {
        const cjk = isCJK(kw.text);
        const style: CSSProperties = {
          position: 'absolute',
          top: `${kw.top}%`,
          left: `${kw.left}%`,
          transform: 'translate(-50%, -50%) translateY(16px)',
          fontFamily: cjk ? 'var(--font-cjk)' : 'var(--font-display)',
          fontSize: `clamp(${(kw.size * 0.62).toFixed(2)}rem, ${(kw.size * 1.25).toFixed(2)}vw, ${kw.size.toFixed(2)}rem)`,
          fontWeight: kw.weight,
          fontStyle: kw.italic ? 'italic' : 'normal',
          letterSpacing: cjk ? '0.05em' : '-0.012em',
          lineHeight: 1,
          whiteSpace: 'nowrap',
          color: 'var(--foreground)',
          opacity: 0,
          willChange: 'opacity, filter, transform',
        };
        return (
          <span
            key={`${kw.text}-${i}`}
            ref={(el) => {
              spanRefs.current[i] = el;
            }}
            style={style}
          >
            {kw.text}
          </span>
        );
      })}
    </div>
  );
});

export default KeywordField;
