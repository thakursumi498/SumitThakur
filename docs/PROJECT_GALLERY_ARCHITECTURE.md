# Project Gallery Architecture (Prompt 18)

`ProjectGallery` is **visitor-controlled** (never auto-rotates).

- **One structure**: a native horizontal `scroll-snap` track serves mouse, keyboard, trackpad and touch. No carousel dependency.
- **Transition**: Previous/Next, thumbnails and arrow keys tween `scrollLeft` with GSAP (`0.62s`, `power3.inOut`, `animateGalleryTrack`). Snapping is suspended only while the tween runs (`data-gallery-animating`).
- **Rapid interaction**: every `goTo` kills the previous tween (WeakMap per track) and restarts from the _current_ `scrollLeft`; the target index is committed synchronously in a ref, so there is no queue, stale animation or half-way state.
- **Active index**: derived from scroll position (rAF-throttled) for native swipes; ignored while a programmatic tween runs; re-aligned on resize (`ResizeObserver`).
- **Loading**: slides within `adjacentEagerRange` (±1) are `loading="eager"`, the rest lazy; thumbnails use a 96px `sizes`.
- **A11y**: `role="region"` + `aria-roledescription="carousel"`, each slide `role="group"` "n of N", off-screen slides `inert`, counter `aria-live="polite"`, labelled disabled-aware controls (`aria-controls`), thumbnails `aria-current`.
- **Reduced motion**: `scrollLeft` set instantly.
- Counter is computed (`01 / 06`), never hardcoded. Optional fullscreen Expand (`enableLightbox`, default true).
