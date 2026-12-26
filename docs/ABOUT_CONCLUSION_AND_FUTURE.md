# Future Direction, Signature Statement, About Conclusion & Chapter Navigation

Consolidates the Prompt 25 specifications for `FutureDirectionSection`, `SignatureStatement`, `AboutConclusion`, `AboutConclusionCurve`, `AboutContactButton`, `AboutRelatedNavigation`, and `AboutPageCoordinator`.

---

## 1. Future Direction & Signature Statement

- **Future Direction (`#future`)**: Quiet Off-White (`#F1F1F1`) surface transitioning smoothly from `#FFFFFF` sections, featuring asymmetric oversized display heading (`Looking ahead`), supporting paragraphs, optional 3-column numbered `PersonalAmbitions` list, and optional single approved photograph. Strictly omitted (`null`) when unpublished.
- **Signature Statement (`#signature-statement`)**: High-impact closing editorial phrase on `#FFFFFF` reusing Prompt 21's `PersonalSignature` (`stroke-svg` draw when approved; clean `DM Sans` `PersonalWordmark` fallback otherwise — never a forged handwritten legal signature). Strictly omitted (`null`) when unpublished.

---

## 2. Cinematic Dark About Conclusion (`#connect`)

- **Surface & Curved Transition**: Full-bleed Charcoal (`#1C1D20`) section introduced by `AboutConclusionCurve` — a downward-convex SVG cap matching the immediately preceding surface (`#FFFFFF` or `#F1F1F1`) with `1px` overlap anti-seam protection, `aria-hidden="true"`, gentle desktop scroll-linked curve flattening (`depth: 92 -> 18` via GSAP ScrollTrigger), and static curve under reduced motion. Flows seamlessly into the dark `#1C1D20` global footer scaffold.
- **Composition**: Editorial eyebrow (`What’s next?`), oversized `TextReveal` closing headline (`Let’s build something meaningful.`), neutral factual supporting line, desktop/tablet right-hand `↙` directional cue (`ArrowDownLeft`), and full-width dark hairline rule straddled on the right by `AboutContactButton`.
- **Magnetic CTA & Isolated Parallax**: Reuses `CircularMagneticButton` (`variant="blue"`, `size="lg"`, `href="/contact"`, `"Get in touch"`) inside an isolated `AboutContactButton` wrapper (`42px` desktop scroll parallax; disabled on mobile and reduced motion) so scroll `y` never conflicts with magnetic `x/y` or dome fill transforms.
- **Centralized Availability Integration**: Reads strictly from `personalProfile.availability` via `resolveAvailabilityForConclusion()`. Remains `"hidden"` (omitted completely) while unconfigured — never invents availability claims or response times.
- **Verified Related Navigation (`AboutRelatedNavigation`)**: Minimal 4-column hairline grid linking exclusively to verified canonical routes (`/work`, `/experience`, `/resume`, `/contact`) via `TransitionLink` with `ArrowUpRight` and subtle `6px` hover shift.

---

## 3. Page-Wide Chapter Navigation, Reading Progress & Contextual Contrast

Managed by `AboutPageCoordinator` (`src/components/about/AboutPageCoordinator.tsx`) while keeping `/about` itself a Server Component:

- **Dynamic Chapter Derivation**: `deriveAboutPageChapters()` builds anchor items strictly from rendered sections (`#about-profile`, `#about-biography`, `#philosophy`, `#values`, `#experience-preview`, `#education`, `#certifications`, `#recognition`, `#beyond-coding`, `#future`, `#connect`) and mounts the chapter bar only when `>= 3` sections render. Currently renders `01 Introduction · 02 Education · 03 Connect` on public `/about`.
- **Scrollspy & Anchor Offset**: Placed cleanly below `AboutHero` + `AboutPortraitSection` (never cluttering the hero), sticks at `top: 0` on desktop (`>= 64rem`) with right-side clearance for `FloatingMenuButton`, uses positive `headerOffsetPx: 92` + CSS `scroll-margin-top: 6rem`, updates active `aria-current="location"` via `useActiveChapter` (including bottom-of-page detection for `End`-key navigation), never rewrites URL fragments on passive scroll, and wraps cleanly at `320px` with an unclipped 4-sided `:focus-visible` outline.
- **Reading Progress**: Document-geometry-driven GPU `scaleX` Electric Blue track (`2px`) synced via a single GSAP ScrollTrigger (`scaleX(1)` static under reduced motion).
- **Contextual Floating Menu Contrast**: Subscribes to `subscribeScrollSnapshot` (zero React re-renders) to toggle `document.documentElement.dataset.navSurface = "dark" | "light"` across `[data-about-surface-band]` regions, boosting `.nav-floating-trigger` border contrast over `#1C1D20` bands cleanly.
