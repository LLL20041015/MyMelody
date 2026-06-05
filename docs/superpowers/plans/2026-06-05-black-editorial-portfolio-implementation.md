# Black Editorial Portfolio Homepage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the homepage as a premium black editorial portfolio that matches the approved video-inspired design.

**Architecture:** Keep `src/app/page.tsx` as the Server Component composer and rewrite the three existing homepage Client Components around a shared content model. Use code-generated SVG/CSS artwork, Tailwind utilities, and existing scroll helpers; do not add runtime dependencies.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, global CSS, existing scroll hooks.

---

## File Structure

- Modify `src/components/home/storeContent.ts`: add editorial copy and visual metadata while keeping existing module keys stable.
- Modify `src/components/home/PersonalIntroSection.tsx`: replace beige intro with the black opening hero and interface artwork.
- Modify `src/components/home/ProfileModuleSwitcher.tsx`: replace hover strip switcher with four editorial case-study sections.
- Modify `src/components/home/PersonalOutroSection.tsx`: replace gentle outro with black portfolio closing frame.
- Modify `src/app/globals.css`: replace beige homepage-specific styles with black editorial variables, reveal animations, typography, and responsive rules.
- Read only `src/app/page.tsx`: verify composition remains correct.

## Baseline And TDD Constraint

This project has no test runner configured. Use these commands as the automated safety net:

- `npm run lint`
- `npm run build`
- `rg -n "PERSONAL INDEX OF LULEI LIU|ALWAYS IN PROGRESS|editorial-module-section" src/components/home src/app/globals.css`

The `rg` command must fail before implementation because the current homepage does not contain the new editorial markers. It must pass after implementation.

### Task 1: Editorial Content Model

**Files:**
- Modify: `src/components/home/storeContent.ts`

- [ ] **Step 1: Verify missing editorial markers**

Run:

```bash
rg -n "PERSONAL INDEX OF LULEI LIU|ALWAYS IN PROGRESS|editorial-module-section" src/components/home src/app/globals.css
```

Expected: exit code 1, no matches.

- [ ] **Step 2: Extend module metadata**

Add fields to `ModuleMeta`:

```ts
editorialTitle: string;
statement: string;
visualLabel: string;
metric: string;
```

Populate all four modules with concise case-study copy and preserve `key`, `label`, `en`, `hint`, `index`, `color`, `softColor`, and `textColor`.

- [ ] **Step 3: Run TypeScript/build check**

Run:

```bash
npm run build
```

Expected: build passes or fails only where components still need the new fields.

### Task 2: Opening Hero

**Files:**
- Modify: `src/components/home/PersonalIntroSection.tsx`

- [ ] **Step 1: Replace the intro with a black editorial hero**

Implement:

- A full-screen black hero with sparse nav.
- Headline text `PERSONAL INDEX OF LULEI LIU`.
- Code-generated interface artwork using SVG and layered divs.
- Existing `useScrollProgress` and `usePrefersReducedMotion` for reveal motion.
- Anchor links to `#profile` and `#end`.

- [ ] **Step 2: Verify marker appears**

Run:

```bash
rg -n "PERSONAL INDEX OF LULEI LIU" src/components/home/PersonalIntroSection.tsx
```

Expected: one or more matches.

### Task 3: Module Case-Study Stack

**Files:**
- Modify: `src/components/home/ProfileModuleSwitcher.tsx`

- [ ] **Step 1: Replace strip switcher with editorial sections**

Implement:

- Four full-height sections rendered from `MODULES`.
- `editorial-module-section` marker class.
- Alternating desktop layout.
- Module visual plate with SVG lines, accent color, and metadata.
- `Link` to `/archive/${module.key}` for every module.

- [ ] **Step 2: Verify markers and archive links**

Run:

```bash
rg -n "editorial-module-section|/archive/\\$\\{module.key\\}" src/components/home/ProfileModuleSwitcher.tsx
```

Expected: both markers are found.

### Task 4: Closing Frame

**Files:**
- Modify: `src/components/home/PersonalOutroSection.tsx`

- [ ] **Step 1: Replace outro**

Implement:

- Full-screen black closing frame.
- Title `ALWAYS IN PROGRESS`.
- Chinese intro copy.
- Email link and back-to-top link.
- Reduced-motion safe reveal.

- [ ] **Step 2: Verify marker appears**

Run:

```bash
rg -n "ALWAYS IN PROGRESS" src/components/home/PersonalOutroSection.tsx
```

Expected: one match.

### Task 5: Global Editorial Styling

**Files:**
- Modify: `src/app/globals.css`

- [ ] **Step 1: Update global homepage styles**

Implement:

- Dark/off-white CSS variables.
- Editorial reveal keyframes.
- Artwork grid and route animations.
- Focus-visible states.
- Reduced-motion overrides.
- Mobile rules that stack visuals and text cleanly.

- [ ] **Step 2: Scan for one-note beige palette leftovers**

Run:

```bash
rg -n "#f4f0e7|#ded6c7|beige|cream|sand" src/app/globals.css src/components/home
```

Expected: no beige homepage palette references remain in the redesigned homepage files.

### Task 6: Verification

**Files:**
- Check: `src/app/page.tsx`
- Check: redesigned homepage files

- [ ] **Step 1: Run lint**

Run:

```bash
npm run lint
```

Expected: exit code 0.

- [ ] **Step 2: Run production build**

Run:

```bash
npm run build
```

Expected: exit code 0.

- [ ] **Step 3: Start dev server**

Run:

```bash
npm run dev
```

Expected: local Next server starts and prints a localhost URL.

- [ ] **Step 4: Inspect desktop and mobile**

Use the browser to check:

- Desktop first viewport is black, editorial, nonblank, and video-like.
- Mobile layout stacks without overlap.
- Four archive links are visible and navigable.
- No obvious text clipping or visual empty states.

- [ ] **Step 5: Commit implementation**

Run:

```bash
git add src/components/home/storeContent.ts src/components/home/PersonalIntroSection.tsx src/components/home/ProfileModuleSwitcher.tsx src/components/home/PersonalOutroSection.tsx src/app/globals.css docs/superpowers/plans/2026-06-05-black-editorial-portfolio-implementation.md
git commit -m "Redesign homepage as black editorial portfolio"
```
