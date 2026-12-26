# Credential Viewer Architecture (`docs/CREDENTIAL_VIEWER_ARCHITECTURE.md`)

> Prompt 24 of 50 — Accessible Fullscreen `<dialog>`, Shared-Element Opening, Zoom, Pan & Scroll Lock

---

## 1. Unified Modal & Scroll-Lock Reuse

[`CredentialViewer.tsx`](../src/components/credentials/CredentialViewer.tsx) reuses the exact native `<dialog>.showModal()` + token-based `lockScroll` (`"credential-viewer"`) + `animateLightboxIn`/`animateLightboxOut` + `CursorProvider` (`hideCursor`/`showCursor`) architecture established by `ProjectLightboxProvider`—introducing **zero** second modal library or body-scroll lock system.

---

## 2. React 19 Keyed Session & StrictMode Lifecycle Safety

- Mounting an isolated `<CredentialViewerSession key={request.requestId} />` only while open ensures zero hidden focusable DOM nodes exist when closed and keeps all initial state cascade-free (passing React 19 `react-hooks/set-state-in-effect`).
- **StrictMode & Live Reduced-Motion Guard**: `reduced` and `sourceRect` are stored in refs so live OS `prefers-reduced-motion` toggles never close or re-open the active modal. On cleanup, `cleanupClosingRef` + `if (dialogRef.current?.open) return;` inside `<dialog onClose>` prevents HTML `<dialog>`'s asynchronously queued `close` event from self-closing the viewer under React 19 StrictMode.

---

## 3. State Machine, Transitions, Zoom & Bounded Pan

- **States (`data-viewer-phase`)**: `"closed" | "opening" | "open" | "switching" | "closing"`.
- **Shared-Element Entrance**: Captures the triggering `.cert-preview-frame` `DOMRect` and computes a FLIP-delta `x/y/scale` entrance onto the stage (`0.52s`, `power3.out`), falling back gracefully to `animateLightboxIn` when source geometry is unavailable or under reduced motion.
- **Zoom Controls (Section 51)**: Keyboard-accessible buttons (`Zoom out`, `%` readout, `Zoom in`, `Reset zoom and position`) plus keyboard shortcuts (`+`/`=`, `-`, `0`) stepping across `[100%, 150%, 200%, 250%, 300%]` capped automatically to image resolution (`< 900px` → `150%`, `< 1400px` → `200%`, `>= 1400px` → `300%`). Under `prefers-reduced-motion: reduce`, `.cv-media-wrap` removes transition smoothing while preserving `transform` so zoom & pan remain 100% functional.
- **Bounded Pointer Panning (Section 52)**: Active strictly when `zoom > 1` (`data-pannable="true"`, `cursor: grab`/`grabbing`), clamped to `±((zoom - 1) * stageDim) / 2` so documents never drag off-screen; automatically resets to `100%` / `(0, 0)` on Previous/Next switches.
- **Navigation, Loading & Error States**: Non-wrapping Previous/Next (`disabled` at first/last, hidden for single items), `01 / 06` counter, `ArrowLeft`/`ArrowRight`/`Home`/`End`/`Escape`, accessible loading status (`role="status"`), graceful image error alert (`role="alert"` hiding zoom while keeping metadata & verification link), copyable public `Credential ID`, and mobile safe-area layout (`390×844` verified unclipped).
- **WAI-ARIA APG Compliance**: `aria-modal="true"`, `aria-labelledby="credential-viewer-title"`, native top-layer inert background & focus trap, visible Close button focused on open, instant dismissal on route change, and focus restoration to triggering element (or filter fallback) on close.
