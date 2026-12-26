# Responsive Design Strategy

> Status: **Locked Blueprint (Prompt 02)**.
> **Principle**: Never simply shrink desktop compositions onto small screens. Every breakpoint class receives intentional layout geometry, typographic proportion, navigation ergonomics, and touch-appropriate interaction substitutes.

---

## 1. Breakpoint-by-Breakpoint Layout Plan

| Breakpoint    | Device Tier                              | Container & Horizontal Gutter                                                                                                             | Grid Columns                                                   | Navigation & Menu                                                                                                                                   | Hero Composition                                                                                                                                                      | Selected Work & Work Archive                                                                                                   | Contact Form & Footer                                                                                                                                                            |
| ------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`320px`**   | Compact Mobile (SE / mini)               | Full width, `16px` gutter (`1rem`)                                                                                                        | 1 column                                                       | `© Sumit` left + `"• Menu"` right -> `100vw` drawer                                                                                                 | Portrait fills viewport; marquee `clamp(3.25rem, 16vw, 4rem)` above designation; compact globe corner icon                                                            | Single-column static square matte tiles (`aspect-[4/3]`); filter pills wrap/scroll horizontally; List/Grid toggle hidden       | Single column stacked: Heading + small avatar -> numbered fields `01`–`06` (`>= 48px` height) -> centered `136px` `"Send it!"` button -> details below -> stacked utility footer |
| **`375px`**   | Standard Mobile (iPhone mini/SE 3)       | Full width, `20px` gutter (`1.25rem`)                                                                                                     | 1 column                                                       | `© Sumit Thakur` + `"• Menu"` -> `100vw` drawer                                                                                                     | Editorial portrait crop + `~56–64px` marquee + clear designation/availability spacing                                                                                 | Single-column matte tiles with generous `48px` vertical cadence; clear category + title + hairline                             | Full-width underline inputs; `144px` circular `"Send it!"` CTA; contact details cleanly separated below                                                                          |
| **`390px`**   | Modern Mobile Baseline (iPhone 14/15/16) | Full width, `20px` gutter                                                                                                                 | 1 column                                                       | `© Sumit Thakur` + `"• Menu"` + floating `64px` circular menu after scroll                                                                          | Portrait maximizes height; oversized marquee (`~110–144px` flowing ticker) sits above role designation; location badge simplified to corner globe + Delhi NCR caption | Single-column matte project tiles; filter pills cleanly in compact horizontal strip; zero hover modals                         | Stacked form (`01`–`06`) + `144px` circular CTA + right column stacked cleanly beneath with IST local time                                                                       |
| **`430px`**   | Large Mobile (Pro Max / Plus)            | Full width, `24px` gutter (`1.5rem`)                                                                                                      | 1 column (2-col mini metadata)                                 | Same clean mobile header + `100vw` drawer                                                                                                           | Roomier portrait framing; slightly larger display typography                                                                                                          | Generous single-column project tiles; 2-column metadata pairs inside case studies                                              | Comfortable form spacing; 2-column compact utility footer row (Time / Socials)                                                                                                   |
| **`768px`**   | Tablet Portrait (iPad)                   | `100%`, `36px`–`44px` gutter                                                                                                              | 2-column / asymmetric 8+4                                      | Inline top links appear (`Work`, `About`, `Experience`, `Services`, `Contact`) + floating `72px` circular trigger on scroll -> `540px` right drawer | Left location pill hanger reappears in compact form; balanced portrait + right role block + fluid marquee                                                             | **2-column** editorial matte project grid (static previews on touch tablets); category filters inline                          | 2-column split begins (Form left 7 cols / Contact details right 5 cols) or clean stacked with wide measure; `156px` circular CTAs                                                |
| **`1024px`**  | Small Laptop / Tablet Landscape          | `max-w-[90rem]`, `48px` gutter                                                                                                            | 12-column editorial grid                                       | Full inline magnetic header + floating `80px` circular trigger + `540px` curved drawer                                                              | Full desktop hero balance: left location hanger, center portrait parallax, right designation + availability, bottom full-bleed marquee                                | **Desktop interactive Work rows activate** (when `pointer: fine`) with cursor-following matte preview & List/Grid view toggles | Full asymmetric 12-col editorial Contact (`8` form + `4` details), `173px` circular `"Send it!"` button intersecting hairline                                                    |
| **`1440px`**  | Primary Desktop Reference                | `max-w-[90rem]`, `64px`–`72px` gutter                                                                                                     | 12-column editorial grid                                       | Full magnetic nav (`~90px` bar) + `80px` circular trigger + `540px` curved SVG drawer                                                               | Flagship `105vh` composition matching audited proportions (`~190–216px` marquee, `173px` circular CTAs, `189px` editorial section rhythm)                             | Full-bleed tabular rows + `400×360px` floating matte preview + `#455CE9` `"View"` cursor + spacious 2-col Grid mode            | Signature dark Charcoal layout: `88px` display headline + circular portrait + wide numbered inputs + compact `80px` bottom bar                                                   |
| **`1920px`**  | Widescreen Desktop                       | `max-w-[100rem]` (`--container-wide`) for hero/work, `max-w-[90rem]` for editorial copy                                                   | 12-column editorial grid with capped reading measure (`46rem`) | Same crisp top chrome pinned within wide container                                                                                                  | Full-bleed background canvas & marquee span edge-to-edge while portrait & designation stay centered optically                                                         | Generous horizontal negative space; line lengths strictly capped so prose never stretches unreadable                           | Editorial proportions preserved cleanly via `clamp()` caps (display text stops growing smoothly around `144px–216px`)                                                            |
| **`2560px+`** | Ultrawide Screens                        | Outer section surfaces remain full-bleed edge-to-edge; inner grids locked to `--container-wide` (`1600px`) / `--container-max` (`1440px`) | 12-column centered layout                                      | Anchored cleanly inside `--container-wide` margins (never stranded at opposite edges of a 3440px monitor!)                                          | Full-bleed `#999D9E` ground + continuous marquee, portrait centered cleanly without excessive stretching                                                              | Project rows capped at `1600px` max width so eye scanning between project title (left) and category (right) never strains      | Form & contact details capped at `1440px` max container so inputs stay comfortable to scan                                                                                       |

