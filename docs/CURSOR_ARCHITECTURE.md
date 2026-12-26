# Custom Cursor & Interaction Architecture (Prompts 09 & 15)

This document covers the single global contextual cursor architecture (`CursorProvider` + `CustomCursor`) and its Prompt 15 integration with the Selected Work floating preview.

---

## 1. Single Authoritative Cursor Provider

- **Provider**: `CursorProvider` (`src/components/interactions/CursorProvider.tsx`) mounted once inside `AppProviders` (`src/components/providers/AppProviders.tsx`). No secondary custom cursors exist anywhere in the codebase.
- **Native Pointer Preservation**: Never sets global `cursor: none`. Standard reading, form entry, text selection, and touch browsing retain native system pointers.
- **Circular `View` Variant (`CURSOR_MODES.project`)**:
  - Diameter: `84px` (`#455CE9` Electric Blue background, `#FFFFFF` `"View"` label, `z-index: var(--z-cursor)` = `60` — sitting cleanly above the `z-preview: 20` floating matte card).
  - Entrance/Exit: `scale: 0 <-> 1`, `opacity: 0 <-> 1` (`0.26s power3.out`, `overwrite: "auto"`).
  - **2-Layer Depth Damping Contrast**: The `"View"` cursor follows pointer coordinates crisply (`0.16s power3.out`), while the floating project preview beneath lags subtly (`0.45s power3.out`), producing natural weighted editorial parallax between the two layers.

---

## 2. Synchronized Ownership & Guaranteed Reset Invariants

- **Single Stack Owner for Selected Work**: `useProjectHover` directly pushes and pops `{ id: cursorEntryId, mode: "project", label: "View" }` onto `CursorProvider`'s LIFO stack (project links omit redundant `data-cursor="project"` attributes so there is never a double stack push).
- **Mandatory Reset Triggers (All Verified Live)**:
  1. Pointer leaves `#selected-work` list (`onPointerLeave` -> `clearActiveProject()`).
  2. Global navigation drawer opens (`useNavigation().isOpen === true` -> immediate dismissal of both preview and cursor).
  3. Route transition begins (`usePageTransition().phase !== "idle"` + `TransitionLink` `onNavigateStart`).
  4. Browser tab becomes hidden (`document.visibilitychange` in both `CursorProvider` and `useProjectHover`).
  5. Page scrolls away underneath a stationary pointer (`subscribeScrollSelector` bounding rect + `elementFromPoint` reconciliation).
  6. Touch input detected on hybrid device (`isTouchInput`) or `prefers-reduced-motion: reduce` activates.
  7. Component unmounts (`popCursorState(cursorEntryId)`).
