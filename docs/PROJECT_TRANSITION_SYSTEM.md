# Project route transitions

Project links in Selected Work, the Work archive and case-study endings use the existing route coordinator. Each eligible request supplies the destination's canonical title. All work uses `Work`. A single decorative SVG curtain reuses `CurvedOverlay` and the shared page-transition easing. Its shape is viewport-relative, and the destination title wraps inside the viewport.

| Phase    | Work performed                                                                                                                                                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Idle     | A native anchor receives activation. The coordinator checks that the destination is internal, that no project request is pending and that another interaction does not own the scroll lock.                                                 |
| Exiting  | Capture source position, clear the contextual cursor, acquire the `page-transition` scroll token and make the outgoing view inert. The curtain covers the view in 0.46 s.                                                                   |
| Covered  | Dispatch the Next.js route with `scroll: false`. Wait for the pathname and the scroll provider's destination-ready emission. Direct project destinations start at the top. The All work destination can restore its saved archive position. |
| Entering | Reveal the committed view over 0.49 s. Dispose of the curtain and release the transition token on completion. Keyboard activation moves focus to the destination `main` heading without scrolling.                                          |

Repeated requests are ignored while the active request owns the lock. History events dismiss the curtain and resume the normal Back/Forward scroll path. A 4.8 s deadline releases the request and lock if the destination never becomes ready. When the source page is still open, a stalled keyboard activation returns focus to the source link after interactivity is restored. A live reduced-motion preference change advances the request without the curtain. Baseline reduced motion dispatches the route directly. The navigation drawer, preloader and media viewer keep their own lock tokens and cleanup.

The destination-ready signal represents committed content and positioned scroll. Lazy media loads through the normal media component lifecycle. Shared-image transfer was omitted because the public registry has no approved matching preview and cover. The same curtain handles the current text-led and future image-backed routes with no cloned image, duplicate overlay or additional animation library.

[Page transition contract](./PAGE_TRANSITIONS.md) · [Scroll architecture](./SCROLL_ARCHITECTURE.md) · [Phase 4 evidence](./PHASE_04_COMPLETION_REPORT.md)
