'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { loginAction } from '@/app/archive/ideas/actions';
import { initialActionState } from '@/app/archive/ideas/types';

// Quiet unlock screen for 书寓. The access password opens read-only mode; when
// it is right the server action sets the cookie and revalidates, so the page
// re-renders straight into the workbench — no client-side redirect needed.
export default function IdeasGate({ configured }: { configured: boolean }) {
  const [state, formAction, pending] = useActionState(loginAction, initialActionState);

  return (
    <main
      className="personal-surface relative flex min-h-[100dvh] flex-col items-center justify-center px-6 text-foreground"
      style={{ backgroundColor: 'var(--background)' }}
    >
      <header className="personal-micro absolute right-5 top-6 sm:right-9 sm:top-8">
        <Link
          href="/"
          scroll={false}
          onClick={() => {
            try {
              sessionStorage.setItem('returnTo', 'modules');
            } catch {}
          }}
          className="border border-foreground/20 bg-background/46 px-4 py-2 backdrop-blur-md transition hover:bg-foreground hover:text-background active:translate-y-px"
        >
          Back
        </Link>
      </header>

      <div className="ideas-rise w-full max-w-[27rem]">
        <p className="personal-micro text-foreground/45">M03 · SHŪYÙ</p>
        <h1
          className="mt-5 text-foreground"
          style={{
            fontFamily: 'var(--font-cjk)',
            fontWeight: 500,
            fontSize: 'clamp(4.2rem, 17vw, 7rem)',
            letterSpacing: '0.14em',
            lineHeight: 0.95,
          }}
        >
          书寓
        </h1>
        <p className="personal-copy mt-5 text-base leading-relaxed text-foreground/55">
          在这里梳理存量，把抽象的思想变成可见、可用、可复盘的系统。
        </p>

        <form action={formAction} className="mt-9">
          <label htmlFor="password" className="personal-micro block text-foreground/45">
            访问密码
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            autoFocus
            required
            aria-describedby={state.error ? 'gate-error' : undefined}
            className="ideas-field mt-3 h-12 w-full px-4 text-base text-foreground"
          />
          <button
            type="submit"
            disabled={pending}
            className="personal-micro mt-4 inline-flex h-11 w-full items-center justify-center rounded-full border border-foreground/25 bg-transparent text-foreground outline-none transition hover:bg-foreground hover:text-background focus-visible:bg-foreground focus-visible:text-background active:translate-y-px disabled:opacity-50"
          >
            {pending ? '解锁中…' : '解锁'}
          </button>
        </form>

        <p className="personal-micro mt-4 min-h-[1.1rem]" aria-live="polite">
          {state.error ? (
            <span id="gate-error" className="text-[#9a4f47]">
              {state.error}
            </span>
          ) : !configured ? (
            <span className="text-foreground/40">
              还没有设置访问密码 · 在环境变量里配置 IDEAS_PASSWORD
            </span>
          ) : (
            ''
          )}
        </p>

        <p className="personal-copy mt-7 border-t border-foreground/12 pt-6 text-sm leading-relaxed text-foreground/45">
          如果你对我的想法好奇，请联系 lll 本人索要访问密码。
        </p>
      </div>
    </main>
  );
}
