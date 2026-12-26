# Floating Project Preview System (Prompt 15)

This document details the engineering architecture of the single shared floating project preview (`ProjectPreviewProvider`, `src/lib/animations/projectPreview.ts`, `useProjectPreviewPosition`, `useProjectHover`, `useProjectImagePreload`, and `ProjectPreviewImage`).

---

## 1. Portal & Layer Separation Architecture

- **Single Shared Portal**: `ProjectPreviewProvider` mounts strictly **one** preview container into `document.body` via `ReactDOM.createPortal` (`data-selected-work-preview=""`, `aria-hidden="true"`, `pointer-events: none`, `z-index: var(--z-preview)` = `20`), guaranteeing `position: fixed` viewport coordinates are never skewed by transformed ancestors or Lenis smooth scrolling.
- **Zero Competing Transforms** (3 isolated wrappers):
  1. `.project-preview-portal` (`rootRef`): Exclusive GSAP `quickTo` X/Y viewport coordinates (`0.45s power3.out`, clamped with `24px` viewport margin & `88px` top header clearance).
  2. `.project-preview-center`: Pure static CSS `transform: translate(-50%, -50%)` centering — never written by GSAP.
  3. `.project-preview-window` (`windowRef`): Exclusive GSAP entrance/exit `scale` (`0.82 <-> 1`) and `opacity` (`0 <-> 1`).
  4. `.project-preview-reel` (`reelRef`): Exclusive vertical `yPercent` slide (`-activeIndex * 100`).

---

## 2. Fresh Entrance Snap & Rapid Hover Recovery

- **Zero Distant Fly-In / Zero Stale Image Flash**:
  - When transitioning from `hidden -> visible`, `useProjectPreviewPosition` snaps immediately to the hovered row's pointer coordinates using `quickX(x, x); quickX.tween.progress(1)` and `quickY(y, y); quickY.tween.progress(1)`. **Crucial GSAP invariant**: never call `gsap.killTweensOf(rootElement)` inside `snapTo`, which would permanently kill `quickX`/`quickY`'s internal tweens.
  - Simultaneously, `animatePreviewReelIndex(..., { immediate: true })` snaps the vertical reel to `-activeIndex * 100` before scaling the window in so the wrong project never flashes.
- **Smooth Vertical Image Switching & Interruption**:
  - Moving across rows while already visible slides the vertical reel (`0.52s power3.inOut`, `overwrite: "auto"`): hovering a lower row slides the next project upward from below; hovering a higher row slides the previous project downward from above.
  - Rapid zig-zag hovering (`StaffSphere -> Property25 -> Relay -> AI Voice Calling Agent -> StaffSphere`) cancels obsolete tweens cleanly via `overwrite: "auto"` and always settles onto the latest hovered row.

---

## 3. Image Loading & Resilient Fallback Strategy

- **Lazy Preloading (`useProjectImagePreload`)**: Uses an `IntersectionObserver` (`rootMargin: "320px 0px"`) on `#selected-work` to warm preview-sized real images (`img.decode()`) only as the visitor approaches Selected Work — preserving Hero LCP and never preloading case study galleries.
- **Missing & Broken Image Recovery (`ProjectPreviewImage`)**: When `media` is `null` or triggers `onError`, renders an honest monochromatic editorial matte card keyed to `project.backgroundColor` using flexible `min-h-0` sizing so compact `4:3` cards and `320px` screens never clip text. Dev-only asset captions are omitted cleanly in production.

---

## 4. Shared Reuse on `/work` Archive (Prompt 16)

- **List View Integration**: `WorkPage` mounts `ProjectPreviewProvider` over `filteredProjects` with `disabled={disableMotion || !supportsListHoverPreview || isTransitioning}`, ensuring the preview reel dynamically reflects only the currently filtered projects (e.g. `01 / 02` and `02 / 02` under `AI & Automation`), never shows over Grid View cards, and closes synchronously before any category filter, view switch, resize (`window.resize`), or case study navigation.
- **Scroll-Preserved Cursor Zone**: Interactive lists on both `/` (`FeaturedProjectList`) and `/work` (`ProjectArchive`) carry `data-project-cursor-zone=""` so `CursorProvider`'s scroll-end cleanup preserves the active `"View"` cursor after scrolling down to hover lower rows like `Portmic` or `Relay`.
