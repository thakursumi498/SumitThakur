# Interactive Technology Ecosystem & Orbital Visualization (Prompt 27)

## Overview & Visual Direction

`TechnologyEcosystemSection` (`src/components/skills/ecosystem/TechnologyEcosystemSection.tsx`) is a dark Charcoal (`#1C1D20`) editorial engineering visualization integrated into `/skills` between the Technology Explorer and Engineering Capabilities sections (bridged from light `#FFFFFF` via the reused `AboutConclusionCurve`).

- **Rendering choice (Zero WebGL / Zero Canvas / Zero Three.js)**: Interactive HTML `<button>` nodes + unified single `<svg>` connection layer + CSS transitions + one callback on the single global GSAP ticker (`addTrackedTickerCallback`). This guarantees Retina sharpness, native keyboard focus, screen-reader clarity, zero per-frame React re-renders, and zero heavy graph libraries.
- **Palette**: Charcoal `#1C1D20` canvas, `#17181B` stage surface, Pure White `#FFFFFF` & `#E8EAEF` crisp high-contrast dark-surface monochrome icons (`data-surface="dark"`), Electric Blue `#455CE9` selected accents & active connections, subtle `rgba(255,255,255,0.1)` orbital rings and `rgba(255,255,255,0.14)` inactive paths. Zero neon glow, zero glassmorphism, zero particle noise.

---

## Visualization Modes

All three modes consume the exact same canonical `PublishedTechnologyGraphData`:

1. **Orbit Mode** (default desktop `>= 768px`): Technologies orbit around the interactive central `EcosystemCenterNode` (`"Sumit Thakur"` / `"ST"` — resets focus on click) on deterministic concentric rings (`Featured core`, `Supporting stack`, `Ecosystem & tools`).
2. **Connections Mode**: Deterministic radial category clusters (`computeClusterLayout`) preserving canonical `SKILL_CATEGORIES` ordering with category anchor badges (`Languages`, `Frontend`, `Backend`, etc.) and verified Bézier connections. Switching `Orbit <-> Connections` smoothly interpolates every node and SVG path over `0.75s power3.inOut` while cancelling any prior in-flight transition.
3. **List Mode** (default mobile `< 768px` & accessible alternative): `TechnologyRelationshipList` groups technologies by canonical category with full descriptions, direct verified relationship explanations, clickable peer-selection buttons, and project `TransitionLink`s — 100% usable without spatial motion.

---

## Deterministic Layout, Adaptive Rings & Collision Prevention

All geometry runs in pure testable modules under `src/lib/visualization/`:

- **Adaptive Ring Count (`orbitLayout.ts`)**: `computeResponsiveRingRadii()` accounts for the true vertical node footprint (`disc + label pill + focus ring`) plus center-disc clearance:
  - Roomy desktop stages (`height >= 640px`): **3 rings** (`65s` CW, `90s` CCW, `115s` CW).
  - Compact/tablet stages (`768×1024`, `1024×768`): **2 rings**.
  - Narrow mobile stages (`390×844`): **1 spacious perimeter ring** (`<= 8` nodes).
  - Guarantees **0 overlapping discs or labels** across all viewports and at every orbital rotation angle.
- **Upright Icons (`computeOrbitNodePosition`)**: Computes direct `(x, y)` coordinates (`cx + rx * cos(θ), cy + ry * sin(θ)`) and applies GPU `translate3d(x, y, 0)` directly to cached node wrapper DOM refs — keeping icons and labels natively upright with zero counter-rotation jitter.
- **Cluster Layout (`clusterLayout.ts`) & Collision Solver (`collisionDetection.ts`)**: Places category anchors radially around center, lays nodes around each anchor, and runs iterative deterministic pairwise separation (`resolvePairwiseCollisions`) + boundary clamping (`clampPointToBounds`).
- **Connection Paths & One-Shot Beams (`connectionGeometry.ts`)**: `computeConnectionPath()` clips paths cleanly outside source/target node boundaries (never through icon centers) using deterministic midpoint-perpendicular quadratic Bézier curvature. Up to **2** one-shot Electric Blue `#455CE9` `AnimatedTechnologyBeam` highlights sweep along selected verified edges via `stroke-dashoffset` (works at every angle; disabled under reduced motion).

---

## Multi-Reason Pause Architecture & Interaction Priority

`resolveActivePauseReasons()` (`src/lib/technologies/graphSelectors.ts`) tracks explicit pause reasons rather than a single boolean, preserving orbital phase across pause/resume:

1. `route-transition` (`usePageTransition().isTransitioning`)
2. `navigation-open` (`useNavigationContext().isOpen`)
3. `modal-open` (external `TechnologyDetailsDrawer` open)
4. `reduced-motion` (`prefers-reduced-motion: reduce` — cannot be overridden by resume)
5. `user` (`EcosystemMotionControl` Pause/Resume button — preserved across `Reset view`)
6. `non-orbit-mode` / `mode-switch`
7. `document-hidden` (`visibilitychange`) / `offscreen` (`IntersectionObserver`)
8. `focus` (keyboard focus on any node)
9. `selection` (active technology, project, or capability focus)
10. `hover` (fine-pointer stage/node hover so moving nodes settle instantly as stationary click targets)

---

## Exploration Controls, Deep Links & Decisions

- **Controls (`EcosystemToolbar`)**: View mode switcher (`Orbit` | `Connections` | `List`), compact `"Find a technology..."` node jumper, WCAG 2.2.2 `"Pause motion"` / `"Resume motion"` button, `"Reset view"`, category focus pills, and conditional `"Explore by project"` & `"Capability"` selectors.
- **Information Panel (`EcosystemInformationPanel`)**: Shows derived counts in default state; selected technology metadata, explicit `"Verified in portfolio work"` vs `"General technical relationship"` explanations, clickable peer navigation (auto-revealing out-of-category peers), related project links, and optional `"View technology details"` opening the reused `TechnologyDetailsDrawer`.
- **Deep Linking**: Supports `/skills#ecosystem` and `/skills?technology=<slug>#ecosystem` (validated strictly against published nodes).
- **Drag & Zoom Decision**: Free node dragging (`drag.enabled: false`) and canvas zoom/pan (`zoom.enabled: false`) are intentionally disabled to protect Lenis/native touch scrolling, keyboard accessibility, and clean deterministic readability.
- **Homepage Preview Decision**: `homepagePreview.enabled: false` — the complete animated ecosystem stays on `/skills#ecosystem` to preserve homepage rhythm and LCP.
