# Accessibility Standards & Motion Inclusivity

> Status: **Active Engineering Standard (Prompts 05–07 & 09)**. Target **100/100 Lighthouse Accessibility** with zero WCAG AA contrast, ARIA, keyboard, or reduced-motion failures across every route.

---

## 1. Reduced-Motion Compliance (`prefers-reduced-motion: reduce`)

Centralized through `useReducedMotion()`, `useDeviceCapabilities()`, `AnimationProvider`, `MotionProvider`, `SmoothScrollProvider`, and `src/styles/animations.css`:

- **Live OS Preference Reactivity**: Switching `prefers-reduced-motion` at the OS/browser level updates `motionProfile` (`full`/`simplified` -> `reduced`) immediately **without requiring a page reload**.
- **Lenis Teardown**: Smooth scroll inertia disables completely (`Active Lenis: 0`), falling back to native document scrolling and passive native scroll tracking.
- **Reveals & Parallax Bypassed**: `Reveal`, `FadeIn`, `SlideReveal`, `StaggerReveal`, `TextReveal`, `SplitTextReveal`, `ImageReveal`, and `Parallax` leave all content immediately visible at natural contrast and position.
- **Marquee Static Wrap**: `Marquee` halts ticker motion, hides decorative clones, and wraps single-instance content cleanly inside the viewport without horizontal clipping.
- **Preloader Reduced-Motion Bypass (Prompt 06)**: Under `prefers-reduced-motion: reduce`, both the pre-hydration boot script and `PreloaderProvider` skip the multilingual greeting sequence and curved spatial exit immediately (`State: skipped`, `Runs: 0`), revealing the requested page with zero waiting. Switching to reduced motion mid-playback immediately calls `skipPreloader()`.
- **Pointer & Hover Accessibility (Prompt 09)**: Never applies global `cursor: none`. Custom cursors (`pointer-events: none`, `aria-hidden="true"`), magnetic pulling, floating project previews, and pointer parallax disable automatically on touch/coarse pointers and under `prefers-reduced-motion: reduce` (live without reload). Native I-beam cursor and text selection stay protected inside inputs, textareas, selects, and `[contenteditable]`; `CircularButton`, `Button`, `IconButton`, and `HoverFill` maintain high-contrast `:focus-visible` states; `BrandSignature` marks the decorative hover swap duplicate `aria-hidden="true"`.
- **CSS Safeguard**: `@media (prefers-reduced-motion: reduce)` collapses decorative animations, transitions, custom cursor overlays, and pre-hydration boot overlays cleanly.

---

## 2. Screen Readers & SplitText Semantics

- **Zero Duplicate Announcements**:
  - `SplitTextReveal` / `TextReveal` use GSAP 3.15 `SplitText` with `aria: "none"` (preventing invalid `aria-label` attributes on generic `<div>`/`<p>` containers — verified `0` `aria-prohibited-attr` failures) while preserving native text selection and single-pass reading.
  - `Marquee` and `MarqueeText` mark cloned decorative tracks `aria-hidden="true"` AND set native `inert` so cloned content is invisible to screen readers and cannot capture keyboard Tab focus.
  - `GreetingSequence` marks cycling multilingual words and decorative bullets `aria-hidden="true"` so screen readers are never spammed by rapid 10-step changes; one static `sr-only` welcome label identifies the overlay cleanly.
- **Preloader Focus Isolation & Dismissal**: While the preloader is active, underlying page content receives native `inert` so keyboard focus never enters hidden links. `Tab` focuses and visibly reveals the high-contrast `"Skip intro"` control (`#455CE9` focus ring), `Escape` dismisses the overlay immediately, and dismissing restores clean focus without trapping keyboard users.
- **Fail-Open Progressive Enhancement**: When JavaScript is disabled or fails to hydrate, the preloader never blocks content (`html[data-preloader-boot]` either never applies or clears via bounded failsafe).
- **No Translucent Hidden Pre-Reveal Text**: Masked reveals use pure `yPercent` inside `overflow: clip` masks rather than `opacity: 0.01`, preventing low-contrast axe-core failures.
- **Visible-Label Matching (WCAG 2.5.3)**: Interactive labels (`BrandSignature`, buttons, icon controls) keep `aria-label` aligned with visible text.

---

## 3. Keyboard, Focus, Touch & Contrast Invariants

