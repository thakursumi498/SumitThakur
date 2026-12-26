# Orthographic 3D Wireframe Globe & Availability System (Prompt 13)

This document details the lightweight SVG orthographic 3D wireframe globe, Dennis Snellenberg-inspired editorial `LocationBadge`, configurable 5-state availability system, and unified hero motion coordination.

---

## 1. Mathematical 3D Wireframe Projection (`src/lib/animations/globe.ts`)

Rather than spinning a flat 2D icon or loading Three.js / WebGL for a small emblem, the globe projects genuine spherical coordinates orthographically onto a normalized `100 × 100` SVG `viewBox` (`cx = 50`, `cy = 50`, `r = 45`):

- **3D Projection**:
  - Points on the unit sphere `(x = cos(lat) * sin(lon), y = sin(lat), z = cos(lat) * cos(lon))` are pitched around the X-axis (`GLOBE_VIEW_PITCH_DEG = 14°`) so latitude parallels and the equator curve organically in 3D, then tilted around the Z-axis (`axialTilt = 14°`, configurable `0°–30°`) inside a `<clipPath>` matching the crisp outer boundary circle.
  - **Depth Cues**: Front-hemisphere segments (`z >= 0`) render at full stroke opacity (`0.88–1.0`), while rear-hemisphere segments (`z < 0`) render at subtle `0.22` opacity for authentic spatial depth.
- **Static vs. Dynamic Paths**:
  - Latitude parallels (`±52°`, `±26°`, `0°` equator) are rotationally symmetric and computed **once** via `useMemo` (`buildLatitudePaths`).
  - Only the **6 longitude great-circle meridians** (`buildAllMeridianPaths`) update per frame by mutating existing SVG `<path d="...">` DOM attributes directly — **zero React re-renders per frame**.

---

## 2. Seamless Rotation & Global Motion Coordination (`useGlobeAnimation.ts`)

- **Single GSAP Ticker**: Subscribes to `addTrackedTickerCallback` — zero extra `requestAnimationFrame` loops.
- **Default Cadence**: Linear phase progression over `11 seconds` per full `360°` revolution (`rotationDirection: "clockwise"` or `"counter-clockwise"`). On simplified/mobile profiles, updates cleanly at half ticker cadence for extra battery headroom.
- **Unified Hero Pause & Offscreen Optimization**:
  - `HeroEntrance` coordinates one shared pause flag (`isDecorativeMotionPaused`) combining:
    1. User WCAG 2.1 SC 2.2.2 toggle (`button "Pause hero motion"` / `"Resume hero motion"`)
    2. Offscreen & hidden-tab guard (`useHeroVisibility`: `IntersectionObserver` + `document.visibilitychange`)
    3. Active route transitions (`usePageTransition().isTransitioning`)
    4. Live `prefers-reduced-motion: reduce` (renders a crisp static 3D projection immediately without reload)
  - Pausing preserves exact `phaseRef.current` so resuming continues seamlessly without jumping.
- **Restrained Desktop Hover Micro-Interaction**: Hovering `LocationBadge variant="hanger"` on fine-pointer desktops (`pointerType !== "touch"`) smoothly damps a ref-based speed multiplier from `1.0×` → `1.85×` alongside a subtle `1.045×` CSS scale on the `#999D9E` sphere. The badge stays strictly informational (`cursor-default`, never a misleading link or button).

---

## 3. Location Badge & Reusable Architecture

- **Single Configurable Globe (`AnimatedGlobe` + `GlobeWireframe`)**: Lives in `src/components/shared/` and is reused directly by `LocationBadge`, `LocationIndicator`, Homepage Hero, About, Contact, and Footer (zero duplicated globe implementations).
- **Desktop Flush Hanger (`LocationBadge variant="hanger"`)**: `#1C1D20` Charcoal rounded-right pill flush to the left viewport edge (`min-w-[12.25rem]–13.75rem`, `h-[5.25rem]–6rem`), white `"Located in"` / `"India"` visual lockup, `#999D9E` sphere (`58px–66px`) with crisp white `40px` `AnimatedGlobe`, and `<span className="sr-only">Located in Delhi NCR, India</span>` so screen readers receive the complete configured location once.
- **Mobile & Tablet (`LocationBadge variant="compact"`)**: Compact dark circular animated globe (`26px` inside `44px–48px` badge) paired with responsive labels (`India` at `375px–419px` marked `aria-hidden` alongside full `sr-only` location, full `Delhi NCR, India` at `>= 420px` and tablet).

---

## 4. Practical Configuration Examples

### Updating Professional Location (`src/config/site.ts`)

```ts
location: {
  city: "Delhi NCR",
  region: "National Capital Region",
  country: "India",
  display: "Delhi NCR, India", // Full professional location (a11y, About, Contact, Footer)
  shortDisplay: "India",       // Concise hero badge display ("Located in India")
  timezone: "Asia/Kolkata",
  status: "verified",
}
```

### Enabling Verified Availability (`src/config/site.ts`)

By default, `availabilityState` is `"unconfigured"` (`status: "draft"`), so `homepageHeroConfig.availability` resolves to `{ status: "hidden", visible: false }` and `HeroAvailability` renders `null` (zero unverified claims). Once confirmed by the owner:

```ts
contact: {
  availabilityState: {
    value: "available-work", // "available-work" | "selected-projects" | "open-collaboration" | "unavailable" | "unconfigured"
    status: "verified",
  },
  availability: {
    value: "Available for select engineering roles",
    status: "verified",
  },
}
```

Supported `StatusIndicator` states:

- `"available"` (`#36B37E`, gentle `3.2s` CSS ring pulse paused when offscreen/paused/reduced-motion)
- `"selective"` (`#455CE9`, gentle pulse)
- `"collaboration"` (`#455CE9`, gentle pulse)
- `"unavailable"` (`#999D9E`, never pulses)
- `"hidden"` (renders `null`)