---

## 2. Touch Device & Coarse Pointer Engineering Rules

Detected reliably using `(hover: hover) and (pointer: fine)` vs `(pointer: coarse)` — never fragile user-agent sniffing:

1. **Disable Custom Cursor Completely**: Do not mount custom cursor DOM or attach global `pointermove` listeners on touch devices.
2. **Replace Hover-Only Previews**: Selected Work and `/work` render static matte preview frames visibly inline on touch screens and `< 1024px` viewports; Next Case preview on Case Studies renders visibly without hover.
3. **Disable Unnecessary Magnetic Movement**: Circular CTAs (`About me`, `Get in touch`, `Send it!`) keep their iconic circular scale and crisp Electric Blue tap feedback without pointer-chase physics.
4. **Reduce / Disable Expensive Parallax**: Use `gsap.matchMedia()` so desktop-only `ScrollTrigger` parallax and curved footer scrub cleanly revert below `1024px`, keeping 60fps scrolling and preserving mobile battery.
5. **Preserve Native Touch Scrolling**: Configure Lenis with gentle touch behavior or disable smooth-wheel interception on coarse-pointer mobile devices (`syncTouch: false` — default in Lenis) so native iOS/Android inertial momentum and address-bar behavior feel 100% natural.
6. **Accessible Touch Targets**: Every button, nav link, filter pill, close button, and input satisfies `>= 44×44px` minimum tap target (`>= 48px` on Contact inputs).
7. **Zero-Animation Content Accessibility**: All text, links, case studies, project screenshots, and forms remain 100% legible, reachable, and functional if animations are disabled (`prefers-reduced-motion: reduce`) or before client hydration completes.

---

## 3. Prompt 03 Empirical Verification Notes (`320px` – `2560px`)

Verified live in Chromium across all 10 breakpoints (`320`, `375`, `390`, `430`, `768`, `1024`, `1280`, `1440`, `1920`, `2560`) via `/design-system`:

- **Zero Unintended Horizontal Overflow**: Global `body` does not apply blanket `overflow-x: hidden/clip`; only explicit `<FullBleed clipOverflow>` marquee tracks clip horizontal overflow. Zero page overflow confirmed across all 10 viewports.
- **Ultrawide Content Measure Fix**: `.layout-container` uses `max-width: calc(var(--container-width) + var(--container-padding) * 2)` so larger horizontal padding at `1920px` and `2560px` never narrows usable inner content below `1440px` (`90rem`).
- **Tailwind v4 Layering Invariant**: All custom rules in `layout.css`, `typography.css`, and `animations.css` are wrapped in `@layer components` so Tailwind utility overrides (`py-*`, `px-*`, responsive utilities) always take precedence cleanly.
- **Lighthouse Accessibility**: Verified **100/100** on both Desktop and Mobile (`320×700`) with zero contrast failures across all 5 contextual surfaces.

