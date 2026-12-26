# Phase 9.4 — Accessibility & Cross-Browser Compatibility Audit

**Project:** Sumit Thakur Personal Portfolio  
**Target Standard:** WCAG 2.2 Level AA (applicable criteria) + WAI-ARIA 1.2 Authoring Practices  
**Audit Method:** Full codebase semantic/ARIA/CSS review, computed contrast verification, automated regression test suite (`tests/accessibility.test.ts` — `193/193` tests), **28-scenario Deque `axe-core` `4.14.1` WCAG 2.0/2.1/2.2 A+AA live scans (`npm run test:a11y`)**, Chrome DevTools Lighthouse audits, and live manual keyboard, AXTree, 400% zoom reflow, SC 1.4.12 text spacing, reduced-motion, and forced-colors testing in Google Chrome `159`.

> **Conformance Transparency Notice:**  
> This audit resolves all verified accessibility defects discovered through static inspection and live Chrome `159` testing. However, **automated tools alone cannot certify WCAG 2.2 Level AA compliance** — notably, Lighthouse scored `100/100` on every route _before_ remediation even while 13 concrete manual issues existed. Full WCAG 2.2 Level AA conformance cannot be formally claimed until live screen-reader testing (VoiceOver, NVDA, TalkBack) and cross-engine testing (Safari/iOS Safari, Firefox, Edge, physical mobile devices) are completed using the checklist in [Section 11](#11-remaining-manual-pre-launch-verification-checklist).

---

## 1. Audit Scope

### Routes Audited (All 11 Application Routes)

| Route          | Rendering | Scope Covered                                                                 |
| -------------- | --------- | ----------------------------------------------------------------------------- |
| `/`            | Static    | Preloader, Hero, Marquee pause control, Globe, 3D Sculpture, Selected Work    |
| `/work`        | Static    | Category filters, List/Grid view switcher, live counts, hover/focus previews  |
| `/work/[slug]` | SSG (6)   | Case study hero, reading progressbar, gallery/lightbox, architecture, next    |
| `/about`       | Static    | Editorial biography, chapter navigation, reading progress, personal traits    |
| `/experience`  | ISR       | Career timeline, disclosure toggles, education, credentials/certificates      |
| `/skills`      | Static    | Interactive capability explorer, category filters, technology constellation   |
| `/services`    | Static    | Service accordion, delivery methodology timeline, FAQ accordion, CTAs         |
| `/contact`     | Static    | Dynamic 4-type inquiry selector, form validation, error focus, live status    |
| `/resume`      | Static    | Portfolio/Recruiter mode toggle, section anchor nav, print sheet, Draft PDF   |
| `/playground`  | Static    | 5 interactive experiments (magnetic, typography, 3D, shader, drag/reposition) |
| `/not-found`   | Static    | 404 document title, heading hierarchy, navigation recovery links              |

### Shared Chrome & Cross-Cutting Systems

- **Bypass Block & Landmarks:** Skip-to-content link, `<header>`, `<nav>`, `<main id="main-content" tabIndex={-1}>`, `<footer>`.
- **Global Navigation Drawer:** Floating circular menu button, full-height curved `role="dialog" aria-modal="true"` panel, focus trap, `Escape` handling, background `inert`.
- **Command Palette (`⌘K` / `Ctrl+K`):** Modal search combobox, keyboard navigation, polite result count, protected Close/Reset controls, background `inert`.
- **Motion & WebGL:** `prefers-reduced-motion: reduce` media query + user-controlled Motion toggle (`MotionPreference`), marquee pause/resume control, 3D sculpture pause/resume control, WebGL capability fallbacks.
- **High Contrast / Forced Colors:** `@media (forced-colors: active)` styling across active states, focus rings, radio cards, toggles, and dialog controls.

---

## 2. Applicable WCAG 2.2 Level AA Criteria Review

| Criterion                          | Level | Implementation & Verification Status                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1.1.1 Non-text Content**         | A     | Informative images carry descriptive `alt`; decorative icons, portraits in CTA headings, and duplicated thumbnails use `aria-hidden="true"` / `alt=""`. Verified in Chrome AXTree.                                                                                                                                                                                           |
| **1.3.1 Info & Relationships**     | A     | Single `<h1>` per route, logical `<h2>`/`<h3>` hierarchy, semantic landmarks, `<fieldset>`/`<legend>`, valid WAI-ARIA roles (`role="group"` + `aria-pressed` for deselectable toggles; `role="radiogroup"` only for mutually exclusive required selectors).                                                                                                                  |
| **1.3.5 Identify Input Purpose**   | AA    | Contact inputs supply standard `autoComplete` tokens (`name`, `email`, `organization`, `organization-title`, `url`).                                                                                                                                                                                                                                                         |
| **1.4.3 Contrast (Minimum)**       | AA    | Core text pairs, form placeholders (`5.5:1`–`5.8:1`), required asterisks (`6.25:1`), and hero backdrop scrims meet `>= 4.5:1` normal / `>= 3.0:1` large text. Verified mathematically in `tests/accessibility.test.ts`.                                                                                                                                                      |
| **1.4.10 Reflow (320×256 / 400%)** | AA    | Verified live at `320×256` CSS px: zero horizontal overflow (`scrollWidth <= innerWidth`), hero marquee Pause button repositioned flush-left under `@media (max-height: 24rem)` so zero overlap with top-right menu button.                                                                                                                                                  |
| **1.4.11 Non-text Contrast**       | AA    | Borders, focus outlines, active pill fills, and Forced-Colors active indicators (`Highlight` / `HighlightText` / `ButtonText`) maintain strong visual separation.                                                                                                                                                                                                            |
| **1.4.12 Text Spacing**            | AA    | Verified live across `/`, `/work`, `/services`, `/contact`, `/resume` with WCAG SC 1.4.12 overrides (`line-height: 1.5`, `letter-spacing: 0.12em`, `word-spacing: 0.16em`, `p { margin-bottom: 2em }`): `0px` horizontal overflow and `0` axe-core violations; `.work-filter-pill` migrated from fixed `height` to `min-height` to prevent vertical clipping.                |
| **1.4.13 Hover or Focus Content**  | AA    | Hover previews on Selected Work and `/work` are supplementary visual enhancements; all titles, categories, and links remain directly readable and keyboard-accessible without hover.                                                                                                                                                                                         |
| **2.1.1 Keyboard**                 | A     | All routes, filters, accordions, dialogs, form controls, and Playground experiments operate cleanly via keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, Arrow keys, `Escape`).                                                                                                                                                                                               |
| **2.1.2 No Keyboard Trap**         | A     | Modal dialogs trap `Tab`/`Shift+Tab` inside `role="dialog"` while open and release cleanly via `Escape` or visible Close button, restoring focus to the invoking trigger.                                                                                                                                                                                                    |
| **2.2.2 Pause, Stop, Hide**        | A     | Hero name marquee provides explicit `"Pause moving name marquee"` / `"Resume"` toggle; Signature 3D Sculpture provides `"Pause 3D sculpture motion"` toggle; global Motion toggle disables decorative motion site-wide.                                                                                                                                                      |
| **2.4.1 Bypass Blocks**            | A     | `"Skip to main content"` link targets `<main id="main-content" tabIndex={-1}>` so keyboard focus reliably moves past header chrome.                                                                                                                                                                                                                                          |
| **2.4.2 Page Titled**              | A     | Every route including `not-found.tsx` (`"Page Not Found (404) — Sumit Thakur"`) exports a unique, descriptive document `<title>`.                                                                                                                                                                                                                                            |
| **2.4.3 Focus Order**              | A     | Contact form submission focuses the first invalid control in strict DOM order (`resolveFirstInvalidFieldInDomOrder`), matching visual order across all 4 inquiry types.                                                                                                                                                                                                      |
| **2.4.7 Focus Visible**            | AA    | Distinct `:focus-visible` outlines (`2px` Electric Blue / high-contrast `3px solid Highlight` in forced-colors) preserved across all interactive controls.                                                                                                                                                                                                                   |
| **2.4.11 Focus Not Obscured**      | AA    | Sticky headers and floating controls leave clear breathing room; modal close button sits pinned top-right inside `.nav-panel-frame` without obscuring drawer navigation links.                                                                                                                                                                                               |
| **2.5.3 Label in Name**            | A     | Fixed `axe-core` `label-content-name-mismatch` violation on `.more-work-pill` (`MoreWorkButton.tsx`) by replacing the mismatched `aria-label` with native semantic `sr-only` context; verified `0` mismatches across all 28 axe-core scans.                                                                                                                                  |
| **2.5.7 Dragging Movements**       | AA    | Playground Experiment 05 (`DraggableComposition`) provides explicit single-pointer directional Move buttons (`←`, `↑`, `↓`, `→`) and step selection alongside drag and arrow-key movement.                                                                                                                                                                                   |
| **2.5.8 Target Size (Minimum)**    | AA    | Touch and coarse-pointer interactive controls enforce `44×44px` (`--touch-target-min`); compact desktop controls exceed WCAG 2.2's `24×24px` minimum.                                                                                                                                                                                                                        |
| **3.3.1 Error Identification**     | A     | Invalid form inputs expose `aria-invalid="true"`, `aria-describedby` linking to visible error text, and a single concise form-level `role="alert"` summary.                                                                                                                                                                                                                  |
| **3.3.2 Labels or Instructions**   | A     | Every input, select, slider, and textarea has a programmatic `<label>` (no placeholder-only labels) and clear required/optional indicators.                                                                                                                                                                                                                                  |
| **3.3.7 Redundant Entry**          | A     | `ContactForm.tsx` keeps shared fields (`name`, `email`, `message`) mounted with `shouldUnregister: false` and carries `organization <-> company` forward across inquiry type switches so visitors never re-enter common details.                                                                                                                                             |
| **4.1.2 Name, Role, Value**        | A     | Empty search states sit outside `role="listbox"`, Exp 04 Intensity slider exposes integer `value="18"` / `valuetext="18"` matching `"Intensity (18)"`, case study reading progressbar uses `"Reading progress for <Project>"`, and `/resume` project headings stay concise.                                                                                                  |
| **4.1.3 Status Messages**          | AA    | `ToastViewport` keeps polite and assertive live regions permanently mounted in the DOM (zero dropped first announcements, zero nested live-region duplicates, hover/focus timer pause, persistent error toasts); Command Palette, Playground, Work filters, Horizontal Showcase explicit controls, and Contact form status announce politely without passive scroll chatter. |