- **Keyboard Navigation**: Skip-to-main-content link, semantic landmarks (`header`, `nav`, `main`, `section`, `footer`), logical heading hierarchy, visible `2px solid #455CE9` `:focus-visible` outlines (`3px` offset), and `forced-colors` fallbacks on underline inputs.
- **Accessible Anchor & Nested Scrolling (Prompt 07)**: Same-page `<a href="#...">` and programmatic `scrollToAnchor()` preserve URL fragments, account for responsive header offsets, and apply clean temporary `tabindex="-1"` focus (`{ preventScroll: true }`) on non-focusable section targets. Nested scrollers (`[data-lenis-prevent]`, `<textarea>`, `<select>`) accept independent wheel, touch, and arrow-key scrolling without hijacking document flow; `StickyEditorialSection` and `FooterReveal` stay strictly in normal document flow so keyboard Tabbing never encounters pinned or obscured focus traps.
- **WCAG 2.1 SC 2.2.2 Pause/Stop/Hide**: Continuous marquees (`Marquee`, `TechnologyMarquee`) expose accessible `<button aria-pressed>` Pause/Resume controls; `VideoFrame` exposes explicit Play/Pause and Mute/Unmute controls and never autoplays with sound.
- **Touch & Coarse Pointers**: Minimum `44×44px` tap targets (`>= 48px` on Contact inputs), native touch scrolling (`syncTouch: false`), no disabled pinch-to-zoom, and touch-safe `simplified` motion profile.
- **Verified Contrast (100/100 Lighthouse)**: All 5 editorial surfaces (`dark`, `deep-dark`, `light`, `off-white`, `neutral`) maintain WCAG AA (`>= 4.5:1` small text, `>= 3.0:1` large text) via semantic `--color-accent-text`, `--color-success`, and `--color-error` tokens.

## Global Navigation Modal & Keyboard Accessibility (Prompt 10)

- **Skip Link Preservation**: RootLayout's `Skip to main content` link (`data-skip-link=""`) sits first in document order and is marked `inert` only while the modal navigation drawer is open.
- **Hidden Trigger Safety**: When `FloatingMenuButton` hides near the top of the page (`<= 95px`), any retained focus on the button is blurred _before_ setting `anchor.inert = true` (eliminating `Blocked aria-hidden on an element because its descendant retained focus` warnings and keeping the hidden trigger out of `Tab` order).
- **Modal Dialog Semantics & Focus Trap**: `NavigationPanel` exposes `role="dialog"`, `aria-modal="true"`, `aria-label="Site navigation"`, linked via `aria-controls` / `aria-expanded` from `FloatingMenuButton` and `MobileHeader`. While open, `[data-nav-page-content]`, `[data-nav-header]`, and `[data-skip-link]` receive native `inert = true` + `aria-hidden="true"`. Keyboard `Tab` / `Shift+Tab` traps cleanly across `[FloatingMenuButton, ...panelFocusables]`, a visually hidden `tabIndex={-1}` `Close navigation` button inside the dialog gives VoiceOver/NVDA virtual cursors direct landmark parity without duplicating Tab stops, and `Escape` / backdrop click restores focus to the originating trigger.
- **Active Route & Reduced Motion**: Active routes (including nested `/work/[slug]` activating `Work`) expose `aria-current="page"`. Under `prefers-reduced-motion: reduce`, curved sweeps simplify to a crisp `0.16s` opacity fade and immediate dismissal.
- **Lighthouse Verification**: **100/100 Accessibility** verified on Desktop, Mobile, and Open-Drawer Desktop Snapshot (`0` failures across all 3 audits).

## Hero Marquee & Motion Accessibility (Prompts 11–12)

- **Single Semantic Homepage Heading**: `HomeHero` provides one authoritative `<h1 className="sr-only">Sumit Thakur — Software Engineer & Creative Developer</h1>`; repeating visual marquee typography is marked `aria-hidden="true"` and all dynamic clone containers carry both `aria-hidden="true"` and native `inert`, preventing duplicate screen-reader announcements or Tab traps.
- **WCAG 2.1 SC 2.2.2 Pause/Play Preservation**: `HeroMotionControl` (`44×44px` minimum hit target, visible white focus ring, `aria-pressed`, `"Pause name marquee"` / `"Resume name marquee"`) pauses and resumes continuous marquee movement cleanly at its exact pixel coordinate without resetting the loop.
- **Live `prefers-reduced-motion` Responsiveness**: Switching to `prefers-reduced-motion: reduce` updates immediately without requiring a page reload — freezing the marquee into static centered `Sumit Thakur`, hiding `HeroMotionControl`, and clearing all scroll/pointer transforms.
- **Clean Mobile Location Announcements**: At `375px–419px` and desktop hanger sizes, abbreviated visual labels (`India`) are marked `aria-hidden="true"` alongside a single clean `sr-only` `"Located in Delhi NCR, India"` announcement so screen readers always receive the complete location once without duplication.
- **Decorative 3D Globe & Availability Semantics (Prompt 13)**: `AnimatedGlobe`, `GlobeWireframe`, and `HeroArrow` carry `aria-hidden="true"` and `focusable="false"`; `LocationBadge` stays strictly non-interactive (`cursor-default`, zero fake button/link roles); `StatusIndicator` never emits decorative pulse changes over `aria-live` and omits unverified availability cleanly (`status: "hidden"` returns `null`).
- **Unified Hero Pause Control**: `button "Pause hero motion"` / `"Resume hero motion"` simultaneously pauses/resumes marquee drift, 3D wireframe globe rotation, and availability pulse via keyboard or pointer.
- **Lighthouse Verification (Prompt 13)**: **100/100 Accessibility** on both Desktop and Mobile (`53/53 passed, 0 failures`).

