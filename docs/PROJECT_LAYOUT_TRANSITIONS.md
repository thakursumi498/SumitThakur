# Project Layout & Filter Transitions — GSAP Flip Architecture (Prompt 16)

This document explains how `/work` animates category filtering and List <-> Grid view switching smoothly in React 19 Strict Mode using GSAP 3.15 `Flip`.

---

## 1. Single Unified DOM Tree + Stable `data-flip-id`

Instead of unmounting separate List and Grid component trees, `ProjectArchive` renders **one** `<ul data-work-archive-list data-view-mode={effectiveViewMode}>` where each project is a single `<li key={project.id} data-flip-id={project.id}>` containing strictly one `<TransitionLink>`:

- Eliminates duplicate focusable links in the accessibility tree.
- Preserves continuous element identity across BOTH category filtering and List <-> Grid transitions.

---

## 2. React-Safe Capture → Commit → Animate Sequence

Implemented in `useProjectLayoutTransition` (`src/hooks/useProjectLayoutTransition.ts`), `projectFiltering.ts`, and `projectLayout.ts`:

1. **Before State Mutation (`prepareTransition(kind)`)**:
   - Dismisses any active floating project preview & `"View"` cursor (`clearActiveProject()`).
   - Kills any currently running Flip timeline and strips residual inline Flip styles (`clearWorkItemInlineStyles`) so rapid clicks never stack skewed inline transforms.
   - Captures `Flip.getState("[data-flip-id]", { simple: true })`.
2. **React State Commit**: Updates `activeCategory` or `viewMode` cleanly.
3. **Post-Commit `useLayoutEffect`**:
   - **Category Filter (`animateFilteredProjects`)**: `Flip.from(state, { duration: 0.54, ease: "power3.inOut", stagger: 0.032, simple: true, prune: true })` glides surviving projects to new coordinates while `onEnter` brings newly matching items smoothly upward (`y: 22 -> 0`, `opacity: 0 -> 1`).
   - **List ↔ Grid Switch (`animateProjectViewSwitch`)**: `Flip.from(state, { duration: 0.66, ease: "power3.inOut", stagger: 0.03, simple: true })` repositions shared items via pure `x/y` transforms (preventing text aspect-ratio warping!) while `4:3` grid media frames reveal (`0.58s power3.out`) or list rows settle cleanly.
   - **Scroll & Lenis Stabilization**: On completion, clears inline styles, calls `lenis.resize()`, safely clamps `scrollY` ONLY if the archive shortened below the current viewport (never forcibly jumping to top), and invokes RAF-coalesced `refreshScrollTrigger()`.

---

## 3. Rapid Interaction Recovery & Reduced Motion

- **Rapid Spam Recovery**: Tested live (`AI & Automation → Web Development → List → Digital Products → Grid → All → List`): killing active timelines before every capture guarantees the latest selection always wins with zero stuck opacity, zero disabled controls, and zero misaligned nodes.
- **Reduced Motion**: Under `prefers-reduced-motion: reduce`, Flip is bypassed completely; filtering and List ↔ Grid switches update instantaneously while preserving Lenis/ScrollTrigger refresh and scroll clamping.