---

## 3. Discovered Issues & Implemented Remediations

The BEFORE audit (codebase review + live Chrome `159` audit across all 11 routes) uncovered **13 live defects (`H1–H5`, `M6–M10`, `L11–L13`)** plus **5 code-level semantic/contrast gaps**. Every issue was fixed in code and verified live in Chrome (`a11y-audit-after` & `a11y-audit-final-3`).

### High Severity (`H1–H5`)

| ID     | Issue Discovered (BEFORE)                                                                                                                                                                                                                                                                                        | WCAG SC         | Remediation Implemented                                                                                                                                                                                                                                                                                                                                                                                                                     | Live Chrome AFTER                 |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| **H1** | Playground Exp 05 (`DraggableComposition`) relied on drag or arrow keys without single-pointer buttons.                                                                                                                                                                                                          | 2.5.7           | Added visible single-pointer Move controls (`←`, `↑`, `↓`, `→`) bound to the selected artifact card + active selection ring + `role="status"` announcements in `DraggableComposition.tsx` & `playground.css`.                                                                                                                                                                                                                               | **PASS**                          |
| **H2** | Windows High Contrast / `forced-colors: active` collapsed active states on `/work` pills, `/resume` mode toggles, `/contact` radio cards, `/playground` segmented controls, and Command Palette options.                                                                                                         | 1.4.11          | Added `@media (forced-colors: active)` rules using `Highlight`, `HighlightText`, and `ButtonText` across `contact.css`, `project-filters.css`, `resume.css`, `navigation.css`, `playground.css`, `microinteractions.css`, and `interactions.css`. Disabled forced-colors transitions and restored `opacity: 1` on `.work-filter-count` for crisp contrast in both dark and light high-contrast themes.                                      | **PASS** (Dark & Light)           |
| **H3** | Submitting `/contact` in `Job Opportunity` mode focused field `05` (`Your name`) instead of field `03` (`Company name`) due to React Hook Form registration order.                                                                                                                                               | 2.4.3           | Disabled RHF `shouldFocusError` and implemented `resolveFirstInvalidFieldInDomOrder()` in `ContactForm.tsx` to query invalid fields in true DOM order.                                                                                                                                                                                                                                                                                      | **PASS**                          |
| **H4** | Global Navigation Drawer had a second Close button outside `role="dialog"` (floating anchor) and allowed focus to leak outside the modal boundary; initial move inside `.nav-panel-frame` also revealed a CSS cascade bug where `.nav-floating-trigger { position: relative }` overrode `.nav-drawer-close-btn`. | 2.1.2 / 4.1.2   | Moved the single authoritative visible `"Close navigation"` button strictly inside `role="dialog" aria-modal="true"` (`NavigationPanel.tsx`), hid/inerted `[data-floating-menu-anchor]` when open (`FloatingMenuButton.tsx`, `NavigationOverlay.tsx`), trapped `Tab`/`Shift+Tab` inside `panelRef`, and placed `.nav-drawer-close-btn` _after_ `.nav-floating-trigger` with `position: absolute` top-right coordinates in `navigation.css`. | **PASS** (`1440×900` & `390×844`) |
| **H5** | At 400% zoom (`320×256` CSS px) on `/`, the hero marquee Pause control overlapped the top-right floating menu button.                                                                                                                                                                                            | 1.4.10 / 2.4.11 | Added `@media (max-height: 24rem)` positioning `[data-hero-marquee-control]` flush-left in `src/styles/hero.css`, eliminating overlap completely.                                                                                                                                                                                                                                                                                           | **PASS**                          |

