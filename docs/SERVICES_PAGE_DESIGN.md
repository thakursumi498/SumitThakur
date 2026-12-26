# Services Page Design & Interaction Architecture (Prompt 28)

## 1. Editorial Positioning & Visual Identity

The `/services` experience is crafted as the intersection of an independent creative software engineer's personal flagship (Dennis Snellenberg) and a restrained digital product studio (BASIC/DEPT, Framer).

- **Surface & Palette**: Pure White (`#FFFFFF`) hero and editorial accordion, Off-White (`#F1F1F1`) visual frames and capability chips, Charcoal Black (`#1C1D20`) ink and cinematic dark bands (`FeaturedServiceSpotlight`, `ServicesContactTransition`), Electric Blue (`#455CE9`) accent for active indicators, hover fills, and primary circular magnetic CTAs.
- **Anti-Patterns Avoided**: No generic 6-card SaaS service grid, no decorative icon-card walls, no pricing tables, no fabricated client logos/testimonials, and no fake SLA/performance guarantees.
- **Header Theme**: `ROUTE_HEADER_THEME["/services"] = "light"` ensures crisp Charcoal navigation ink (`© Code by Sumit`, `Work`, `About`, `Contact`) over the Pure White hero.

## 2. Page Section Flow & Truthful Publication Gate

### When `>= 1` Owner-Approved Services Are Published

1. **`ServicesHero`** (`src/components/services/ServicesHero.tsx`): Pure White editorial canvas, `SERVICES` eyebrow, tabular discipline counter (`04 DISCIPLINES`), monumental `TextReveal` `<h1>` (`"I can help you build what's next."`), concise positioning paragraph, and interactive circular anchor arrow (`#services-index`).
2. **`ServicesIntroduction`** (`src/components/services/ServicesSections.tsx`): 30% / 70% asymmetric editorial statement (`"WHAT I CAN DO FOR YOU"` / `"Good digital products begin with understanding the problem, choosing the right architecture, and building with intention."`).
3. **`ServicesAccordion`** (`src/components/services/ServicesAccordion.tsx`):
   - **Numbered `ServiceIndex`**: Quick-jump pill directory (`01`–`0N`) shown when `>= 2` services exist; clicking jumps smoothly to `#service-<slug>` and expands that discipline.
   - **W3C WAI-ARIA Accordion APG Pattern**: Each row heading (`<h3>`/`<h4>`) wraps **only** a native `<button type="button" aria-expanded aria-controls>` with tabular index (`01`), oversized editorial title, uppercase category label, and animated `+` / `−` `ServiceExpansionIndicator`.
   - **Single-Open with Collapse-All**: Expanding a discipline collapses the previously expanded one; clicking the active row collapses all panels. Deep linking (`#service-<slug>`) expands the matching discipline automatically.
   - **GSAP Height Transition & `inert` Safety**: Smooth `height` + content `y`/`opacity` transitions (`0.55s` expand / `0.45s` collapse, `power3.inOut`) with `gsap.killTweensOf` rapid-click interruption safety, `refreshScrollTrigger()` sync on settle, and `panel.inert = true` + `visibility: hidden` when collapsed so hidden links are never reachable via keyboard `Tab`.
   - **Desktop Hover Displacement & Floating Previews**: Fine-pointer desktop hover smoothly shifts row titles `+12px` right and drives the reused vertical-reel `FloatingPreview` component (`pointer-events: none`, `aria-hidden="true"`, strictly disabled on touch devices, reduced motion, menu open, route transitions, and expanded rows).
4. **`ServiceVisualShowcase`** (`src/components/services/ServiceVisualShowcase.tsx`):
   - Supports `device-mockup`, `screenshot`, `workflow-diagram`, `architecture-diagram`, and `typography-led` compositions.
   - Diagrams explicitly carry `"Illustrative workflow"` / `"Illustrative architecture"` badges and never fabricate private client infrastructure.
   - Missing or unapproved imagery gracefully renders a crisp typography-led composition (zero broken images / zero 404s).
5. **`FeaturedServiceSpotlight`**: Dark `#1C1D20` band with shallow curved SVG entry (`AboutConclusionCurve`), discipline narrative, capability pills, visual showcase, circular magnetic `"Let's talk"` CTA (`/contact?service=<slug>`), and primary related case study link.
6. **`ServicesRelatedWork`**: Editorial 2-column showcase of verified published portfolio projects linking to `/work/[slug]` and `/work` with `"View"` cursor targeting.
7. **`ServicesContactTransition`**: Dark `#1C1D20` closing section reusing the canonical `.pi-conclusion-body` / `.pi-conclusion-rule-row` / `.pi-related-grid` layout, curved SVG entry, monumental `"Have something in mind?"` headline, overlapping circular Electric Blue `"Get in touch"` magnetic CTA, and 4 symmetrical cross-navigation links (`Work`, `Skills`, `About`, `Experience`).

### When `0` Commercial Services Are Owner-Approved (Current Live State)

Public `/services` truthfully renders:

- `ServicesHero` (omitting the discipline counter)
- `ServicesUnpublishedOverview` (`"Independent Engineering Focus"` / `"How I approach building."` grounded strictly in Sumit Thakur's verified positioning and academic background, with links to `/skills` and `/about` — zero fake commercial offerings and zero empty accordion shells)
- `ServicesRelatedWork` (verified published case studies)
- `ServicesContactTransition`

## 3. Sticky Service Index Decision (Section 64)

`servicesConfig.stickyIndex.enabled` is intentionally `false`. The horizontal numbered `ServiceIndex` directory above the single-open accordion provides immediate jump navigation without introducing a competing sticky sidebar or duplicating navigation chrome across mobile/tablet breakpoints.

## 4. Contextual Contact Integration & Homepage Preview

- **Contextual Contact Links**: Service CTAs link to `/contact?service=<slug>`. On `src/app/contact/page.tsx`, the server resolves `?service=` exclusively against **published** services via `getValidatedContactService()`; invalid, draft, or injected query strings are silently ignored without rendering untrusted text.
- **Homepage Preview (`HomeServicesPreview`)**: Mounted on `/` (`src/app/page.tsx`) immediately below `HomeSkillsPreview` and returns `null` when `0` services are owner-approved. When published, displays up to 4 featured services linking directly to `/services#service-<slug>`.

## 5. Prompt 29 Transition Readiness

`ServicesPage` cleanly separates `#services-index`, `FeaturedServiceSpotlight`, `ServicesRelatedWork`, and `#services-contact` with explicit `data-surface` boundaries so Prompt 29 (Working Process & Collaboration Timeline) can mount cleanly between `ServicesAccordion`/`FeaturedServiceSpotlight` and `ServicesContactTransition` without altering any service registry or accordion contracts.
