# About Page Design Direction (Prompt 21)

This document records the editorial visual identity, layout choreography, colour usage, and refinement decisions for the `/about` page of **Sumit Thakur's** personal portfolio.

---

## 1. Creative Direction & Reference Synthesis

- **Primary Visual Language**: Inspired by `https://dennissnellenberg.com/about` (live-inspected at `1440×900` and `390×844`) — Pure White (`#FFFFFF`) editorial canvas, Charcoal (`#1C1D20`) regular/medium neo-grotesque typography, razor-thin horizontal divider (`rgba(28, 29, 32, 0.17)`), sculptural Electric Blue (`#455CE9`) circular rotating wireframe globe straddling the divider on the right, and restrained asymmetrical negative space.
- **Secondary Editorial Influences** (all live-inspected; visual inspiration only, zero code or content copied):
  - `https://rauno.me/` — radical typographic economy and deliberate whitespace around concise personal positioning.
  - `https://brittanychiang.com/` — disciplined developer narrative hierarchy and scannable identity cues.
  - `https://www.joshwcomeau.com/` & `/about-josh/` — memorable human wordmark subtlety (`Josh ^W Comeau`) informing our minimal typographic personal wordmark fallback.
  - `https://www.julian.com/` — publication-grade masthead cadence and understated hairline rules.
- **Anti-Patterns Strictly Excluded**: No centered generic `"About Me"` hero, no small circular profile avatar, no stock/AI portrait substitutes, no skill badge walls, no glassmorphism, no neon gradients, no rounded SaaS cards, and no decorative WebGL bloat.

---

## 2. Colour & Surface Discipline

| Role                  | Token / Value                         | Usage                                                                                                          |
| --------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Primary Canvas        | `#FFFFFF` (`data-surface="light"`)    | Full `/about` document background from header through closing seam                                             |
| Primary Ink           | `#1C1D20` (`--color-charcoal`)        | Top navigation, oversized `<h1>`, lead statement, verified detail values, wordmark, outlined pill resting ink  |
| Secondary / Muted Ink | `#66686B` (`--color-muted-dark-text`) | Eyebrows, supporting introduction body copy (`5.55:1` AA on `#FFFFFF`), portrait captions, detail labels       |
| Hairline Dividers     | `rgba(28, 29, 32, 0.17)` / `0.14`     | Hero divider, verified identity detail rows, closing section transition seam                                   |
| Electric Blue Accent  | `#455CE9` (`--color-electric-blue`)   | Circular globe badge sphere, magnetic pill hover fill, 5px typographic wordmark dot, `:focus-visible` outlines |

---

## 3. Section-Wise Editorial Layout (Sections 01–06 Implemented)

1. **Global Navigation**: Reuses existing `GlobalNavigation` with `ROUTE_NAVIGATION_APPEARANCE["/about"] = "light"` so Charcoal `#1C1D20` text and the active dot beneath `About` render from frame 0.
2. **Oversized Editorial Hero (`AboutHero`)**: Natural document flow (no `100vh` lock) with generous top whitespace (`180–240px` desktop, `136–180px` tablet, `112–148px` mobile) and draft editorial statement `"Engineering digital products with clarity and craft."` wrapping naturally onto 2 lines on desktop and 3 lines on `390px` mobile.
3. **Horizontal Hairline Divider + Electric Blue Globe Badge (`AboutHeroDivider` + `AboutGlobeBadge`)**: Full content-width `1px` rule intersected cleanly at its vertical midpoint on the right by a solid `#455CE9` sphere (`156px` desktop, `120px` tablet, `88px` mobile) housing the reused orthographic 3D white wireframe `AnimatedGlobe` (`72px` / `58px` / `44px`). Explicit vertical padding guarantees zero overlap with the headline above or content below across `320px–2560px`.
4. **Asymmetrical Profile Spread (`AboutPortraitSection`)**:
   - **Portrait-Backed Mode (35% / 65% desktop)**: Left column holds `↘` cue, verified role label, lead statement, supporting paragraph, verified identity details, signature/wordmark, and secondary magnetic action; right column holds a tall `4:5` (or `3:4`/`5:6`) cinematic portrait (`600–880px` desktop height). Verified live in Section 39 dev playground.
   - **Honest Production Text-Led Mode (62% / 32% desktop, active until approved portrait is supplied)**: Left column holds the monumental introduction, typographic wordmark, and `"Explore my work ↗"` magnetic pill; right column aligns the verified `Location` and `Focus` identity details directly beneath the right-hand Electric Blue globe badge.