### Medium Severity (`M6–M10`)

| ID      | Issue Discovered (BEFORE)                                                                                                                                                                                          | WCAG SC       | Remediation Implemented                                                                                                                                                                                                                             | Live Chrome AFTER |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| **M6**  | Command Palette rendered empty-state text and `"Clear search"` button directly inside `role="listbox"` (violating ARIA 1.2 required owned children) and hijacked `Enter` when Close/Reset buttons were focused.    | 4.1.2 / 2.1.1 | Moved empty-state message & `"Clear search"` outside `role="listbox"`, added polite `role="status"` live result counter, prevented `Enter` hijacking on `.mi-cmd-close, .mi-cmd-reset`, and marked background `inert` (`CommandPaletteDialog.tsx`). | **PASS**          |
| **M7**  | Global Footer `<h2>` contained an inline portrait whose `alt` / `sr-only` placeholder text polluted the heading's accessible name (`"Illustrative studio placeholder image... Let's build something meaningful"`). | 1.1.1 / 2.4.6 | Marked decorative inline `FooterPortrait` with `aria-hidden="true"` and `alt=""`, keeping the `<h2>` accessible name cleanly `"Let's build something meaningful"`.                                                                                  | **PASS**          |
| **M8**  | Invalid contact submission rendered multiple simultaneous per-field `role="alert"` regions, creating screen-reader announcement collisions.                                                                        | 4.1.3         | Removed `role="alert"` from individual `ContactField.tsx` error spans while preserving `aria-invalid`, `aria-describedby`, and a single form-level `role="alert"` summary.                                                                          | **PASS**          |
| **M9**  | `<main id="main-content">` lacked `tabIndex={-1}`, risking failed programmatic focus transfer on Skip link activation in Chromium/WebKit.                                                                          | 2.4.1         | Added `tabIndex={-1}` and `focus:outline-none` on `<main id="main-content">` in `src/app/layout.tsx`.                                                                                                                                               | **PASS**          |
| **M10** | `/not-found` inherited the generic root page title instead of identifying the 404 state.                                                                                                                           | 2.4.2         | Exported dedicated `metadata` (`title: "Page Not Found (404)"`, `robots: { index: false, follow: false }`) in `src/app/not-found.tsx`.                                                                                                              | **PASS**          |

