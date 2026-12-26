# Experience Page Design Direction (`docs/EXPERIENCE_PAGE_DESIGN.md`)

> Prompt 23 of 50 — Phase 5 (About & Experience)
> Editorial Visual Identity, Typography, Career Timeline Composition & Audit Refinements

---

## 1. Creative Direction & Reference Synthesis

The `/experience` route fuses recruiter-grade scannability with the Swiss-editorial restraint of [dennissnellenberg.com](https://dennissnellenberg.com/): Pure White (`#FFFFFF`) canvas, Charcoal (`#1C1D20`) neo-grotesque `DM Sans` typography, hairline horizontal rules, and disciplined Electric Blue (`#455CE9`) reserved strictly for the vertical timeline progress beam, active milestone nodes, current-role dot, and primary magnetic actions.

### Live Reference Insights Applied

- **Dennis Snellenberg (`/about`, `/work`, `/contact`)**: Pure White surface with Charcoal header nav, oversized display headings, generous vertical cadence, and circular Electric Blue closing magnetic CTA.
- **Aceternity UI Timeline (`https://ui.aceternity.com/components/timeline`, proprietary Aceternity License — visual inspiration only)**: Continuous 2px vertical progress beam synced to scroll; explicitly avoided Aceternity's broken mobile sticky dots (our mobile nodes stay anchored beside each date eyebrow), raw emoji bullets, and duplicate `alt` attributes.
- **Brittany Chiang (`https://www.brittanychiang.com/#experience`)**: High-scannability role hierarchy (`period → company/role → concise summary → compact technology chips → resume action`), explicit `(opens in a new tab)` link context; explicitly avoided low-contrast slate dates and stale scrollspy state.

---

## 2. Colour & Surface Discipline

| Role                 | Token / Hex                        | Usage                                                                                                                                                                       |
| -------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canvas               | `#FFFFFF` (`data-surface="light"`) | Full `/experience` page surface                                                                                                                                             |
| Primary Ink          | `#1C1D20`                          | Hero `H1`, role titles, periods, company names, responsibility copy                                                                                                         |
| Muted Editorial Ink  | `#66686B`                          | Eyebrow (`PROFESSIONAL EXPERIENCE`), durations, industries, summaries, inactive career index links (**5.55:1 AA**)                                                          |
| Electric Blue Accent | `#455CE9`                          | Hero period dot, parametric wireframe mark, vertical timeline progress beam, active/passed milestone markers, active Career Index left rule, current-role dot, magnetic CTA |
| Hairlines            | `#D8D8D8` (`--surface-border`)     | Hero separator, timeline neutral rail, contribution/project row dividers, outlined technology chip borders                                                                  |

No corporate gradients, glassmorphism, neon beams, card boxes, or random company-coloured backgrounds are used.

---

## 3. Page Composition & Section Rhythm

1. **Global Navigation**: `ROUTE_NAVIGATION_APPEARANCE["/experience"] = "light"` — Charcoal navigation ink from frame 0; primary desktop header stays strictly `© Code by Sumit | Work | About | Contact` while `/experience` is discoverable via the navigation drawer, footer, and `/about`.
2. **Oversized Editorial Hero (`ExperienceHero`)**: `PROFESSIONAL EXPERIENCE` eyebrow + oversized `Experience.` `<h1>` (`clamp(3rem, 10.3vw, 10rem)` desktop, `13.2vw` mobile) + static monochrome-blue SVG wireframe ribbon (`ExperienceMark`, zero canvas/WebGL) + concise verified positioning intro + optional `ExperienceOverview` metrics strip (rendered strictly when `roles.length >= 2` AND either `total` or `organizationCount >= 2` is verified) + full-width `scaleX` horizontal hairline.
3. **Vertical Career Timeline (`ProfessionalExperienceTimeline`)**:
   - **Desktop (`>= 1200px`, `>= 3` roles)**: 3-zone editorial layout — sticky left `CAREER INDEX` (`18%`, year labels + company + role title) → sticky middle `.experience-metadata` (`23%`, tabular date range, optional `• CURRENT ROLE` dot, duration, employment type) → 2px vertical track + circular nodes → right `.experience-role` narrative column (`max-width: 48rem`).
   - **Desktop (`768px–1199px`)**: Sticky metadata + track + narrative column (sidebar omitted to keep `65ch` prose comfortable).
   - **Mobile (`320px–767px`)**: Left 2px hairline rail (`0.75rem`) with inline milestone dot aligned beside the date eyebrow, stacking cleanly into company identity, role title, summary, responsibilities, and native disclosure.
4. **Honest Empty-History Fallback (`SelectedProjects`)**: While `0` verified employers/roles are published in `src/data/experience.ts`, `/experience` renders zero empty timeline shells or invented stats—transitioning cleanly into `SELECTED PROJECTS` (`StaffSphere`, `Relay`, `Property25`, explicitly without implying employment) and `Let’s talk.` CTA (`Get in touch`).
5. **About Experience Preview (`AboutExperiencePreview`)**: Compact `35% / 65%` editorial preview mounted on `/about` (`EXPERIENCE` eyebrow + `Selected roles.` + concise supporting intro + up to 3 featured roles with concise summaries + `View experience` action), automatically omitted while `0` roles are published.

---

## 4. Visual Audit Refinements Completed

1. Made `.experience-metadata` `position: sticky; top: 3rem` on desktop (`>= 768px` and `min-height: 35rem`) so expanding long role details keeps dates/duration/current-role anchored rather than leaving an empty vertical channel.
2. Replaced bottom border on `.experience-details .experience-project` with `border-top` to eliminate double horizontal hairlines above the `<article>` separator.
3. Upgraded plain middle-dot technologies to crisp minimal outlined editorial pills (`.experience-tech-list`).
4. Raised `Responsibilities` `<Reveal>` trigger to `start="top 98%"` so tall mobile entries never pause at low opacity during scroll or viewport resize.
5. Added `suppressHydrationWarning` to native fragment-expandable `<details>` eliminating Chrome's pre-hydration `open=""` mismatch on cold `#details-experience-...` URLs.

---

## 5. Academic Foundation Cross-Reference (Prompt 24 Section 77)

[`ExperiencePage.tsx`](../src/components/experience/ExperiencePage.tsx) receives the primary verified `PublishedEducationRecord` (`getPublishedEducationRecords()[0]`) and renders a compact one-row `<aside class="exp-edu-reference">` directly above `ExperienceConclusion` (`Academic foundation · B.Tech in Artificial Intelligence and Machine Learning · Guru Gobind Singh Indraprastha University · Batch of 2027` → `Education on About ↗` targeting `/about#education`)—connecting academic and professional context cleanly without duplicating the Education section inside `/experience`.

---

## Prompt 25 Phase 5 Consistency Audit

- Verified `/experience` alongside `/about` and `/resume` during the Phase 5 audit: identical verified name (`Sumit Thakur`), role (`Software Engineer & Creative Developer`), location (`Delhi NCR, India`), focus (`Full-Stack, AI & Automation, SaaS`), and academic foundation (`B.Tech in Artificial Intelligence and Machine Learning`, `Guru Gobind Singh Indraprastha University`, `Batch of 2027`).
- Added `id="experience-preview"` and `data-about-surface-band="light"` to `AboutExperiencePreview.tsx` so future published career entries link accurately inside `AboutPageCoordinator`'s chapter navigation. Zero console errors or regressions observed on `/experience`.
