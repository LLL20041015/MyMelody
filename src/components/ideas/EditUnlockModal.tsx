'use client';

import { useActionState, useEffect } from 'react';
import { unlockEditAction } from '@/app/archive/ideas/actions';
import { initialActionState } from '@/app/archive/ideas/types';

// Edit-password popup. On success the server action sets the edit cookie and
// revalidates; the parent sees `canEdit` flip to true and closes this modal.
export default function EditUnlockModal({ onClose }: { onClose: () => void }) {
  const [state, formAction, pending] = useActionState(unlockEditAction, initialActionState);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="ideas-scrim fixed inset-0 z-50 flex items-center justify-center px-6"
      style={{ backgroundColor: 'rgb(22 23 26 / 0.34)', backdropFilter: 'blur(6px)' }}
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-unlock-title"
        onClick={(e) => e.stopPropagation()}
        className="ideas-pop w-full max-w-[24rem] rounded-[14px] border border-foreground/15 p-7 sm:p-8"
        style={{ backgroundColor: 'var(--paper-wash)' }}
      >
        <p className="personal-micro text-foreground/45">编辑权限</p>
        <h2
          id="edit-unlock-title"
          className="personal-display-strong mt-3 text-[1.6rem] leading-tight text-foreground"
        >
          输入编辑密码
        </h2>
        <p className="personal-copy mt-2 text-sm leading-relaxed text-foreground/50">
          解锁后即可新增、编辑、归档想法。
        </p>

        <form action={formAction} className="mt-6">
          <label htmlFor="edit-password" className="personal-micro block text-foreground/45">
            编辑密码
          </label>
          <input
            id="edit-password"
            name="password"
            type="password"
            autoComplete="off"
            autoFocus
            required
            aria-describedby={state.error ? 'edit-unlock-error' : undefined}
            className="ideas-field mt-3 h-12 w-full px-4 text-base text-foreground"
          />
          <div className="mt-5 flex items-center gap-3">
            <button
              type="submit"
              disabled={pending}
              className="personal-micro inline-flex h-11 flex-1 items-center justify-center rounded-full border border-foreground/25 text-foreground outline-none transition hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background active:translate-y-px disabled:opacity-50"
            >
              {pending ? '解锁中…' : '解锁编辑'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="personal-micro inline-flex h-11 items-center justify-center px-3 text-foreground/45 outline-none transition hover:text-foreground focus-visible:text-foreground"
            >
              取消
            </button>
          </div>
        </form>

        <p className="personal-micro mt-4 min-h-[1.1rem]" aria-live="polite">
          {state.error ? (
            <span id="edit-unlock-error" className="text-[#9a4f47]">
              {state.error}
            </span>
          ) : (
            ''
          )}
        </p>
      </div>
    </div>
  );
}