### Low Severity (`L11–L13`) & Code-Level Semantic/Contrast Hardening

| ID      | Issue Discovered (BEFORE)                                                                                                                                                                                                                                  | WCAG SC                 | Remediation Implemented                                                                                                                                                                                                                                                      | Live Chrome AFTER                    |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| **L11** | Playground Exp 03 (`MaterialExperiment`) defaulted `roughness` to `0.24` while slider `step={0.05}` snapped to `0.25`; Command Palette & Playground lacked polite status updates.                                                                          | 4.1.2 / 4.1.3           | Aligned `MaterialExperiment.tsx` default roughness to `0.25`; added polite `role="status"` live regions for Playground repositioning & Command Palette counts.                                                                                                               | **PASS**                             |
| **L12** | Playground Exp 04 (`DistortionExperiment`) exposed raw float `value="0.018"` / `valuetext="0.018"` for a slider visibly labeled `"Intensity (18)"`.                                                                                                        | 4.1.2                   | Switched range input to integer scale `min={6} max={30} step={2}` (`value={intensityUnits}`, `aria-valuetext={`${intensityUnits} intensity`}`) and converted back `/ 1000` in `onChange`. Verified AXTree: `value="18"`, `valuemin="6"`, `valuemax="30"`, `valuetext="18"`.  | **PASS**                             |
| **L13** | Case study progressbar exposed raw slug (`"staffsphere"`); `/resume` project `<h3>` appended trailing `"↗"` link decoration; 3D pause button used generic wording; duplicate card thumbnails repeated titles.                                              | 1.1.1 / 4.1.2           | Updated `ProjectCaseStudyController.tsx` to `"Reading progress for <title>"`, cleaned `ResumeProjectsSection.tsx` `<h3>` markup, renamed 3D toggle to `"Pause 3D sculpture motion"`, and marked decorative thumbnails appropriately.                                         | **PASS**                             |
| **C1**  | Optional deselectable Contact pills (`BudgetSelector`, `TimelineSelector`, `JobInquiryFields`, `CollaborationInquiryFields`) used `role="radiogroup"` / `role="radio"`, which per WAI-ARIA APG cannot be deselected once checked.                          | 4.1.2                   | Converted all 4 optional deselectable pill groups to `role="group"` with native `<button aria-pressed={...}>`.                                                                                                                                                               | **PASS** (Unit + Live)               |
| **C2**  | Job Opportunity role input missed `autoComplete="organization-title"`.                                                                                                                                                                                     | 1.3.5                   | Added `autoComplete="organization-title"` in `JobInquiryFields.tsx`.                                                                                                                                                                                                         | **PASS** (Unit)                      |
| **C3**  | Form placeholders, required `*` markers, and hero edge backdrop had borderline contrast `< 4.5:1`.                                                                                                                                                         | 1.4.3                   | Darkened/lightened tokens: Contact placeholders (`5.5:1`), Command Palette placeholder (`5.8:1`), required `*` (`6.25:1`), hero edge ground `#6E7275` (`4.82:1` vs `#FFFFFF` + scrims). Verified in `tests/accessibility.test.ts`.                                           | **PASS** (Math + Live)               |
| **A1**  | Deque `axe-core` `4.14.1` flagged `[serious] label-content-name-mismatch` on `.more-work-pill` (`MoreWorkButton.tsx`) when revealed in reduced motion because `aria-label` inserted words between `"More work"` and `"6"`.                                 | 2.5.3                   | Removed redundant `aria-label` in `MoreWorkButton.tsx` and rendered native semantic `sr-only` context (`More work (6 projects)`), matching visible text identically.                                                                                                         | **PASS** (axe-core `0` violations)   |
| **A2**  | `ToastViewport.tsx` returned `null` when empty (unmounting the live region before first announcement), nested `aria-live="polite"` over `role="status"`/`role="alert"`, and auto-dismissed error/actionable toasts after `3.8s` without hover/focus pause. | 4.1.3 / 2.2.1           | Kept `ToastViewport` permanently mounted with dedicated polite/assertive SR live regions, persisted `"error"` toasts (`durationMs: 0`), extended actionable/warning toasts to `7s`, added `pauseToastTimer`/`resumeToastTimer` on hover/focus, and added `Escape` dismissal. | **PASS** (Unit + axe-core)           |
| **A3**  | `HorizontalShowcase.tsx` skipped scrolling focused cards into view in native horizontal mode (`< 1024px`/reduced motion) and attached `aria-live="polite"` to scroll-driven `.hs-readout`.                                                                 | 2.4.11 / 4.1.3          | Enabled `handleCardFocus` scroll-into-view in both pinned & native modes and moved polite live announcements to explicit Prev/Next/Jump button actions only.                                                                                                                 | **PASS** (Unit + axe-core)           |
| **A4**  | `ServicesAccordion.tsx` set `panel.inert = true` without restoring focus if focus sat inside the collapsing panel; Command Palette forced-colors `Highlight` option left child text white (`#ffffff`); `.work-filter-pill` used fixed `height`.            | 2.4.3 / 1.4.11 / 1.4.12 | Added focus-restoration guard in `ServicesAccordion.tsx`, enforced `.mi-cmd-option[data-active="true"] * { color: HighlightText; }` in `microinteractions.css`, and switched `.work-filter-pill` to `min-height` in `project-filters.css`.                                   | **PASS** (Unit + axe-core SC 1.4.12) |