---

## 4. Prompt 11 Homepage Hero Responsive Verification (`320px` – `2560px` + Landscape)

Verified live in Chromium across all 12 viewport configurations (`320×700`, `375×812`, `390×844`, `430×932`, `844×390`, `768×1024`, `1024×768`, `1280×800`, `1440×720`, `1440×900`, `1920×1080`, `2560×1440`) plus `2x` DPR emulation:

- **3-Zone Desktop Activation (`>= 1024px`)**: Moving the 3-column side-by-side layout (`Location Hanger` left | `Portrait Arch` center | `Arrow + Designation` right) to `lg` (`1024px+`) with slim laptop arch widths (`clamp(21rem, 32vw, 27rem)` at `1024px–1279px`, expanding to `clamp(28rem, 35vw, 39rem)` at `1280px+` and `44rem` on ultrawide) preserves generous breathing room between the portrait vessel and flanking typography with zero overlap.
- **Unobstructed Tablet & Mobile Vertical Composition (`320px–1023px`)**: Keeps the centered portrait stage completely unobstructed across head/chest, renders the single authoritative `Sumit Thakur —` marquee across the lower foreground, and locks `Software Engineer` / `& Creative Developer` cleanly onto 2 intentional lines (`whitespace-nowrap` with `clamp(1.1875rem, 4.4vw, 1.625rem)`) paired with adaptive location presentation (`320px`: caption + globe, `375px–419px`: `Delhi NCR` + globe, `420px+` & `768px`: full `Delhi NCR, India` pill).
- **Short Landscape Phone Fit (`844×390`, `@media (max-height: 30rem)`)**: Unlayered height-constrained media rules in `src/styles/hero.css` keep the full hero within `100dvh` (`390px`) so Header, Portrait arch, Marquee, WCAG Pause button, 2-line Designation, and Location pill all render cleanly above the fold without clipping or horizontal overflow.
- **Verified Accessibility & CWV**: **100/100** Lighthouse Accessibility/Best Practices/SEO (Desktop & Mobile), **LCP `599 ms`**, **INP `46 ms`**, **CLS `0.00`**, and `0` console/hydration warnings.

---

## 5. Prompt 14 Editorial Personal Introduction Responsive Verification (`320px` – `2560px` + Landscape)

Verified live in Chromium across all 10+ viewport configurations (`320×700`, `375×812`, `390×844`, `430×932`, `844×390`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, `2560×1440`) plus live dynamic resize (`1440 -> 390 -> 1440`):

- **Desktop & Ultrawide (`1024px–2560px`)**: Bounded `84rem` (`1344px`) editorial container prevents edge-to-edge line stretching on `1920px` and `2560px`; asymmetric `1.92fr / 0.84fr` grid with fluid `68px–120px` gap holds the statement at **4 balanced lines** alongside optically top-aligned supporting copy and a `168px–180px` circular magnetic `About me` CTA.
- **Tablet Portrait (`768×1024`) & Mobile Landscape (`844×390`)**: Switches cleanly to a broad 4-line statement above an asymmetric horizontal row (supporting copy left + `148px` circular CTA right).
- **Mobile Portrait (`320px–430px`)**: Independent vertical stack with `padding-top: clamp(6rem, 18vw, 7.25rem)` and `scroll-margin-top: 1.5rem` ensuring ~48px clearance below the fixed top-right floating menu button on `375×812` and `430×932`, zero horizontal overflow (`0px` even at `320px`), and crisp `124px–136px` right-aligned circular CTA.
- **Dynamic SplitText Re-wrap**: Live `1440 -> 390 -> 1440` resize confirmed smooth `4 -> 5 -> 4` line re-splitting via GSAP `autoSplit` with zero stuck/hidden lines and zero descender clipping.
- **Verified Accessibility & CWV**: **100/100/100/100** Lighthouse (Desktop & Mobile), **LCP `299 ms`**, **INP `39 ms`**, **CLS `0.00`**, `0` console errors.

## Case-study endings

