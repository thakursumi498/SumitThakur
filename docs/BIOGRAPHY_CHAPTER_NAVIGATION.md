# Biography Chapter Navigation (`docs/BIOGRAPHY_CHAPTER_NAVIGATION.md`)

> Prompt 22 of 50 — Sticky Desktop Sidebar, Active Chapter Detection, GPU Progress Track & Mobile Index

---

## 1. Activation Threshold & Graceful Omission

Controlled by `biographyConfig.navigation` in [`src/config/biography.ts`](../src/config/biography.ts):

- `enabled: true`
- `minimumChapters: 3`
- `sticky: true`
- `showProgress: true`
- `showNumbers: true`

When published chapters `< 3` (e.g., `1–2` short biography chapters), `getPublishedBiography()` sets `showNavigation: false` and `BiographySection` automatically switches to `.bio-grid--single`, omitting both the desktop sticky rail and mobile chapter index so short biographies remain clean and unencumbered.

---

## 2. Desktop Sticky Sidebar (`>= 1024px`)

Implemented across:

- [`BiographyChapterNavigation.tsx`](../src/components/about/biography/BiographyChapterNavigation.tsx)
- [`BiographyChapterLink.tsx`](../src/components/about/biography/BiographyChapterLink.tsx)
- [`BiographyReadingProgress.tsx`](../src/components/about/biography/BiographyReadingProgress.tsx)

### Structure & Semantics

- Single `<nav aria-label="Biography chapters">` landmark pinned via native CSS `position: sticky; top: clamp(5.5rem, 11vh, 7.5rem)` inside the `.bio-grid` container—never overlapping the header or following sections.
- Ordered `<ol>` of native `<a href="#<slug>">` chapter links showing tabular chapter index (`01`, `02`, …) and concise `navigationLabel`.
- Active chapter link carries `aria-current="location"`, dark Charcoal ink (`#1C1D20`), Electric Blue (`#455CE9`) chapter number, and a subtle Electric Blue indicator dot.
- **Zero Focus Hijacking**: Updating the active chapter during scroll never moves keyboard focus or triggers noisy `aria-live` screen-reader announcements.

---

## 3. Active Chapter Detection (`useActiveChapter.ts`)

[`src/hooks/useActiveChapter.ts`](../src/hooks/useActiveChapter.ts) creates one scoped GSAP `ScrollTrigger` per published chapter inside a `gsap.context()` bound to the biography stream:

- Trigger band: `start: "top 42%"`, `end: "bottom 42%"`.
- Handles both downward (`onEnter`) and reverse upward (`onEnterBack`) scrolling cleanly.
- Syncs immediately on initial mount if the page opens directly to a URL fragment (e.g., `/about#intelligent-digital-products`) and responds to `hashchange` (Browser Back / Forward history traversal).
- Refreshes automatically when fonts finish loading (`document.fonts.ready`) and tears down strictly its own chapter triggers on unmount—never calling `ScrollTrigger.killAll()`.

---

## 4. Anchor Navigation (`useBiographyNavigation.ts`)

[`src/hooks/useBiographyNavigation.ts`](../src/hooks/useBiographyNavigation.ts) enhances native `<a href="#<slug>">` clicks while preserving full no-JS anchor compatibility:

- Calls existing global `scrollToAnchor(hash, { updateHash: true, headerOffset: -96, immediate: isReducedMotion, focusTarget: isKeyboard })` through the single global Lenis instance.
- Updates the URL hash cleanly without invoking the full-page curved SVG route transition curtain.
- Supports Browser Back / Forward between visited chapter hashes and preserves native modifier-key clicks (`Cmd`/`Ctrl`/`Shift`/middle-click).
- When activated by keyboard (`Enter`), moves focus programmatically to the target chapter heading (`tabIndex={-1}`) for seamless keyboard flow; mouse clicks do not draw spurious focus rings.

---

## 5. GPU Reading Progress Track (`useBiographyProgress.ts` + `BiographyReadingProgress.tsx`)

- Subtle `1.5px` vertical track (`#D8D8D8` base, `#455CE9` Electric Blue fill) anchored beside the desktop chapter list.
- Driven by a single `ScrollTrigger` spanning the biography stream container (`start: "top 24%"`, `end: "bottom 78%"`, `scrub: true`).
- Updates **exclusively** via direct DOM `gsap.set(fillEl, { scaleY: progress })` (`transform-origin: top`)—**zero React state updates per scroll frame** and zero layout reflows.
- Subscribes to `useAnimationContext()` inside `BiographyReadingProgress.tsx`: hides cleanly under both playground reduced-motion mode and live OS `prefers-reduced-motion: reduce` changes without requiring a page reload.

---

## 6. Mobile & Tablet Chapter Navigation (`< 1024px`)

- Sticky desktop rail collapses cleanly below `1024px` so mobile/tablet reading retains full viewport width with zero occlusion.
- Replaced by a compact, native semantic `<details class="bio-mobile-index">` disclosure (`CHAPTERS (N)`) rendered above Chapter `01`.
- Native chevron indicator (`.bio-mobile-index-chevron`) rotates smoothly `180deg` (`↓` → `↑`) when expanded (instant under `prefers-reduced-motion: reduce`).
- Selecting any chapter jumps cleanly via `useBiographyNavigation` and collapses the `<details>` disclosure automatically.
- Works 100% natively without JavaScript.