---

## 4. Color Contrast Audit Summary

All core foreground/background combinations are enforced automatically by `tests/accessibility.test.ts`:

| Surface / Context                  | Foreground               | Background  | Computed Ratio | WCAG AA Min | Status |
| ---------------------------------- | ------------------------ | ----------- | -------------- | ----------- | ------ |
| Charcoal Primary Text              | `#FFFFFF`                | `#1C1D20`   | **16.95 : 1**  | `4.5 : 1`   | Pass   |
| Charcoal Secondary Muted Text      | `#B5B7BA`                | `#1C1D20`   | **8.55 : 1**   | `4.5 : 1`   | Pass   |
| Charcoal Meta / Subtle Text        | `#999D9E`                | `#1C1D20`   | **6.27 : 1**   | `4.5 : 1`   | Pass   |
| Charcoal Accent Link               | `#8496FF`                | `#1C1D20`   | **6.35 : 1**   | `4.5 : 1`   | Pass   |
| White Primary Text                 | `#1C1D20`                | `#FFFFFF`   | **16.95 : 1**  | `4.5 : 1`   | Pass   |
| White Muted Editorial Copy         | `#66686B`                | `#FFFFFF`   | **5.64 : 1**   | `4.5 : 1`   | Pass   |
| Off-White Muted Editorial Copy     | `#66686B`                | `#F1F1F1`   | **5.00 : 1**   | `4.5 : 1`   | Pass   |
| Electric Blue Link on White        | `#455CE9`                | `#FFFFFF`   | **5.30 : 1**   | `4.5 : 1`   | Pass   |
| Deep Electric Link on Off-White    | `#334BD3`                | `#F1F1F1`   | **6.17 : 1**   | `4.5 : 1`   | Pass   |
| Electric Blue CTA Button           | `#FFFFFF`                | `#455CE9`   | **5.30 : 1**   | `4.5 : 1`   | Pass   |
| Hero Edge Ground vs White Header   | `#FFFFFF`                | `#6E7275`   | **4.82 : 1**   | `4.5 : 1`   | Pass   |
| Contact Placeholders (on Charcoal) | `rgba(255,255,255,0.58)` | `#1C1D20`   | **5.50 : 1**   | `4.5 : 1`   | Pass   |
| Command Palette Placeholder        | `rgba(255,255,255,0.60)` | `#1C1D20`   | **5.80 : 1**   | `4.5 : 1`   | Pass   |
| Contact Required `*` Indicator     | `#8598FF`                | `#1C1D20`   | **6.25 : 1**   | `4.5 : 1`   | Pass   |
| Forced Colors Active State (Dark)  | `HighlightText`          | `Highlight` | OS System High | `>= 7 : 1`  | Pass   |
| Forced Colors Active State (Light) | `HighlightText`          | `Highlight` | OS System High | `>= 7 : 1`  | Pass   |