The editorial container, `minmax(0, 1fr)` heading column and bounded arrow keep long titles within the viewport. Titles wrap by word and can break an oversized unbroken word. Title size ranges from `clamp(2.75rem, 11vw, 4.75rem)` on small screens to `clamp(4.25rem, 10.4vw, 11.5rem)` from 768 px. The arrow stays at the heading's leading edge on small screens. Previous and All work remain side by side with wrapping previous text. A preview reserves a responsive 16:10 stage. From 1024 px, fine-pointer desktops can enhance it with scroll-driven expansion. Touch and reduced motion retain a stable full-size frame. [Responsive test evidence](./WORK_EXPERIENCE_AUDIT.md)

---

## 6. Prompt 21 About Page Responsive Verification (`320px` – `2560px` + Landscape & Short Desktop)

Verified live in Chrome across all 12 viewport configurations (`320×568`, `375×812`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, `2560×1440`, `844×390` mobile landscape, and `1440×720` short desktop) plus live `390 → 430` resize:

- **Desktop & Ultrawide (`1024px–2560px`)**: Bounded `84rem` editorial container matches `/work` and `/` margins cleanly up to `2560px`; `<h1>` wraps cleanly onto 2 lines at `1440px`, `156px` Electric Blue globe badge straddles the right side of the divider (`72px` wireframe SVG), and asymmetrical spreads (`35/65` portrait-backed in Section 39; `62/32` honest text-led on public `/about`) keep comfortable reading widths (`<= 54ch`).
- **Tablet (`768×1024`)**: Inline Charcoal desktop navigation activates, headline scales to `clamp(3rem, 7.5vw, 6rem)`, globe badge steps down to `120px` (`58px` SVG), and profile content stacks cleanly in single-column flow without cramped side-by-side prose.
- **Mobile (`320px–430px` + `844×390` landscape)**: Independent mobile spacing (`padding-top: clamp(7rem, 18vw, 9.25rem)`), `88px` globe badge (`44px` SVG) with explicit vertical divider clearance (`padding-bottom: 3.35rem`, `3.5rem` in simulated 390px frame) preventing any globe-to-text or globe-to-portrait overlap, `0px` horizontal overflow down to `320px`, zero hover-dependent controls, and `0px` mobile portrait parallax.

---

## 7. Prompt 22 Personal Biography Responsive Verification (`320px` – `2560px` + Landscape & Short Desktop)

Verified live in Chrome across all **12 viewports** (`320×568`, `375×812`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, `2560×1440`, `844×390` mobile landscape, and `1440×720` short desktop) with **`0px` horizontal overflow** at every single width:

- **Desktop & Ultrawide (`1024px–2560px`)**: Bounded `1440px` container (`biographyConfig.layout.maxWidthPx`), sticky left chapter navigation (`>= 3` chapters) pinned cleanly alongside the `65ch` editorial column, asymmetric `55/45` split spreads (`Variants B & C`), `60:40` / `65:35` offset image pairs (`Variant F`), full-bleed `#1C1D20` statement band positioned cleanly below the chapter stream, and `44px` overscan-safe parallax.
- **Tablet (`768px–1023px`)**: Sticky sidebar collapses automatically below `1024px` to preserve comfortable `65ch` reading width; `EditorialSplitLayout` stacks photography cleanly below narrative text in natural DOM order; parallax steps down to `22px`; compact native `<details>` `CHAPTERS (N)` disclosure renders above Chapter `01`.
- **Mobile (`320px–767px` + `844×390` landscape)**: Natural single-column editorial reading flow, responsive `clamp()` headings (`H2`/`H3`) with zero clipping down to `320px`, native `<details>` chapter jump menu with `180deg` chevron flip (`↓` → `↑`) that collapses on selection, stacked `EditorialImagePair` without vertical offset overlap, **`0px` mobile parallax**, and zero hover-dependent interactions.

---

## 8. Prompt 23 Professional Experience Responsive Verification (`320px` – `2560px` + Landscape & Short Desktop)

Verified live in Chrome across all **12 viewports** (`320×568`, `375×812`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, `2560×1440`, `844×390` landscape mobile, and `1440×720` short desktop) with **`0px` horizontal overflow** at every single breakpoint:

- **Desktop & Ultrawide (`1200px–2560px` + `1440×720` short desktop)**: Bounded `84rem` container (`1344px`), 3-column editorial career timeline (`18%` sticky `CAREER INDEX` with year labels → `23%` sticky `.experience-metadata` pinned while scrolling expanded details → `2px` vertical track & nodes → `48rem` role narrative with `65ch` prose measure), and `35% / 65%` `AboutExperiencePreview`. Short viewports (`max-height: 35rem`) cleanly unstick sidebars (`position: static`) so content never clips.
- **Tablet & Compact Desktop (`768px–1199px`, including `768×1024`, `1024×768`, and `844×390` landscape)**: Sticky `CAREER INDEX` hides automatically so the `23%` date column + vertical timeline rail + narrative column stay crisp and uncrowded; `AboutExperiencePreview` preserves clean 2-column scannability.
- **Mobile (`320px–767px`)**: Single-column editorial flow with a `2px` vertical rail at `0.75rem` left where every circular milestone dot aligns directly beside its entry's date eyebrow (zero dot detachment on scroll), full-width wrapping role titles (`clamp(1.65rem, 7.5vw, 2.75rem)`), zero low-opacity reveal stalls, crisp `320px` wrapping even for long titles (_"Interface Developer for Digital Collections and Community Archives"_), and zero hover-dependent disclosures.

---

## 9. Prompt 24 Education, Credentials Gallery & Viewer Responsive Verification (`320px` – `2560px`)

Verified live in Chrome across all **12 viewports** (`320×568`, `375×812`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`, `2560×1440`, `844×390` landscape mobile, and `1440×720` short desktop) with **`0px` horizontal overflow** everywhere:

- **Desktop & Ultrawide (`1024px–2560px`)**: Bounded `84rem` container (`1344px`), adaptive Education single spread (`26% / 74%`) or vertical animated timeline (`23%` metadata + `2px` rail + `48rem` body), 3-column Certifications gallery (`>= 1024px`), `35% / 65%` Awards split with `.awards-header .cred-section-heading` clamped to `clamp(2rem, 3.3vw, 3.6rem)` (clean 2-line wrap `"Milestones worth / remembering."` with zero mid-word break or orphaned punctuation), and fullscreen `CredentialViewer` centered at `max-width: min(92vw, 1140px)`.
- **Tablet (`768px–1023px` + `844×390` landscape)**: 2-column Certifications gallery, clean 2-column Education & Awards rows with `.award-row-year` pinned via `align-self: start; align-content: flex-start` (zero vertical stretch gap between year and placement badge).
- **Mobile (`320px–767px`)**: Single-column Education, 1-column Certifications gallery, stacked `320px` academic project links (`title` above `category`, zero mid-word split on `StaffSphere`), and dedicated mobile `CredentialViewer` safe-area layout (`max-height: 44dvh` stage + `36dvh` footer keeping Close, `01 / 06`, Copy, Zoom, Nav, and `Verify credential ↗` 100% unclipped on `390×844`).

---

## Prompt 25 Responsive Strategy (`320px–2560px`)

- Audited `/about` and `/design-system?section=personal` across all 12 viewports (`320×568`, `375×812`, `390×844`, `430×932`, `768×1024`, `844×390`, `1024×768`, `1280×800`, `1440×720`, `1440×900`, `1920×1080`, `2560×1440`).
- **Narrow Mobile (`320px`) Refinements**: Stacked `.pi-manifesto-row` and `.pi-interest-article` under `30rem`, tightened `.pi-value-trigger` columns (`1.5rem minmax(0, 1fr) 2rem`), scaled display typography smoothly (`clamp()`), wrapped `.pi-chapter-list` onto clean readable lines, and added `max-width: 100%; overflow-x: clip;` across all personal identity sections — verified `0px` visual horizontal overflow across all 12 viewports on both routes.
- **Desktop Sticky Clearance**: Reserved right-side padding on `.pi-chapter-bar-inner` for `FloatingMenuButton`, set `headerOffsetPx: 92`, `scroll-margin-top: 6rem`, and `.pi-values-header-col { top: 6.75rem }`.

---

## Prompt 26 Skills & Technology Explorer Responsive Verification (`320px–2560px`)

Verified live in Chrome across all **12 viewports** (`320×568`, `375×812`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×800`, `1440×720`, `1440×900`, `1920×1080`, `2560×1440`, and `844×390` landscape mobile) with **0px horizontal overflow** across both public `/skills` and `/design-system?section=skills`:

