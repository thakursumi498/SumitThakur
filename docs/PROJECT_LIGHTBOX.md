# Project Lightbox (Prompt 18)

`ProjectLightboxProvider` (mounted once per case study) + native `<dialog>.showModal()`.

| Concern          | Implementation                                                                                                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Semantics        | `aria-label="Project image viewer"`, `aria-describedby` caption; focus moves to the Close button; native focus trap; background is inert (top layer).                                      |
| Keyboard         | Escape (`cancel` event, animated close), ArrowLeft/Right, Home/End; visible Close button — the backdrop is not the only exit.                                                              |
| Images           | `object-contain`, `sizes="100vw"`, quality 90 — no cropping.                                                                                                                               |
| Scroll lock      | acquires **only** token `project-lightbox` via `lockScroll`, releases only that token; never restarts Lenis if another overlay holds a lock.                                               |
| Cursor           | `hideCursor()` while open, `showCursor()` on close. Expand-capable images carry `data-cursor="media" data-cursor-label="Expand"` (existing `media` cursor mode) — no second cursor system. |
| Focus            | returns to the originating trigger (rAF after close).                                                                                                                                      |
| Routing          | closes immediately on pathname change; unmount cleanup releases lock + cursor.                                                                                                             |
| Rapid open/close | `closingRef`/`stateRef` guards.                                                                                                                                                            |
| Motion           | backdrop fade + stage scale 0.96→1 (0.42s) / 0.97 (0.32s); instant under reduced motion; fully functional if GSAP fails.                                                                   |