---

## 5. Automated Testing, Deque `axe-core` & Lighthouse Results

### Automated Regression Suite (`npm run test:projects`)

- **Result:** **`193 / 193` tests passing across `52` suites (`0` failures, `0` skipped)**
- **Phase 9.4 Accessibility Suite:** `tests/accessibility.test.ts` (9 test suites verifying WCAG AA contrast pairs, `<main id="main-content" tabIndex={-1}>`, distinct 404 metadata, single modal drawer close button + CSS cascade order, Command Palette ARIA listbox rules + Enter guard + forced-colors child contrast, Contact DOM-ordered invalid focus + WAI-ARIA toggle groups + `autoComplete`, Playground SC 2.5.7 non-drag Move controls + integer Exp 04 slider, permanently mounted Toast live regions + persistent error toasts + hover/focus pause, ServicesAccordion focus restoration before `inert`, HorizontalShowcase quiet live region & native focus scroll, `MoreWorkButton` SC 2.5.3 label parity, `.work-filter-pill` SC 1.4.12 `min-height`, 400% zoom media query, and `@media (forced-colors: active)` coverage across all 7 interactive stylesheets).

### Deque `axe-core` `4.14.1` Multi-Route & Multi-State Audit (`npm run test:a11y`)

Executed against the production server (`next start -p 3002`) via `scripts/run-axe-audit.mjs` using WCAG tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`:

| Audit Category                                                                                                                                                                                                                                                      | Scenarios | Rule Violations | Custom Assertions        | Result   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --------------- | ------------------------ | -------- |
| **All 11 Routes** (`/`, `/work`, `/work/staffsphere`, `/about`, `/experience`, `/skills`, `/services`, `/contact`, `/resume`, `/playground`, `/does-not-exist-404`)                                                                                                 | 11        | **0**           | —                        | **PASS** |
| **Interactive Component States** (Navigation Drawer Open, Command Palette Results & Empty State, Contact Job Validation Errors + DOM Focus `contact-name` -> `contact-company`, Services & FAQ Expanded Accordions, Work Filter + Grid View, Resume Recruiter Mode) | 7         | **0**           | **2 / 2 PASS**           | **PASS** |
| **WCAG 2.2 SC 1.4.12 Text Spacing** (`1280×800` overrides on `/`, `/work`, `/services`, `/contact`, `/resume`)                                                                                                                                                      | 5         | **0**           | **`0px` overflow (5/5)** | **PASS** |
| **Reduced Motion (`prefers-reduced-motion: reduce`)** (`/`, `/playground`)                                                                                                                                                                                          | 2         | **0**           | —                        | **PASS** |
| **Forced Colors Dark (`forced-colors: active`)** (`/work`, `/contact`, `/resume`)                                                                                                                                                                                   | 3         | **0**           | —                        | **PASS** |
| **Total (`npm run test:a11y`)**                                                                                                                                                                                                                                     | **28**    | **0**           | **0 failures**           | **PASS** |

### Chrome DevTools Lighthouse Audits (Production Build on `http://localhost:3002`)

| Route                                   | Accessibility | Best Practices | SEO | Agentic Browsing | Failed A11y Audits | Console Errors |
| --------------------------------------- | ------------- | -------------- | --- | ---------------- | ------------------ | -------------- |
| `/`                                     | 100           | 100            | 100 | 100              | 0                  | 0              |
| `/work`                                 | 100           | 100            | 100 | 100              | 0                  | 0              |
| `/work/staffsphere` _(BEFORE baseline)_ | 100           | 100            | 100 | 100              | 0                  | 0              |
| `/about` _(BEFORE baseline)_            | 100           | 100            | 100 | 100              | 0                  | 0              |
| `/experience` _(BEFORE baseline)_       | 100           | 100            | 100 | 100              | 0                  | 0              |
| `/skills` _(BEFORE baseline)_           | 100           | 100            | 100 | 100              | 0                  | 0              |
| `/services` _(BEFORE baseline)_         | 100           | 100            | 100 | 100              | 0                  | 0              |
| `/contact`                              | 100           | 100            | 100 | 100              | 0                  | 0              |
| `/resume` _(BEFORE baseline)_           | 100           | 100            | 100 | 100              | 0                  | 0              |
| `/playground`                           | 100           | 100            | 100 | 100              | 0                  | 0              |

---

## 6. Manual Keyboard, Reflow, Motion & Forced-Colors Verification (Chrome 159)

All manual verification passes below were executed directly against the production build (`npm run build && npm run start`) in isolated Chrome `159` contexts:

1. **Skip Link & Main Landmark:** First `Tab` reveals `"Skip to main content"`; activating moves focus cleanly into `<main id="main-content" tabIndex={-1}>`.
2. **Global Navigation Drawer (`1440×900` & `390×844`):**
   - Only **one** `"Close navigation"` button exists in the AXTree, strictly inside `dialog "Site navigation" modal`.
   - Positioned cleanly in the top-right corner on both desktop (`1440×900`) and mobile (`390×844`) with zero edge clipping.
   - `Tab` / `Shift+Tab` wraps inside the drawer; background page is `inert`; `Escape` closes the drawer and restores focus to the trigger.
3. **Command Palette (`⌘K` / `Ctrl+K`):**
   - Typing an unmatched query (`"zzzzz"`) removes `role="listbox"` and announces `"No results"` via polite `role="status"` alongside a standalone `"Clear search"` button.
   - Focusing Close or Reset buttons and pressing `Enter` activates the focused button rather than firing a stale search result.
   - `Escape` closes and restores focus cleanly.
4. **Contact Dynamic Inquiry System (`/contact`):**
   - Switching between `New Project`, `Job Opportunity`, `Collaboration`, and `General Inquiry` dynamically mounts only relevant fields with valid `role="group"` / `aria-pressed` optional toggles.
   - Submitting empty in `Job Opportunity` focuses `Company name` (field `03`, first invalid in DOM order) with a single form-level `role="alert"` summary.
5. **Playground Non-Drag & Slider Parity (`/playground`):**
   - Experiment 05 (`DraggableComposition`) moves selected artifacts via single-pointer directional Move buttons (`←`, `↑`, `↓`, `→`) and announces coordinates politely.
   - Experiment 03 (`MaterialExperiment`) loads cleanly at `roughness = 0.25` aligned with `step={0.05}`.
   - Experiment 04 (`DistortionExperiment`) exposes `slider "Intensity (18)" value="18" valuemin="6" valuemax="30" valuetext="18"`.
6. **400% Zoom Reflow (`320×256` CSS px):**
   - Zero horizontal overflow; hero marquee Pause control sits flush-left with clean separation from the top-right menu button.
7. **Reduced Motion (`prefers-reduced-motion: reduce` + Motion Toggle):**
   - Preloader exits gracefully, marquee pauses, 3D WebGL scene falls back to static presentation, and GSAP/CSS transitions clamp to minimal duration.
8. **Forced Colors (`forced-colors: active`, Dark & Light):**
   - Verified visually on `/work` (Dark & Light), `/resume` (Dark), `/contact` (Dark), and via CSS/AXTree rules on Navigation Drawer, Command Palette, and Playground. Active controls render crisp `Highlight` fill with `HighlightText` foreground and `100%` opacity.

---

## 7. Screen-Reader Testing Status (Honest Disclosure)

| Screen Reader / Platform | Tested Here? | Status & Notes                                                                                                                                                                       |
| ------------------------ | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **VoiceOver (macOS)**    | **No**       | Not executed in this automated macOS workspace. AXTree roles/names/live regions were inspected in Chrome DevTools, but actual spoken output must be verified manually with `Cmd+F5`. |
| **VoiceOver (iOS)**      | **No**       | No physical iOS device or Simulator VoiceOver session available here.                                                                                                                |
| **NVDA (Windows)**       | **No**       | Windows desktop environment not available in this workspace.                                                                                                                         |
| **JAWS (Windows)**       | **No**       | Commercial Windows screen reader not available in this workspace.                                                                                                                    |
| **TalkBack (Android)**   | **No**       | No physical Android device available here.                                                                                                                                           |

**Key areas requiring manual screen-reader confirmation before claiming conformance:**

- Announcement timing of the single form-level `role="alert"` summary vs focused field error (`aria-describedby`) in VoiceOver and NVDA on `/contact`.
- Navigation Drawer (`role="dialog" aria-modal="true"`) and Command Palette (`role="combobox"` / `role="listbox"` + polite `role="status"`) announcements in NVDA Browse vs Focus mode.
- Playground Exp 05 (`DraggableComposition`) live coordinate announcements when activating Move buttons repeatedly.
- Case study reading `role="progressbar"` verbosity during continuous scrolling (confirm it does not interrupt reading).

---

## 8. Cross-Browser & Device Compatibility Matrix

