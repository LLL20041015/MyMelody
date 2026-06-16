'use client';

import Link from 'next/link';
import { useCallback, useState } from 'react';
import { logoutAction } from '@/app/archive/ideas/actions';
import { formatDate, type Thought } from '@/lib/notion';
import EditUnlockModal from './EditUnlockModal';
import ThoughtEditor from './ThoughtEditor';
import ThoughtReader from './ThoughtReader';

type Selection = { kind: 'compose' } | { kind: 'item'; id: string };

interface IdeasArchiveProps {
  thoughts: Thought[];
  canEdit: boolean;
}

export default function IdeasArchive({ thoughts, canEdit }: IdeasArchiveProps) {
  const [selection, setSelection] = useState<Selection>(() =>
    canEdit
      ? { kind: 'compose' }
      : thoughts.length
        ? { kind: 'item', id: thoughts[0].id }
        : { kind: 'compose' }
  );
  // Bumping this remounts the editor so a fresh composer clears cleanly.
  const [composerKey, setComposerKey] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);

  const resetToComposer = useCallback(() => {
    setSelection({ kind: 'compose' });
    setComposerKey((k) => k + 1);
  }, []);
  const selectItem = useCallback((id: string) => setSelection({ kind: 'item', id }), []);
  const closeEditModal = useCallback(() => setShowEditModal(false), []);

  // The modal render is guarded by `!canEdit` below, so once edit access is
  // granted (page re-renders with canEdit=true) the editor takes over and the
  // modal disappears on its own — no effect needed.
  const selectedThought =
    selection.kind === 'item'
      ? thoughts.find((thought) => thought.id === selection.id) ?? null
      : null;

  const backToModules = () => {
    try {
      sessionStorage.setItem('returnTo', 'modules');
    } catch {}
  };

  return (
    <main
      className="personal-surface min-h-[100dvh] text-foreground"
      style={{ backgroundColor: 'var(--background)' }}
    >
      <div className="mx-auto w-full max-w-[1400px] px-5 py-10 sm:px-9 sm:py-14 lg:px-14">
        {/* header */}
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-5">
          <div className="ideas-rise">
            <p className="personal-micro text-foreground/45">
              M03 · SHŪYÙ · {String(thoughts.length).padStart(2, '0')} ·{' '}
              <span className={canEdit ? 'text-foreground/70' : 'text-foreground/45'}>
                {canEdit ? '编辑模式' : '只读'}
              </span>
            </p>
            <h1
              className="mt-4 text-foreground"
              style={{
                fontFamily: 'var(--font-cjk)',
                fontWeight: 500,
                fontSize: 'clamp(2.7rem, 10vw, 4.4rem)',
                letterSpacing: '0.12em',
                lineHeight: 0.95,
              }}
            >
              书寓
            </h1>
            <p className="personal-copy mt-3 text-base leading-relaxed text-foreground/55">
              在这里梳理存量，把抽象的思想变成可见、可用、可复盘的系统。
            </p>
          </div>

          <div className="ideas-rise flex items-center gap-3">
            {canEdit ? (
              <button
                type="button"
                onClick={resetToComposer}
                className="personal-micro inline-flex h-10 items-center justify-center rounded-full border border-foreground/25 px-5 text-foreground outline-none transition hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background active:translate-y-px"
              >
                ＋ New
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowEditModal(true)}
                className="personal-micro inline-flex h-10 items-center justify-center rounded-full border border-foreground/25 px-5 text-foreground outline-none transition hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background active:translate-y-px"
              >
                Edit
              </button>
            )}
            <Link
              href="/"
              scroll={false}
              onClick={backToModules}
              className="personal-micro inline-flex h-10 items-center justify-center px-3 text-foreground/55 outline-none transition hover:text-foreground focus-visible:text-foreground active:translate-y-px"
            >
              Back
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="personal-micro inline-flex h-10 items-center justify-center px-3 text-foreground/45 outline-none transition hover:text-foreground focus-visible:text-foreground active:translate-y-px"
              >
                Lock
              </button>
            </form>
          </div>
        </div>

        {/* workbench */}
        <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(280px,38%)_1fr] lg:gap-14">
          {/* editorial index */}
          <section aria-label="想法索引" className="lg:max-h-[70dvh] lg:overflow-y-auto lg:pr-2">
            {thoughts.length === 0 ? (
              <p className="ideas-rise personal-copy max-w-[34ch] text-base leading-[1.8] text-foreground/45">
                还没有新的感想，先留下一句正在形成的判断。
              </p>
            ) : (
              <ul className="border-t border-foreground/12">
                {thoughts.map((thought, index) => {
                  const active = selection.kind === 'item' && selection.id === thought.id;
                  return (
                    <li key={thought.id} className="border-b border-foreground/12">
                      <button
                        type="button"
                        onClick={() => selectItem(thought.id)}
                        style={{ animationDelay: `${Math.min(index * 55, 440)}ms` }}
                        className={`ideas-rise group block w-full border-l-2 py-5 text-left outline-none transition-[padding,border-color] duration-300 focus-visible:bg-foreground/[0.04] ${
                          active
                            ? 'border-foreground pl-4'
                            : 'border-transparent pl-0 hover:pl-3'
                        }`}
                      >
                        <div className="personal-micro flex items-center justify-between gap-3 text-foreground/45">
                          <span>{formatDate(thought.date) || '—'}</span>
                          {thought.tag ? (
                            <span className="text-foreground/55">{thought.tag}</span>
                          ) : null}
                        </div>
                        <p
                          className={`personal-copy mt-3 text-[1.02rem] leading-[1.6] transition-colors ${
                            active ? 'text-foreground' : 'text-foreground/65 group-hover:text-foreground'
                          }`}
                          style={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                          }}
                        >
                          {thought.content || '（空白想法）'}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* right pane: editor (edit tier) or reader (access tier) */}
          <section aria-label={canEdit ? '想法编辑器' : '想法阅读'} className="relative min-h-[60dvh]">
            {canEdit ? (
              <ThoughtEditor
                key={selectedThought ? `edit-${selectedThought.id}` : `new-${composerKey}`}
                mode={selectedThought ? 'edit' : 'new'}
                thought={selectedThought}
                onCreated={resetToComposer}
                onArchived={resetToComposer}
                onCancel={resetToComposer}
              />
            ) : (
              <ThoughtReader
                key={selectedThought ? `read-${selectedThought.id}` : 'read-empty'}
                thought={selectedThought}
              />
            )}
          </section>
        </div>
      </div>

      {showEditModal && !canEdit ? <EditUnlockModal onClose={closeEditModal} /> : null}
    </main>
  );
}