## Personal Introduction Accessibility & Reduced Motion (Prompt 14)

- **Logical Heading Hierarchy & Single-Node Reading**: `HomeIntroduction` renders `<section id="introduction" aria-labelledby="introduction-statement">` where the primary editorial statement is a semantic `<h2>` directly following the homepage hero `<h1>`. GSAP 3.15 `SplitText` runs with `aria: "none"` so screen readers read the full statement once seamlessly without duplicated DOM clones or invalid ARIA attributes.
- **WCAG 2.5.3 Label in Name & Keyboard Focus**: The circular `About me` link uses native `TransitionLink` (`<a href="/about">`) with accessible name `"About me — Sumit Thakur"` (preserving the visible `"About me"` string verbatim), a passive `focusin` trigger guaranteeing the reveal plays immediately if focused early via `Tab`, a visible `2px solid #455CE9` (`4px` offset) `:focus-visible` outline ring, and simultaneous Electric Blue background fill confirmation.
- **Accessible Contrast on Pure White (`#FFFFFF`)**: Primary `#1C1D20` statement (`16.9:1`), muted charcoal `#66686B` supporting copy (`5.55:1`), white on Charcoal CTA (`16.9:1`), and white on Electric Blue `#455CE9` hover CTA (`5.14:1`).
- **Reduced Motion**: Under `prefers-reduced-motion: reduce`, `SplitText`, ScrollTrigger parallax, magnetic pull, and curved dome motion disable cleanly, raw text stays immediately visible, and hovering/focusing the button transitions directly to solid `#455CE9`.
- **Lighthouse Verification (Prompt 14)**: **100/100 Accessibility** on both Desktop and Mobile (`53/53 passed, 0 failures`).

## Selected Work & Floating Preview Accessibility (Prompt 15)

- **Zero Duplicate Links Across Responsive Modes**: `FeaturedProjectList` renders strictly one `<li><TransitionLink href="/work/<slug>">` per featured project (4 links total on `/`), morphing cleanly via CSS & capability detection between desktop rows and mobile/tablet/reduced-motion visible galleries.
- **Heading & Landmark Semantics**: `<section id="selected-work" aria-labelledby="selected-work-heading">` contains `<h2>Recent Work</h2>` followed by `<h3>` for every project title and `More work — view all 6 projects` (`href="/work"`, preserving WCAG 2.5.3 Label in Name).
- **Non-Intrusive Previews & Keyboard Focus**: The portal-mounted floating preview carries `aria-hidden="true"` and `pointer-events: none` (never enters the accessibility tree or traps focus). Keyboard `:focus-visible` on desktop rows retains crisp full `opacity: 1`, Electric Blue (`#455CE9`) title contrast, and a `2px` outline ring; `focusin` ensures the section reveal plays immediately if tabbed into early.
- **Reduced-Motion Static Gallery**: Under `prefers-reduced-motion: reduce`, desktop automatically switches to a static 2-column visible `4:3` editorial gallery with flush-left `RECENT WORK` alignment and solid `#455CE9` `More work` hover fallback.
- **Lighthouse Verification (Prompt 15)**: **100/100 Accessibility** on both Desktop and Mobile (`53/53 passed, 0 failures`).

## Dedicated Work Archive Accessibility (Prompt 16)