5. **Personal Signature / Typographic Wordmark (`PersonalSignature` / `PersonalWordmark`)**: Supports approved `stroke-svg` GSAP drawing, `filled-svg`/`raster` masked reveal, or a crisp DM Sans typographic wordmark (`— Sumit Thakur •`) clearly distinct from handwriting.
6. **Clean Closing Transition (`AboutSectionTransition`)**: Generous bottom whitespace, single `1px` hairline, and calm `"Selected Work → View all work ↗"` continuation leading into the existing global dark footer scaffold while reserving a clean extension seam for Prompts 22–25.

---

## 4. Visual Audit & Refinement Pass Summary

Live Chrome visual auditing caught and resolved six details before release:

1. Updated `Explore my work` `aria-label` to `"Explore my work — selected projects by Sumit Thakur"` (WCAG 2.5.3 Label in Name).
2. Switched wordmark masked reveal to pure `clip-path` at full `opacity: 1` with `onRefresh` settlement (eliminated `1.51:1` pre-scroll contrast deduction and live-resize visibility edge case).
3. Added `relative` to `PointerParallax` inner container so Next.js `<Image fill />` emits zero `position: static` warnings.
4. Increased mobile divider bottom clearance (`3.35rem` / `3.5rem` in simulated 390px frame) so the 88px globe never crowds stacked intro/portrait blocks.
5. Synchronized `.about-action-pill-label` colour exit delay (`0.14s`) with the retracting Electric Blue fill dome to eliminate mid-exit dark-on-blue flash.
6. Centered the development SVG portrait specimen caption inside its dark inner bounding frame.

---

## 5. Personal Biography & Editorial Storytelling Extensions (Prompt 22)

When approved chapters exist in `src/data/biography.ts` (and demonstrated live across all 6 variants in `/design-system?section=biography`), the `/about` editorial canvas extends smoothly beneath `AboutPortraitSection`:

- **Section Entry (`BiographyHeader`)**: Thin `1px` hairline, muted `MY STORY` eyebrow, oversized editorial `<h2>` (_"The person behind the work."_), and optional dynamic reading time (`225 WPM`, suppressed under `220` words).
- **Asymmetric 12-Column Editorial Grid**: Sticky left chapter rail (`01–06` tabular numerals, Electric Blue `#455CE9` active marker, `1.5px` GPU `scaleY` progress track) paired with a `65ch` prose column across six reusable layout variants (`text-led`, `text-left-image-right`, `image-left-text-right`, `full-width-image`, `statement`, `image-pair`).
- **Full-Bleed Dark Editorial Statement (`EditorialStatementSection`)**: Full-width Charcoal `#1C1D20` pause positioned cleanly **after** the light chapter stream and **above** `BiographyConclusion`, eliminating sticky-sidebar contrast collisions and maintaining WCAG AAA/AA scroll line illumination (`#A4A7AD` `7.1:1` → `#FFFFFF` `16.9:1` on dark; `#66686B` `5.55:1` → `#1C1D20` `16.9:1` on light).
- **Prompt 22 Visual Audit Fixes**:
  1. Initialized `SplitText` statement lines uniformly with `gsap.set(lines, { color: fromColor })` before `.to()` scrubbing so illumination progresses cleanly top-to-bottom (`Line 1 → Line 2 → Line 3`).
  2. Rotated the mobile `<details>` `CHAPTERS (N)` chevron `180deg` (`↓` → `↑`) when expanded.
  3. Subscribed `BiographyReadingProgress` to `useAnimationContext()` so live OS `prefers-reduced-motion: reduce` hides the track identically to the playground's reduced-motion mode.
  4. Promoted the standalone `/design-system?section=biography` playground header to `<h1>` for clean `h1 → h2 → h3` heading hierarchy.

See [EDITORIAL_LAYOUT_SYSTEM.md](./EDITORIAL_LAYOUT_SYSTEM.md) and [PERSONAL_BIOGRAPHY.md](./PERSONAL_BIOGRAPHY.md) for full specifications.

