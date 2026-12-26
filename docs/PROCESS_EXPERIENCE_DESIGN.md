# Service Delivery Methodology & Process Timeline Architecture (Prompt 29)

## 1. Placement & Layout Decision

Integrated inside `/services` (`src/components/services/ServicesPage.tsx`) under stable anchor `/services#process` — no separate `/process` route.

- **Layout Mode Decision (Section 54)**: `processConfig.layout.mode = "sticky-navigation"` (`stickyVisualEnabled: false`). Native CSS `position: sticky` keeps the left 35% navigation/counter/progress rail visible on desktop (`>= 1024px` and viewport height `>= 660px`, avoiding bottom clipping on short screens) while inline stage chapters and conceptual visuals flow naturally on the right 65% without ScrollTrigger pinning or scroll hijacking.
- **Sticky Ancestor Compatibility**: `.srv-page` and `.proc-experience-section` strictly use `overflow-x: clip` (never `overflow-x: hidden`), preserving native CSS sticky behavior with Lenis smooth scrolling.

## 2. Canonical Server-Only Process Registry (`src/data/process.ts`)

- **Types**: `src/types/process.ts` (including exhaustive 10-variant `ProcessVisual` union: `discovery-map`, `requirements-document`, `wireframe-composition`, `architecture-diagram`, `engineering-workflow`, `testing-workflow`, `delivery-workflow`, `approved-image`, `approved-video`, `typography`).
- **Config & Motion Tokens**: `src/config/process.ts` (`processConfig`, `processMotionConfig`, activation horizon `0.42`).
- **Validation (`src/lib/process/validation.ts`)**: Enforces unique IDs/slugs, non-negative `displayOrder`, valid diagram node/connection references (no self-links or dangling nodes), safe local media paths (`isSafeProcessMediaSrc`), and prohibited commercial guarantee checks (no `"guaranteed zero bugs"`, `"100% Lighthouse"`, `"unlimited meetings"`, or `"indefinite maintenance"`).
- **12+ Pure Selectors (`src/lib/process/selectors.ts`)**: `getAllProcessStages`, `getPublishedProcessStages`, `getProcessStageById`, `getProcessStageBySlug`, `getProcessStagesForService`, `getStageActivities`, `getStageDeliverables`, `getStageCapabilities`, `getStageTechnologies`, `getStageProjects`, `getNextProcessStage`, `getPreviousProcessStage`, plus `resolveStageVisual`, `resolveActiveProcessStageIndex`, `applyServiceProcessContext`, `clampProcessProgress`, and `buildProcessPageData`.
- **Current Publication State**: All 6 candidate stages (`discover`, `define`, `design`, `develop`, `refine`, `deliver`), 3 candidate engineering principles, and 4 candidate collaboration principles remain strictly `publicationStatus: "pending-approval"` in server-only `src/data/process.ts`. Public `/services` cleanly omits `ProcessSection` until owner-approved content is published.

## 3. Interactive Timeline, Visuals & Dynamic Layout Refresh

- **Single Scoped `ScrollTrigger`**: Drives the Electric Blue `#455CE9` GPU `scaleY` progress track (`scrub: 0.7`, clamped `[0, 1]`) and updates the integer `activeIndex` only when a stage threshold crosses (`0` per-frame React re-renders).
- **Directional Tabular Counter (`ProcessStageCounter`)**: Displays data-driven `01 / 06` with clipped GSAP upward/downward numeric slide (`0.4s power3.out`, latest-state-wins `gsap.killTweensOf`, instant update under reduced motion).
- **Semantic Navigation**: `<nav aria-label="Explore the process">` with native `#process-<slug>` anchor links and `aria-current="location"` (never an ARIA `tablist`), plus a compact native `<details>` directory on mobile (`< 1024px`).
- **7 Conceptual Visuals (`src/components/services/process/visuals/ProcessVisuals.tsx`)**: Every conceptual visual carries an explicit `"Illustrative ..."` badge and accessible summary (`DiscoveryWorkflowVisual`, `PlanningWorkflowVisual`, `DesignWorkflowVisual`, `DevelopmentWorkflowVisual` + `ProcessConnectionPath` finite stroke draw, `RefinementWorkflowVisual` with neutral evaluation areas and zero fake Lighthouse/coverage metrics, `DeliveryWorkflowVisual` with zero fake URLs/logs, and `ProcessIterationDiagram` clarifying non-linear feedback loops).
- **Dynamic Layout Refresh (Section 84)**: `ServicesAccordion` and `ServiceFAQSection` dispatch `portfolio:layout-settled` upon animation settle; `ProcessExperience` listens alongside `ResizeObserver`, `window.resize`, and `document.fonts.ready` to refresh `ScrollTrigger` without scroll jumps.
