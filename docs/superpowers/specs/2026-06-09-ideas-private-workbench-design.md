# /archive/ideas — Private Thoughts Workbench

Date: 2026-06-09
Scope: rebuild ONLY the `想法` / `/archive/ideas` sub-module. `place / timeline / about`
keep using the existing `ArchiveHorizontalPage`. No changes to the home page, the
home scroll choreography, or Notion read parsing for the other modules.

## Design read

A private thoughts archive read as a *quiet-luxury writing desk / editorial index for
the owner only* — not a blog list, not an admin panel. Existing cold-grey (`--background`
`#e8e9ea`) / near-black (`--foreground` `#16171a`) poster + editorial language.
Transform/opacity-only motion on the shared `--ease` / `--dur-*` tokens.

## Decisions (confirmed with the owner)

- Include a **restrained archive** control (Notion `archived:true`), confirm-gated — not a
  loud red delete.
- English headline: **PRIVATE NOTES**. Chinese subtitle: **日常的判断、犹豫和闪念**.
- Mutations via **Server Actions** (not route handlers).

## Routing & rendering

- New `src/app/archive/ideas/page.tsx` — Server Component. Reads `cookies()`, which opts
  the route into **dynamic rendering**: ideas content is never in static HTML and is fresh
  after each mutation. The dedicated segment wins over `[module]` for `/archive/ideas`.
- Edit `src/app/archive/[module]/page.tsx` — `generateStaticParams` + runtime guard limited
  to `place / timeline / about` (`notFound()` for `ideas`). Drop its `getThoughts()` call;
  only `getMilestones()` is needed; pass `thoughts={[]}`. `place/timeline/about` stay SSG
  with `revalidate = 60`. `ArchiveHorizontalPage` is otherwise untouched.

## Auth (server-only; nothing secret reaches the client)

`src/lib/ideasAuth.ts` (`node:crypto`):

- `sessionToken()` = HMAC-SHA256 of a fixed message; secret = `IDEAS_SESSION_SECRET ?? IDEAS_PASSWORD`.
  The cookie stores this token, **never** the password.
- `verifyPassword(input)` = `timingSafeEqual` against `IDEAS_PASSWORD`.
- `isAuthed()` = `timingSafeEqual` of the `ideas_auth` cookie vs `sessionToken()`.
- Cookie options: `httpOnly:true, sameSite:'lax', secure:production, path:'/archive/ideas', maxAge: 7d`.

The page: not authed → render `<IdeasGate/>` only and DO NOT call `getThoughts()`.
Authed → `getThoughts()` → `<IdeasArchive thoughts={...}/>`.

## Mutations — `src/app/archive/ideas/actions.ts` (`'use server'`)

Each returns `{ ok: boolean; error?: string; status?: string; savedId?: string }` for
`useActionState`:

- `loginAction` → `verifyPassword` → set cookie → `revalidatePath('/archive/ideas')`.
- `logoutAction` → delete cookie (quiet **Lock** control).
- `createThoughtAction` / `updateThoughtAction` / `archiveThoughtAction` → **each re-checks
  `isAuthed()` first** (defense in depth), then mutates Notion, then `revalidatePath`.

## Notion — extend `src/lib/notion.ts` (same raw-fetch style, never throws)

- `retrieveDatabaseSchema()` → detect whether **内容** is `title` or `rich_text`; build the
  matching payload (no hard-writing the wrong type).
- `createThought({content,date,tag})` — 内容 required, 时间 defaults to today, 标签 optional `select`.
- `updateThought(id, {...})` — edit 内容/时间/标签 (empty tag clears the select).
- `archiveThought(id)` — `PATCH /pages/{id}` `{archived:true}`.

## Components — `src/components/ideas/`

- `IdeasGate.tsx` — quiet centered unlock (`useActionState(loginAction)`); inline `aria-live`
  error; on success the server page re-renders authed.
- `IdeasArchive.tsx` — orchestrator + left editorial index (date · tag · preview · hairline ·
  hover fade). Selection state `'new' | id`. Header: **＋ New** and **Lock**.
- `ThoughtEditor.tsx` — right pane: large textarea (内容), date (时间, default today), tag (标签),
  Save/Cancel, mono micro labels, cold-grey fill, ⌘+Enter to save, pending “saving…”,
  confirm-gated **Archive** in edit mode.

## Layout & responsive

Desktop ≥1024: asymmetric two-column `grid-cols-[minmax(280px,38%)_1fr]` (index | editor).
≤1023 incl 375px: single column stack, fluid widths only, no fixed `vw`, no horizontal scroll.
Empty state copy: “还没有新的感想，先留下一句正在形成的判断。”

## Motion & a11y

No scroll-rAF (static desk). Entrance + editor swap = CSS transform/opacity, 300–700ms on
`--ease`. `globals.css` already collapses animation/transition under `prefers-reduced-motion`
to the visible end-state, so content stays usable. Global `focus-visible` already styled.
Tokens only — no purple, no gradient orbs, no glass cards, no three-card grid.

## Env & Notion field requirements

- `IDEAS_PASSWORD` (required), `IDEAS_SESSION_SECRET` (optional → falls back to password).
  Reuses `NOTION_TOKEN`, `NOTION_DATABASE_ID`.
- Notion DB fields: **内容** (title or rich_text, auto-detected), **时间** (date), **标签** (select).

## Acceptance

`npm run lint`, `npm run build`; manual: gate blocks content until correct password; list
shows after unlock; create works; edit works; refresh stays authed within the window;
`place/timeline/about` still work; 375px + desktop have no overlap / no horizontal scroll /
clear `focus-visible`.

## Out of scope

Home page, home scroll choreography, other modules' read paths, Notion schema migration.