---

## 6. About Experience Preview Composition (Prompt 23)

Mounted directly beneath `<BiographySection />` inside `src/app/about/page.tsx` via [`AboutExperiencePreview.tsx`](../src/components/about/AboutExperiencePreview.tsx):

- **Data Source**: Consumes the exact same server-sanitized `getProfessionalHistory().roles` list via `getFeaturedExperiences()` (max 3 roles); cleanly returns `null` while `0` verified roles are published so `/about` never shows an empty preview shell.
- **Desktop (`>= 768px`, `35% / 65%` Split)**: Left column displays `EXPERIENCE` eyebrow, `Selected roles.` heading, and concise supporting sentence; right column renders hairline-separated interactive rows linking directly to `/experience#experience-<slug>` (company name, tabular `<time>` period, oversized `<h3>` role title, concise summary, diagonal `↗` hover motion) followed by the outlined magnetic `View experience` action.
- **Mobile (`< 768px`)**: Stacks naturally into a single column with zero miniature timeline clutter. See [EXPERIENCE_PAGE_DESIGN.md](./EXPERIENCE_PAGE_DESIGN.md).

---

## 7. Education, Credentials, Awards & Milestones Integration (Prompt 24)

Mounted sequentially beneath `<AboutExperiencePreview />` in `src/app/about/page.tsx`:

- **Live Public `/about` Today**: Renders [`EducationSection`](../src/components/education/EducationSection.tsx) (`id="education"`) in clean single-qualification mode showcasing Sumit Thakur's verified `B.Tech in Artificial Intelligence and Machine Learning` at `Guru Gobind Singh Indraprastha University` (`Batch of 2027`, `Currently pursuing`, `Delhi NCR, India`).
- **Conditional Editorial Sections**: `CertificationsSection` (`#certifications`, Off-White `#F1F1F1` surface with GSAP Flip filters & fullscreen Charcoal `#1C1D20` `CredentialViewer`), `AwardsSection` (`#recognition`, `35% / 65%` split), `MilestoneShowcase` (`#milestones`), and `LearningSection` (`#learning`) each return `null` cleanly while `0` verified records exist. See [EDUCATION_SECTION_DESIGN.md](./EDUCATION_SECTION_DESIGN.md) and [CERTIFICATION_GALLERY.md](./CERTIFICATION_GALLERY.md).

---

## Prompt 25 Update — Complete About Page Composition & Dark Conclusion

- Upgraded the About page vertical rhythm to integrate all Phase 5 modules seamlessly while keeping `/about` a Server Component: `AboutHero` + `AboutPortraitSection` (`#about-profile`, Pure White) → `AboutPageCoordinator` chapter bar + reading progress (`01 Introduction · 02 Education · 03 Connect` live today; automatically expands up to 11 chapters when optional sections are published) → optional `BiographySection` → optional Dark Charcoal `PersonalPhilosophySection` (`#philosophy`) → optional Pure White `CoreValuesSection` & 3-column `WorkingPrinciples` (`#values`) → optional `AboutExperiencePreview` (`#experience-preview`) → verified `EducationSection` (`#education`) → optional `CertificationsSection` / `AwardsSection` / `MilestoneShowcase` / `LearningSection` → optional `BeyondCodingSection` (`#beyond-coding`) & `LifestyleGallery` (`#lifestyle`) → optional Off-White `FutureDirectionSection` (`#future`) & `SignatureStatement` → Dark Charcoal `AboutConclusion` (`#connect`, curved SVG entry + `CircularMagneticButton` `"Get in touch"` + 4 verified related navigation links).
- Replaced the temporary Prompt 21 `AboutSectionTransition` on `/about` with `AboutConclusion`, eliminating duplicate closing CTAs and flowing seamlessly into the `#1C1D20` global footer scaffold.
- Verified `100/100/100/100` Lighthouse on `/about` (Desktop & Mobile) and `0px` visual overflow across all 12 viewports (`320px–2560px`). See `docs/PERSONAL_PHILOSOPHY.md`, `docs/BEYOND_CODING_AND_LIFESTYLE.md`, `docs/ABOUT_CONCLUSION_AND_FUTURE.md`, and `docs/PHASE_5_AUDIT.md`.