| Browser / Engine              | Platform        | Verification Level           | Compatibility Engineering & Fallbacks Present                                                                                                                                                      |
| ----------------------------- | --------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Google Chrome `159`**       | macOS           | **Verified Live**            | Full audit across all 11 routes, `1440×900`, `390×844`, `320×256`, `forced-colors`, reduced motion, Lighthouse `100/100`.                                                                          |
| **Safari (WebKit)**           | macOS           | **Code-Hardened (Untested)** | Prefixed `-webkit-mask-image`, `100dvh` fallback after `100vh`, standard `backdrop-filter`, WebGL context-loss fallback, `tabIndex={-1}` on `<main>`.                                              |
| **Safari (iOS WebKit)**       | iOS / iPadOS    | **Code-Hardened (Untested)** | `16px+` form inputs (prevents iOS focus zoom), `env(safe-area-inset-*)`, `-webkit-overflow-scrolling: touch`, `44px` coarse targets, native scroll passthrough on touch (Lenis disabled on touch). |
| **Mozilla Firefox (Gecko)**   | macOS / Windows | **Code-Hardened (Untested)** | Standard `scrollbar-width: none`, standard `mask-image`, native `inert`, `@layer` CSS cascade, `forced-colors: active` media query support.                                                        |
| **Microsoft Edge (Blink)**    | Windows         | **Code-Hardened (Untested)** | Same Blink rendering engine as Chrome + dedicated Windows High Contrast (`@media (forced-colors: active)`) system color overrides (`Highlight`, `HighlightText`, `ButtonText`).                    |
| **Chrome / Samsung Internet** | Android         | **Code-Hardened (Untested)** | `44px` coarse touch targets, low-tier WebGL quality/static fallback policy, responsive fluid typography (`clamp()`), touch-safe scroll behavior.                                                   |

> **Workspace Tooling Note:** Only Google Chrome `159` (via Chrome DevTools MCP) was installed and executable in this environment. Safari, Firefox, Edge, and physical iOS/Android handsets were **not** executed live and must be smoke-tested before production release.

---

## 9. Downloadable Resume PDF Accessibility & Limitations

- The downloadable draft CV (`public/resume/sumit-thakur-resume-draft.pdf`, generated by `scripts/generate-draft-resume-pdf.mjs`) is an **ATS-oriented plain PDF 1.4 document** featuring selectable single-column text, clear visual section headings, logical reading order, and high contrast (`#111111` on `#FFFFFF`).
- **Known Limitation:** Because the generator writes lightweight raw PDF 1.4 streams without a full PDF/UA structural tag tree (`/StructTreeRoot`, `<H1>`, `<P>`, `<L>`, `/Lang`), it does **not** claim full PDF/UA compliance.
- **Accessible Primary Alternative:** The `/resume` web route provides a fully semantic HTML document with Recruiter Mode, landmark headings, keyboard section navigation, and an A4 high-contrast `@media print` stylesheet. Before publishing a final production CV PDF, export a tagged PDF/UA document (e.g., via Word/Google Docs/Typst/LaTeX `tagpdf` or Adobe Acrobat Accessibility Check) and replace the draft file.

---

## 10. Suggested Accessibility Statement (Honest & Non-Overclaiming)

If published on the portfolio (e.g., linked from `/about` or `/contact`), the following statement accurately reflects the site's current state without making unsupported certification claims:

> **Accessibility Commitment**  
> This portfolio is designed and engineered with **WCAG 2.2 Level AA** practices in mind — including semantic landmarks, full keyboard navigation, visible focus states, high-contrast palettes and Windows Forced-Colors support, reduced-motion controls, and non-drag alternatives for interactive experiments.
>
> Automated checks and live keyboard, reflow (400% zoom), reduced-motion, and forced-colors testing have been performed in Google Chrome. Ongoing manual testing with screen readers (VoiceOver, NVDA, TalkBack) and additional browsers is planned as part of continuous improvement.
>
> **Known Limitations:** The draft downloadable PDF resume currently prioritizes plain-text ATS extraction and does not yet include full PDF/UA structural tags; the web `/resume` page provides an accessible HTML alternative.
>
> **Feedback:** If you encounter any accessibility barrier on this site, please reach out through the [Contact page](/contact) so the issue can be investigated and resolved promptly.

---

## 11. Remaining Manual Pre-Launch Verification Checklist

Before declaring formal WCAG 2.2 Level AA conformance or launching to production:

- [ ] **macOS VoiceOver (`Cmd+F5`) + Safari:** Walk through `/`, `/work`, `/work/staffsphere`, `/contact` (invalid & valid submit), `/resume`, `/playground` (Exp 04 & Exp 05), Navigation Drawer, and Command Palette (`⌘K`).
- [ ] **Windows NVDA + Firefox / Edge:** Verify Focus vs Browse mode transitions in Navigation Drawer, Command Palette combobox, Contact error alerts, and live Windows High Contrast themes (Aquatic, Desert, Dusk, Night Sky).
- [ ] **iOS VoiceOver + Safari (Physical iPhone):** Confirm no iOS auto-zoom on `/contact` inputs, clean `100dvh` / safe-area insets in Navigation Drawer, and smooth native scrolling.
- [ ] **Android TalkBack + Chrome (Physical Device):** Confirm `44px` touch targets, WebGL graceful fallback on mid-tier GPUs, and readable contrast under outdoor brightness.
- [ ] **Tagged PDF/UA Final Resume:** Replace `public/resume/sumit-thakur-resume-draft.pdf` with a verified, structurally tagged PDF/UA document containing finalized owner career details.