- **Semantic Filter & View Controls (Solving Reference Flaw)**: Every category pill (`ProjectFilterButton`) and circular layout toggle (`ProjectViewSwitcher`: `"Show list view"` / `"Show grid view"`) uses native `<button type="button" aria-pressed={active}>` inside labeled `role="group"` containers (never unsemantic `<div>` toggles or incomplete ARIA `tablist` roles).
- **WCAG 2.5.3 Label in Name**: Filter buttons compute accessible names naturally from inline text + `sr-only` noun (`"All 6 projects"`, `"Full-Stack 3 projects"`, etc.) so visible text (`"All 6"`) matches verbatim with zero `label-content-name-mismatch` failures.
- **Zero Duplicate Project Links & Polite Announcements**: One semantic `<ul>/<li>/<TransitionLink>` powers both List View and Grid View (6 links total under `All`, 0 hidden duplicates); a polite `role="status" aria-live="polite"` region announces filtered counts cleanly on both filter clicks and Browser `Back`/`Forward` popstate navigation while keyboard focus remains anchored on the activated control.
- **Reduced Motion**: Under `prefers-reduced-motion: reduce`, GSAP `Flip`, entrance SplitText, magnetic pull, hover zoom, and floating previews disable cleanly while retaining instant filtering, both List and Grid modes, and solid `#455CE9` hover contrast.
- **Lighthouse Verification (Prompt 16 on `/work`)**: **100/100 Accessibility** on both Desktop and Mobile (**53 / 53 passed, 0 failed**).

---

## Dynamic Project Case Studies (Prompt 17)

- **Semantic Hierarchy**: Strictly one meaningful `<h1>` per `/work/[slug]` page (the exact project title, never truncated), `<dl>/<dt>/<dd>` metadata lists, semantic `<section aria-labelledby>` narrative chapters, `<figure>/<figcaption>` media blocks, and `<nav aria-label="Case study navigation">` for Next Case & All Work links.
- **Zero Duplicate Screen-Reader Content**: `SplitText` runs with `aria: "none"` on `.cs-title`, and `ProjectCover` / `ProjectMedia` preserve meaningful image `alt` text on every real asset.
- **Safe, Accessible External Links**: Validated public links render native `<a target="_blank" rel="noopener noreferrer">` with visible text + `<span className="sr-only"> (opens in a new tab)</span>` (passing WCAG 2.5.3 Label in Name), bypassing internal route transitions and preserving modifier-key clicks.
- **404 Contrast & Navigation Integrity**: Unknown/unpublished `/work/[slug]` slugs return true **HTTP `404`** and render Pure White `src/app/work/[slug]/not-found.tsx` matching Charcoal global header ink with visible focus rings and a direct `"Back to all work"` link.
- **Reduced Motion**: Disables GSAP entrance choreography and magnetic displacement immediately under `prefers-reduced-motion: reduce`, preserving 100% of title, metadata, cover, overview, dynamic sections, external links, and navigation.
- **Lighthouse Verification (Prompt 17 on `/work/staffsphere`)**: **100/100 Accessibility, Best Practices, SEO & Agentic Browsing** on both Desktop (**54 / 54 passed, 0 failed**) and Mobile (**55 / 55 passed, 0 failed**).

## Storytelling interactions

Project routes have one H1. The ordered story provides H2 headings with nested H3s, meaningful links, a keyboard-focusable fragment destination and responsive text. Vertical tabs use manual activation with roving focus, Arrow Up/Down, Home/End and native Enter/Space. Diagram roles and the full text explanation accompany the drawing. Native buttons support component selection and native disclosures hide supplemental content when closed. Numeric animation is visual only and a static final value is available to assistive technology. Use reduced motion to skip decorative entrances and count-ups.

## Case-study navigation

The next link derives its name from visible project text and exposes the direction and position as a description. Previous and All work have visible labels and strong focus indicators. The secondary targets are at least 44 px high at the default text size. The curtain is decorative and temporarily makes the outgoing view inert. Keyboard navigation focuses the destination H1 after the view becomes interactive. A canceled request can return focus to the source link. Browser history preserves its usual focus handling. The static motion profile keeps all anchors and labels visible, and native project anchors still work with JavaScript disabled. [Work accessibility evidence](./WORK_EXPERIENCE_AUDIT.md)

---

## Cinematic Project Media (Prompt 18)

- Every media image requires meaningful `alt` + intrinsic dimensions (validated). Expand-capable images use a real `<button aria-label="Expand image: …">` overlay (image alt moved to the button label to avoid duplicate announcements).
- Lightbox: native modal `<dialog>` (focus trap, inert background, Escape), labelled, arrow/Home/End keys, visible Close, focus restoration, scoped scroll lock.
- Gallery: carousel region semantics, slide groups "n of N", inert off-screen slides, `aria-live` counter, labelled/disabled-aware controls, thumbnail `aria-current`.
- Video: native controls by default, captions track + transcript, descriptions for silent demos, no audio autoplay; decorative loops expose a visible Play/Pause button and never run under reduced motion.
- Device frames are decorative (`aria-hidden` camera/dots/hinge); mobile phone rows are keyboard-reachable scroll regions.
- Reduced motion: no parallax, reveal, device entrance, gallery slide or decorative autoplay; media visible immediately.