- **Desktop & Ultrawide (`1280px–2560px` + `1440×720`)**: Bounded `84rem` container prevents ultrawide card stretching; 4-column technology grid (`repeat(4, minmax(0, 1fr))`), inline filter toolbar + search + Grid/List switcher, side-docked `min(100vw, 34rem)` `TechnologyDetailsDrawer`, dark 2-column capability rows, and `SkillsConclusion`.
- **Tablet (`768px–1024px` + `844×390`)**: Wrapped category filter pills, full-width search bar when space tightens, 3-column grid at `>= 1024px` / 2-column at `768px`, clean touch targets (`>= 44px`).
- **Mobile (`320px–430px`)**: Clean single/2-column adaptive cards with zero clipped names or overlapping tiles, full-width mobile details sheet, readable stacked list rows, and zero hover-only content.

---

## Prompt 27 Interactive Technology Ecosystem Responsive Verification (`320px–2560px`)

Verified live in Chrome across all **12 viewports** (`320×568`, `375×812`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×800`, `1440×720`, `1440×900`, `1920×1080`, `2560×1440`, and `844×390` landscape) with **0px horizontal overflow** and **0 overlapping nodes or labels**:

- **Desktop & Ultrawide (`1280px–2560px` + `1440×720`)**: 2-column workspace (`Orbit` stage `~68%` + right `EcosystemInformationPanel` `360px`), single-row toolbar utilities, adaptive **3-ring** orbit (`<= 20` nodes) with generous center-disc clearance, and deterministic Connections category clusters.
- **Tablet & Compact Desktop (`768px–1024px` + `844×390`)**: Full-width stacked stage (`min-height: 31rem`) above information panel, adaptive **2-ring** orbit (`<= 14` nodes at `768px`, `16` at `1024px`) with `0` collisions.
- **Mobile (`320px–430px`)**: Defaults cleanly to accessible **List mode** (`1`-column cards + stacked full-width `EXPLORE BY PROJECT` / `CAPABILITY` selects with `0px` overflow down to `320×568`); tapping `Orbit` on `390×844` renders a spacious adaptive **1-ring** orbit (`<= 8` nodes) with `0` collisions or clipped labels.

---

## Prompt 28 — Services Responsive Matrix (`320px`–`2560px`)

- **Live-Verified 12-Viewport Sweep**: `320×568`, `375×812`, `390×844`, `430×932`, `768×1024`, `844×390` (landscape), `1024×768`, `1280×800`, `1440×720`, `1440×900`, `1920×1080`, `2560×1440`.
- **Breakpoint Adaptations (`src/styles/services.css`)**:
  - Mobile (`<= 767px`): Single-column hero, single-column `ServicesIntroduction`, full-width touch-friendly accordion rows (`>= 44px` triggers), stacked panel copy + showcase + related projects, single-column deliverables, `FloatingPreview` disabled (`hasFinePointer` / `isTouchDevice` guard), and canonical `.pi-conclusion-rule-row` clearance ensuring `"Get in touch"` never overlaps copy or menu controls even at `320×568`.
  - Tablet (`768px–1023px`): 2-column deliverables and 2-column related links grid.
  - Desktop (`>= 1024px`): 30/70 asymmetric `ServicesIntroduction`, 45/55 expanded panel split (`srv-panel-grid`), 4-column `ServicesContactTransition` related navigation grid, and max-width centered layout across `1920×1080` and `2560×1440`.

---

## Prompts 29–30 — Process & FAQ Responsive Strategy

- **Process Sticky Height Guard**: Native CSS `position: sticky` applies strictly under `@media (min-width: 64rem) and (min-height: 41.25rem)` so short laptops (`< 660px` tall), tablets, and phones never clip sticky navigation; `< 1024px` switches cleanly to a collapsible `<details>` stage directory and single-column diagram grids (`320px+`).
- **FAQ & Collaboration Breakpoints**: Desktop 35:65 split (`ServiceFAQSection`) and 4-column numbered rows (`CollaborationOpportunities`) collapse cleanly to single-column touch-friendly layouts (`>= 44px` triggers, wrapped filter pills, zero horizontal overflow) below `64rem` / `48rem`.
- **Verification Note**: CSS breakpoint rules and SSR views verified; live Chrome 12-viewport visual capture for Prompts 29–30 playgrounds awaits Chrome remote debugging `"Allow"` approval.
