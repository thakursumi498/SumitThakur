# Media Parallax System (Prompt 18)

`ParallaxMedia` → `useMediaParallax` → `createMediaParallax` (one ScrollTrigger per media, `scrub: 0.9`, `invalidateOnRefresh`, global GSAP ticker + Lenis).

## Boundary maths (`computeParallaxBounds`, unit-tested)

Layer is `height: H + 2d` (CSS var `--parallax-d`), translating `y ∈ [-d, +d]` so edges are always covered.

```
d = min( configuredDistance,                       // desktop 64px / mobile 18px
         H × maximumOverscanRatio (0.12),
         (W / naturalAspect − H) / 2 )             // real image overscan
disabled when d < minimumSafeOverscanPx (6)
```

Images displayed at their exact natural ratio have zero overscan → parallax auto-disables (truthful, crop-free). Use `aspectRatio` wider than the asset (e.g. 21:9 for a 16:10 capture) to create overscan.

Recalculated by a `ResizeObserver` (+ batched `refreshScrollTrigger`); cleanup kills only that media's tween/trigger and clears `--parallax-d`. Disabled under reduced motion; simplified (touch) profile uses the mobile distance.
