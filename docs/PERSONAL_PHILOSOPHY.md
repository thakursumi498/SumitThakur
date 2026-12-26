# Personal Philosophy, Manifesto, Core Values & Working Principles

Consolidates the Prompt 25 design and engineering specifications for `PersonalPhilosophySection`, `PersonalManifesto`, `CoreValuesSection`, and `WorkingPrinciples`.

---

## 1. Visual & Typographic Direction

- **Personal Philosophy Band (`#philosophy`)**: Full-bleed Charcoal (`#1C1D20`) surface, Pure White (`#FFFFFF`) display ink, accessible neutral secondary copy (`#B5B7BA`, `> 7.5:1`), selective Electric Blue (`#455CE9`) accent, zero gradients, zero glassmorphism, zero particle or video clutter.
- **Headline Scale**: Responsive `DM Sans` optical sizing (`clamp(2.125rem, 9.2vw, 4.25rem)` mobile → `clamp(4rem, 7.6vw, 8.75rem)` desktop, tight tracking `-0.04em` to `-0.048em`, line height `1.00–1.04`).
- **Supporting Composition**: 70% / 30% asymmetric desktop layout with constrained `56ch` editorial reading measure and masked `TextReveal` entrance (`duration: 1.0s`, `stagger: 0.1s`, `power3.out`).
- **Optional Scroll-Driven Emphasis**: Reuses `createPersonalStatementEmphasis()` (`src/lib/animations/personalStatement.ts`) illuminating lines cleanly from `#A4A7AD` (`7.1:1`) to `#FFFFFF` (`16.9:1`) with zero pinning, zero `opacity: 0` concealment, and instant static white under `prefers-reduced-motion` or no-JS.
- **Manifesto (`PersonalManifesto`)**: Numbered (`01..N`) oversized semantic `<ol>` rows separated by crisp `1px` dark hairlines; stacks cleanly under `30rem` for zero overflow at `320px`.
- **Engineering, Creative & Problem-Solving Pillars**: Optional hairline editorial columns (no cards or generic corporate boxes) supporting verified theme tags, iterative steps, and validated canonical project links (`TransitionLink`).

---

## 2. Core Values & Accessible Disclosure (`#values`)

- **Surface & Grid**: Pure White (`#FFFFFF`) canvas, `36% / 64%` desktop asymmetric split with sticky left header (`top: 6.75rem`, clearing the sticky About Chapter Bar cleanly).
- **Adaptive Row Architecture**:
  - **Expandable rows** (when `description`, `practicalApplication`, or verified project/experience links exist): native `<button aria-expanded aria-controls>` inside semantic heading markup. Smooth GSAP height/opacity/displacement (`0.48s` open / `0.34s` close, `power3.inOut`) with `gsap.killTweensOf` rapid-click safety and batched `refreshScrollTrigger()`.
  - **Keyboard & Assistive Tech Safety**: Collapsed panels receive native `panel.inert = true` and `visibility: hidden`, removing inner links completely from Tab order and screen readers until expanded.
  - **No-JS Progressive Enhancement**: Uses `useSyncExternalStore` hydration detection (`isEnhanced`) so SSR / JS-disabled views display complete value explanations by default without hiding content.
  - **Static rows** (short statement only): rendered cleanly as non-interactive rows with zero fake accordion triggers or arrows.
  - **Fine-Pointer Hover**: Subtle `8px` horizontal title translation and accent index emphasis gated inside `@media (hover: hover) and (pointer: fine)` and disabled under reduced motion.

---

## 3. Working Principles (`WorkingPrinciples`)

- Inspired by `dennissnellenberg.com/about`'s 3-column numbered editorial cadence: 3 columns on desktop (`>= 64rem`), 2 columns on tablet (`>= 48rem`), 1 column on mobile, each headed by tabular index (`01`, `02`, `03`), category label, discrete per-column `1px` hairline rule, regular-weight title, concise description, and optional validated project references.

---

## 4. Authenticity & Current Publication Status

- Zero AI-written personal beliefs, manifesto statements, core values, or working principles are published on `/about`.
- `personalPhilosophyRecord` is `null`; `personalValuesRecords` and `workingPrincipleRecords` are `[]` in `src/data/personal.ts`.
- All components return `null` cleanly when empty and are verified live via non-authentic fixtures in the dev-only `/design-system?section=personal` playground.
