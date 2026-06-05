# Black Editorial Portfolio Homepage Design

## Goal

Turn the current personal homepage into a high-end black editorial portfolio inspired by the provided video reference. The site should feel like a polished case-study index: dark, restrained, typographic, kinetic, and premium. The existing archive routes remain available, but the homepage becomes the main expressive surface.

## Context

- The project uses Next.js 16 App Router, React 19, Tailwind CSS 4, and global CSS in `src/app/globals.css`.
- The homepage currently renders `PersonalIntroSection`, `ProfileModuleSwitcher`, and `PersonalOutroSection` from `src/app/page.tsx`.
- `storeContent.ts` already contains the key content objects: `HOME` and `MODULES`.
- The video reference shows a black project page with a large product visual, compressed uppercase typography, gray descriptive text, sparse navigation, and case-study pacing.

## Design Direction

Use a black editorial system across the entire homepage:

- Full black background with off-white text and muted gray body copy.
- Compressed, oversized uppercase headings inspired by design portfolio case-study pages.
- Thin rules, small mono labels, sparse metadata, and large negative space.
- Left or center visual compositions paired with large right-side text on desktop.
- Scroll-triggered reveal, clipping, opacity, and subtle parallax motion.
- No decorative blobs, soft gradients, or marketing-style cards.

## Page Structure

### 1. Opening Hero

The first viewport is a full-screen project opening:

- Top nav with `Lulei Liu`, `Personal Index`, location, and small anchor links.
- A large interface artwork on the left, built with CSS/SVG: map-like routes, archive windows, mobile frame, index dots, and interface panels.
- A large compressed headline on the right: `PERSONAL INDEX OF LULEI LIU`.
- Muted explanatory text adapted from `HOME.intro` and `HOME.chineseIntro`.
- Opening animation: visual block slides in slightly, headline lines reveal upward, metadata fades in.

### 2. Module Case Studies

Replace the current strip switcher with four full-height editorial sections:

- `Places`
- `Timeline`
- `Thoughts`
- `About`

Each section contains:

- Module index and category metadata.
- Oversized uppercase title.
- Short descriptive copy.
- A large visual plate using the module color as an accent only.
- A link to `/archive/[module]`.

Desktop layout alternates between visual-left/text-right and text-left/visual-right to create rhythm. The section visual uses clip-path reveal and slight transform as the user scrolls into view.

### 3. Closing Frame

Replace the current gentle outro with a portfolio closing frame:

- Large title: `ALWAYS IN PROGRESS`.
- Short Chinese line from the existing intro content.
- Email and back-to-top links.
- Minimal marquee or small metadata line at the bottom.

## Component Plan

- Keep `src/app/page.tsx` as a Server Component that composes homepage sections.
- Keep interactive scroll and viewport behavior inside client components.
- Rewrite `PersonalIntroSection` as the new opening hero.
- Rewrite `ProfileModuleSwitcher` as the module case-study stack.
- Rewrite `PersonalOutroSection` as the closing frame.
- Reuse `useScrollProgress` and `usePrefersReducedMotion` for scroll animation and accessibility.
- Extend `storeContent.ts` with display copy and visual metadata needed by the module sections.

## Data Flow

`storeContent.ts` remains the single editable content source:

- `HOME` provides name, location, intro, and Chinese intro.
- `MODULES` provides route keys, labels, English titles, hints, indexes, and accent colors.
- Additional module fields may be added for editorial headings, short kicker text, visual labels, and stat-like metadata.

Components receive content from these exports only. Archive routes continue using the existing module keys.

## Motion And Accessibility

- Use CSS transitions and transforms rather than adding a new animation library.
- Use scroll progress where a section needs continuous movement.
- Use viewport state for simpler reveal-on-enter effects.
- Respect `prefers-reduced-motion`: reveal content without large transforms or continuous movement.
- Keep links keyboard-accessible and visible on focus.
- Avoid text overlap by using fixed responsive layout constraints and mobile-specific stacking.

## Responsive Behavior

Desktop:

- Full-screen sections with two-column editorial layouts.
- Huge compressed headings and large interface visuals.
- Sparse metadata around the edges.

Mobile:

- Single-column black portfolio layout.
- Headline appears before the visual artwork.
- Module visuals stack above text.
- Font sizes use `clamp()` with fixed min/max values, not viewport-only scaling.
- Buttons and links have stable dimensions and no text overflow.

## Error Handling

This is a static homepage redesign, so failure modes are mostly rendering and navigation issues:

- If a module key is missing or unknown, archive route behavior remains unchanged.
- Links use `next/link` for internal archive navigation.
- Visual artwork is code-generated, so the homepage does not depend on remote assets.
- Reduced-motion users receive stable non-animated layouts.

## Verification

Run:

- `npm run lint`
- `npm run build`

Then start the dev server and inspect:

- Desktop homepage for first-viewport impact and no blank/overlapped regions.
- Mobile homepage for stacked layout, readable text, and usable links.
- Archive links from all four module sections.
- Reduced-motion CSS path by checking that content remains visible without animation.

## Acceptance Criteria

- The entire homepage reads as a premium black editorial portfolio, not a beige personal blog.
- The first viewport clearly resembles the video reference in mood: black background, large visual, compressed headline, muted descriptive copy.
- Existing `/archive/[module]` routes remain reachable.
- No new third-party animation or design libraries are introduced.
- Build and lint pass.
- Desktop and mobile layouts have no obvious text clipping, overlap, or empty visual states.
