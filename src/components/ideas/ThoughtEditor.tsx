'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import {
  archiveThoughtAction,
  createThoughtAction,
  updateThoughtAction,
} from '@/app/archive/ideas/actions';
import { initialActionState } from '@/app/archive/ideas/types';
import type { Thought } from '@/lib/notion';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

interface ThoughtEditorProps {
  mode: 'new' | 'edit';
  thought?: Thought | null;
  onCreated: () => void;
  onArchived: () => void;
  onCancel: () => void;
}

export default function ThoughtEditor({
  mode,
  thought,
  onCreated,
  onArchived,
  onCancel,
}: ThoughtEditorProps) {
  const [content, setContent] = useState(thought?.content ?? '');
  const [date, setDate] = useState(thought?.date ? thought.date.slice(0, 10) : todayStr());
  const [tag, setTag] = useState(thought?.tag ?? '');
  const [confirmingArchive, setConfirmingArchive] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const [createState, createSubmit, creating] = useActionState(
    createThoughtAction,
    initialActionState
  );
  const [updateState, updateSubmit, updating] = useActionState(
    updateThoughtAction,
    initialActionState
  );
  const [archiveState, archiveSubmit, archiving] = useActionState(
    archiveThoughtAction,
    initialActionState
  );

  // Create / archive remount the editor (parent changes the key), so these
  // callbacks fire once and never loop.
  useEffect(() => {
    if (createState.ok && createState.status === 'created') onCreated();
  }, [createState, onCreated]);
  useEffect(() => {
    if (archiveState.ok && archiveState.status === 'archived') onArchived();
  }, [archiveState, onArchived]);

  const isEdit = mode === 'edit';
  const pending = creating || updating;
  const state = isEdit ? updateState : createState;
  const saved = isEdit && updateState.ok && updateState.status === 'updated';

  const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && (event.key === 'Enter' || event.key === 'NumpadEnter')) {
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  return (
    <div className="ideas-rise flex h-full flex-col">
      <div className="personal-micro flex items-center justify-between text-foreground/45">
        <span>{isEdit ? 'NOTE · 编辑' : 'NOTE · 新建'}</span>
        <span>{isEdit && thought ? thought.id.slice(0, 8) : todayStr().replace(/-/g, '.')}</span>
      </div>

      <form
        ref={formRef}
        action={isEdit ? updateSubmit : createSubmit}
        className="mt-5 flex flex-1 flex-col"
      >
        {isEdit && thought ? <input type="hidden" name="id" value={thought.id} /> : null}

        <textarea
          name="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={onKeyDown}
          required
          rows={8}
          placeholder="写下一句正在形成的判断…（⌘+Enter 保存）"
          className="ideas-field min-h-[40dvh] w-full flex-1 resize-none px-5 py-4 text-[1.15rem] leading-[1.7] text-foreground placeholder:text-foreground/30 sm:min-h-[44dvh]"
        />

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="personal-micro block text-foreground/45">时间</span>
            <input
              type="date"
              name="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="ideas-field mt-2 h-11 w-full px-3 text-sm text-foreground"
            />
          </label>
          <label className="block">
            <span className="personal-micro block text-foreground/45">标签 · 可选</span>
            <input
              type="text"
              name="tag"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="判断 / 闪念 / 犹豫…"
              className="ideas-field mt-2 h-11 w-full px-3 text-sm text-foreground placeholder:text-foreground/30"
            />
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="personal-micro inline-flex h-11 items-center justify-center rounded-full border border-foreground/25 px-6 text-foreground outline-none transition hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background active:translate-y-px disabled:opacity-50"
          >
            {pending ? '保存中…' : isEdit ? '保存修改' : '保存想法'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="personal-micro inline-flex h-11 items-center justify-center px-3 text-foreground/45 outline-none transition hover:text-foreground focus-visible:text-foreground"
          >
            取消
          </button>

          <span className="personal-micro ml-auto min-h-[1.1rem]" aria-live="polite">
            {state.error ? (
              <span className="text-[#9a4f47]">{state.error}</span>
            ) : saved ? (
              <span className="text-foreground/45">已保存 ·</span>
            ) : (
              ''
            )}
          </span>
        </div>
      </form>

      {isEdit && thought ? (
        <div className="mt-6 border-t border-foreground/12 pt-5">
          {confirmingArchive ? (
            <form action={archiveSubmit} className="flex items-center gap-3">
              <input type="hidden" name="id" value={thought.id} />
              <span className="personal-micro text-foreground/55">确认归档这条想法?</span>
              <button
                type="submit"
                disabled={archiving}
                className="personal-micro inline-flex h-9 items-center justify-center rounded-full border border-[#9a4f47]/45 px-4 text-[#9a4f47] outline-none transition hover:bg-[#9a4f47] hover:text-background focus-visible:bg-[#9a4f47] focus-visible:text-background active:translate-y-px disabled:opacity-50"
              >
                {archiving ? '归档中…' : '确认归档'}
              </button>
              <button
                type="button"
                onClick={() => setConfirmingArchive(false)}
                className="personal-micro inline-flex h-9 items-center px-2 text-foreground/45 outline-none transition hover:text-foreground focus-visible:text-foreground"
              >
                取消
              </button>
              {archiveState.error ? (
                <span className="personal-micro text-[#9a4f47]" aria-live="polite">
                  {archiveState.error}
                </span>
              ) : null}
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingArchive(true)}
              className="personal-micro text-foreground/40 outline-none transition hover:text-[#9a4f47] focus-visible:text-[#9a4f47]"
            >
              归档这条想法
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}