---

## About Page & Personal Branding Accessibility (Prompt 21)

- **Semantic Landmarks & Headings**: `/about` renders strictly one `<h1>` (`AboutHeroHeading`), one `<h2>` lead statement (`AboutIntroduction`), semantic `<main>` / `<article>` / `<section>` regions, and a semantic `<dl>` (`<dt>`/`<dd>`) for verified `PersonalIdentityDetails`.
- **Decorative Element Hygiene**: `AboutGlobeBadge` (`AnimatedGlobe`), the downward-right editorial arrow cue, hairline dividers, and `PersonalWordmark` / `PersonalSignature` (when the owner's name already appears in adjacent text) carry `aria-hidden="true"` so assistive technology never announces redundant text or hundreds of SVG stroke paths.
- **WCAG 2.5.3 Label in Name & Contrast**:
  - Outlined pill CTA visible label `"Explore my work"` matches the start of its accessible name (`"Explore my work — selected projects by Sumit Thakur"`), with crisp synchronized Electric Blue hover/focus contrast and visible `2px solid #455CE9` (`4px` offset) `:focus-visible` outline.
  - Wordmark and masked reveals maintain full `opacity: 1` (`#1C1D20` on `#FFFFFF` = **16.9:1**, `#66686B` supporting copy = **5.55:1** AA) in pre-scroll, animating, live-resize, and settled states.
- **JavaScript-Disabled & Reduced-Motion Resilience**: All editorial headlines, personal introduction prose, verified identity details, wordmark, and navigation links are server-rendered in initial HTML and remain 100% readable without JavaScript. Live `prefers-reduced-motion: reduce` toggling immediately pauses globe rotation, disables SplitText/portrait/signature/magnetic motion without reload, and keeps solid `#455CE9` hover contrast.
- **Lighthouse Verification (Prompt 21 on `/about`)**: **100/100 Accessibility, Best Practices, SEO & Agentic Browsing** on both Desktop (**54 / 54 passed, 0 failed**) and Mobile (**55 / 55 passed, 0 failed**).

---

## Personal Biography & Editorial Storytelling Accessibility (Prompt 22)

- **Heading Hierarchy & Landmarks**:
  - Public `/about` keeps strictly one `<h1>` (`AboutHeroHeading`); `BiographyHeader` uses `<h2>`; each chapter uses `<h3>` (`id` + `aria-labelledby` on `<article>`); `BiographySection` wraps strictly one `<nav aria-label="Biography chapters">` when `publishedChapters.length >= 3`.
  - Standalone `/design-system?section=biography` renders `<h1>` for the playground header so full-page preview trees also maintain strict `h1 → h2 → h3` hierarchy.
- **No Screen-Reader Duplication or Scroll Focus Hijacking**:
  - All `SplitText` animations (`createChapterReveal`, `createPersonalStatementEmphasis`) pass `aria: "none"` and never render ghost duplicate text spans (avoiding the double-word announcement defect identified in Magic UI's `TextReveal`).
  - Active chapter updates set `aria-current="location"` on the active `<a href="#slug">` link without moving keyboard focus or firing noisy `aria-live` chatter while scrolling.
  - Keyboard-triggered chapter link clicks (`Enter`) focus the target chapter heading (`tabIndex={-1}`); mouse clicks skip programmatic focus rings.
- **WCAG Contrast Compliance Across Light & Dark Bands**:
  - Light canvas (`#FFFFFF`): Primary ink `#1C1D20` (**16.9:1 AAA**), muted editorial ink & statement start colour `#66686B` (**5.55:1 AA**), Electric Blue `#455CE9` focus rings (`2px solid`, `4px` offset).
  - Dark statement band (`#1C1D20`): Scroll-emphasis start colour `#A4A7AD` (**7.1:1 AAA**) illuminating to `#FFFFFF` (**16.9:1 AAA**), avoiding unreadable low-opacity ghost copy.
- **Live Reduced-Motion & No-JS Parity**:
  - Enabling `prefers-reduced-motion: reduce` at runtime (tested live without reload) immediately disables `SplitText` heading masks, image clip reveals, editorial parallax, statement scrubbing, and chevron rotation transitions, hides `BiographyReadingProgress`, and switches `scrollToAnchor` to immediate positioning while keeping all chapters, photography, statements, and navigation intact.
  - All narrative prose, headings, semantic `<figure>`/`<figcaption>` photography, native `<a href="#slug">` anchors, and mobile `<details>` chapter menus are server-rendered at full visibility (`opacity: 1`) without JavaScript.
- **Lighthouse Verification (Prompt 22)**:
  - Public `/about`: **100/100/100/100** (Accessibility, Best Practices, SEO, Agentic Browsing) on Desktop (`54/54`) and Mobile (`55/55`).
  - Full-page Biography preview (`/design-system?section=biography`): **100 Accessibility**, **100 Best Practices**, **100 Agentic Browsing** on Desktop and Mobile (SEO 69 solely due to intentional `noindex` on the dev-only playground route).

---

## Professional Experience & Career Timeline Accessibility (Prompt 23)

- **Semantic Landmarks & Headings**:
  - Public `/experience` maintains strictly one `<h1>` (`Experience.`), semantic `<article id="experience-<slug>" aria-labelledby="title-experience-<slug>">` per role, semantic `<time dateTime="...">` elements for all employment dates, native `<ul>`/`<ol>` responsibility and contribution lists, and a single `<nav aria-label="Career navigation">` when `roles.length >= 3`.
  - Decorative timeline tracks, milestone dots, wireframe mark, and typographic company monograms carry `aria-hidden="true"`; milestone activation indicates scroll position only, while verified ongoing employment is explicitly labeled (`• Current role` + `Present`) rather than communicated by colour alone.
- **Accessible Disclosures & External Links**:
  - Expandable role details use native `<details suppressHydrationWarning>` + `<summary>` with descriptive screen-reader context (`View role details for <Role> at <Company>`), unique panel IDs (`#disclosure-experience-<slug>`, `#details-experience-<slug>`), zero focusable elements trapped when collapsed, and zero React hydration errors on cold fragment auto-open (`#details-experience-example-platform`).
  - Company external links include `target="_blank" rel="noopener noreferrer"` and `<span className="sr-only"> (opens in a new tab)</span>`.
- **Contrast, Focus & Live Reduced-Motion Parity**:
  - Primary Charcoal `#1C1D20` on `#FFFFFF` (**16.9:1 AAA**), muted dates/metadata `#66686B` (**5.55:1 AA**), Electric Blue focus outlines (`:focus-visible`).
  - Active role scroll detection updates `aria-current="location"` cleanly without moving keyboard focus or firing noisy live-region announcements; keyboard activation on Career Index links focuses the target `<article>` cleanly.
  - Live OS `prefers-reduced-motion: reduce` toggling (verified without reload) immediately applies `data-static="true"`, disables scrubbed beam/reveal/disclosure transitions, and displays all roles at 100% opacity. All core employment data renders server-side and remains 100% readable without JavaScript.
- **Lighthouse Verification (Prompt 23)**:
  - Public `/experience`: **100 Accessibility**, **100 Best Practices**, **100 Agentic Browsing** on Desktop (`52/53`) and Mobile (`53/54`) — SEO `66` solely due to intentional `noindex, follow` while `0` verified roles are published.
  - Full Timeline Preview (`/design-system?section=experience`): **100 Accessibility**, **100 Best Practices**, **100 Agentic Browsing** on Desktop (`56/57`) and Mobile (`57/58`) — SEO `69` solely due to intentional dev `noindex`.

---

## Education, Credentials Gallery & Fullscreen Viewer Accessibility (Prompt 24)

- **WAI-ARIA APG Modal Dialog Compliance (`CredentialViewer.tsx`)**:
  - Uses native `<dialog>.showModal()` with `aria-modal="true"`, `aria-labelledby="credential-viewer-title"`, inert top-layer background, native focus trapping, `Escape` dismissal, visible Close button focused on open, and verified focus restoration back to the triggering card (or gallery fallback).
  - Keyboard shortcuts: `ArrowLeft` / `ArrowRight` / `Home` / `End` navigate non-wrapping credentials; `+` / `-` / `0` control zoom (`100%–300%`), paired with labeled buttons (`Zoom out`, `Zoom in`, `Reset zoom and position`).
  - Under `prefers-reduced-motion: reduce` (including live OS toggles while the viewer is open), the modal remains open without self-closing and preserves zoom/pan transforms cleanly (`transition: none` only, never `transform: none`).
  - Full text-equivalent metadata (title, issuer, type, issue/validity dates, honest verification label, optional copyable public ID, description) is always rendered alongside certificate images, with accessible loading (`role="status"`) and error (`role="alert"`) states.
- **Gallery, Filters & Label-in-Name (WCAG 2.5.3)**:
  - Category filter pills use native `<button aria-pressed>` with properly spaced accessible names (`"All (7 credentials)"`).
  - Missing-image text-fallback cards include their visible title/issuer inside the button's accessible name rather than overriding it with a mismatched `aria-label` — achieving **0 failed axe audits** (`label-content-name-mismatch` resolved).
  - Preview triggers, `View credential` buttons, and external `Verify credential ↗` links (`target="_blank" rel="noopener noreferrer"` + `(opens in a new tab)`) are strict siblings (zero nested interactive controls).
- **No-JavaScript & Lighthouse Verification (Prompt 24)**:
  - All education records, credential titles/metadata/verification links, awards, milestones, and learning items render server-side at full visibility without JavaScript.
  - **Public `/about` Lighthouse**: **100/100/100/100** (Accessibility, Best Practices, SEO, Agentic Browsing — `55/55` Desktop, `56/56` Mobile).
  - **Full Prompt 24 Playground (`/design-system?section=credentials`) Lighthouse**: **100 Accessibility (0 failed axe audits)**, **100 Best Practices**, **100 Agentic Browsing** (SEO 69 solely due to intentional dev `noindex`).

---

## Prompt 25 & Phase 5 Accessibility Verification

- **Lighthouse Scores**: `/about` **`100`** Accessibility (Desktop `56/56`, Mobile `57/57`); `/design-system?section=personal` **`100`** Accessibility (**`0` failed axe audits**).
- **Hardened Interactive Patterns**:
  - `CoreValuesSection` applies `panel.inert = isEnhanced && !isExpanded` + `visibility: hidden` on collapsed panels so keyboard Tab order skips hidden inner links completely, while SSR/no-JS keeps full content readable.
  - `AboutPageCoordinator` chapter bar uses unclipped 4-sided `:focus-visible` outlines (`outline-offset: -2px` with nav block padding), `aria-current="location"` bottom-of-page scrollspy sync, and positive `headerOffsetPx: 92` + `scroll-margin-top: 6rem`.
  - `LifestyleGallery` shares native `<dialog>` `ProjectLightboxProvider` (`ArrowLeft`/`ArrowRight`/`Home`/`End`/`Escape`, focus trapping, `project-lightbox` scroll lock, and verified focus restoration to triggering photo button).
  - Live OS `prefers-reduced-motion: reduce` disables philosophy scroll emphasis, value/interest hover shifts, floating previews, interests marquee, gallery parallax, curved SVG morphing, and CTA parallax while preserving full readability, accordion disclosures, lightbox, and chapter navigation.

---

## Prompt 26 Skills & Technology Explorer Accessibility

- **Lighthouse Verification**:
  - Public `/skills`: **100 Accessibility**, **100 Best Practices**, **100 SEO**, **100 Agentic Browsing** on both Desktop (`53/53` passed) and Mobile (`54/54` passed).
  - Full Section 87 Playground (`/design-system?section=skills`): **100 Accessibility** (**0** failed axe audits, including **0** `label-content-name-mismatch` warnings) & **100 Best Practices** (SEO `66` solely due to intentional dev `noindex`).
- **WCAG 2.5.3 Label in Name & Semantics**:
  - Interactive technology cards, list rows, and featured tiles rely on visible inner text + `.sr-only` `" — View details"` instead of overriding `aria-label`, ensuring accessible names always match visible content.
  - All `TechnologyIcon` instances carry `aria-hidden="true"`, so technologies are never identified by icon or color alone.
  - Category filters use `<button aria-pressed>` with grammatically accurate singular/plural `.sr-only` counts (`(1 technology)` vs `(16 technologies)`), search includes a `<label>` + `"Clear technology search"` button, and dynamic result counts announce via debounced `aria-live="polite"`.
- **Native `<dialog>` Drawer & Reduced Motion**:
  - `TechnologyDetailsDrawer` uses `<dialog>.showModal()` for native top-layer focus trapping, background inertness, `Escape` dismissal, peer-technology keyboard jumping, and verified focus restoration back to the originating card/row trigger (or search input fallback).
  - Under `prefers-reduced-motion: reduce` (`?view=reduced`), hero reveals, GSAP `Flip`, magnetic movement, drawer slide, and marquee motion disable cleanly while search, filtering, Grid/List switching, details drawer, and static wrapped marquee strip remain 100% usable.
  - All essential `/skills` content renders server-side without JavaScript.

---

## Prompt 27 Interactive Technology Ecosystem Accessibility

- **Lighthouse Verification**: Section 90 Ecosystem Playground (`/design-system?section=ecosystem`) achieved **100 / 100 Accessibility** (**0** axe `color-contrast` or ARIA violations, `57/58` passed) and **100 / 100 Best Practices**.
- **Contrast Hardening on Dark Charcoal (`#1C1D20` / `#17181B` / `#24262B`)**:
  - Added `data-surface="dark"` styling to `TechnologyIcon` (`#E8EAEF` vectors / `#F1F3F7` monograms, `>= 13:1` contrast) and raised dimmed node labels (`#ADB1BA`, `>= 6.5:1` WCAG AA) so no default or de-emphasized icon/label drops below WCAG thresholds.
- **Keyboard, Screen Reader & WCAG 2.2.2 Motion Control**:
  - Every technology node and the central `"Sumit Thakur"` reset hub are native HTML `<button>` elements (never `<canvas>` or inaccessible SVG-only shapes) with `aria-pressed`, visible labels inside button names (WCAG 2.5.3 Label-in-Name), and `2px solid #455CE9` `:focus-visible` outlines.
  - Focusing any node, selecting a node, entering the stage with a fine pointer, opening the navigation menu/drawer, hiding the tab, scrolling offscreen, or clicking `"Pause motion"` halts orbital motion cleanly; `prefers-reduced-motion: reduce` defaults to a static layout and disables orbital animation and beams permanently.
  - Decorative orbital rings and SVG connection paths carry `aria-hidden="true"`; selection updates announce concisely via `aria-live="polite"`; **List mode** (`TechnologyRelationshipList`, default on `< 768px` mobile) exposes 100% equivalent relationships, descriptions, peer buttons, and project links without requiring spatial diagram interpretation.

---

## Prompt 28 — Services Page & Accordion Accessibility Verification

- **W3C WAI-ARIA Accordion APG Compliance**:
  - Single semantic `<h1>` on `/services`; each accordion item heading (`<h3>`/`<h4>`) wraps strictly a single `<button type="button" aria-expanded aria-controls>` with no nested links or sibling interactive controls.
  - `role="region"` and `aria-labelledby` are attached conditionally ONLY when `services.length <= 6`.
  - Collapsed accordion panels receive `panel.inert = true` and `visibility: hidden` immediately on collapse so hidden links/CTAs are completely unreachable via keyboard `Tab` (live-verified in Chrome: `Tab` from collapsed `04` jumped directly to `FeaturedServiceSpotlight`'s `"Let's talk"` CTA).
  - Native `Enter` and `Space` toggle expansion/collapse without hijacking `ArrowUp`/`ArrowDown` document scrolling.
- **Focus & Contrast**: Visible `2px solid #455CE9` (`4px` offset) `:focus-visible` outlines across all accordion buttons, quick-jump pills, project cards, and magnetic CTAs; WCAG AA+ contrast verified on both Pure White and Charcoal `#1C1D20` bands.
- **Lighthouse Accessibility**: **100 / 100** (`0` axe violations, `0` contrast failures) on public `/services` (Desktop & Mobile) and `/design-system?section=services` (Desktop).

---

## Prompts 29–30 — Process & FAQ Accessibility Controls

- **Process Timeline Semantics**: Semantic `<h2>` (`ProcessIntroduction`) -> `<h3>` (`ProcessChapter`) hierarchy, native `<nav aria-label="Explore the process">` with `#process-<slug>` anchor links and `aria-current="location"` (strictly avoiding ARIA `tablist` misuse), accessible diagram summaries (`sr-only` + `<figcaption>`), and mobile native `<details>` index.
- **FAQ Accordion & Focus Restoration**: Native `<button type="button" aria-expanded aria-controls>` inside headings; when collapsing an answer containing `document.activeElement`, focus restores cleanly to its trigger button before applying `panel.inert = true` and `visibility: hidden`; category pills use `aria-pressed`; search uses accessible `<label>`, `Escape` clear, and `role="status" aria-live="polite"` count announcements; structured answer blocks avoid `dangerouslySetInnerHTML`.
- **Verification Note**: Automated SSR, ARIA markup, and unit-test verification (`95 / 95` PASS) completed; live Chrome DevTools axe/keyboard pass for Prompts 29–30 playgrounds is pending user click on Chrome's `"Allow remote debugging?"` dialog.
