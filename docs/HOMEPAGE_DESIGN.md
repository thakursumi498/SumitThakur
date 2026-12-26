# Homepage Design Specification (Prompt 11)

This document records the finalized visual direction, composition, typography, contrast engineering, and section handoff for **Sumit Thakur's** fullscreen cinematic homepage hero (`/`), inspired primarily by `https://dennissnellenberg.com/` and built as an original personal brand.

---

## 1. Visual Direction & Editorial Restraint

- **Primary Creative Reference**: `https://dennissnellenberg.com/` (fullscreen neutral-grey studio hero, flush left location hanger, right-mid diagonal arrow + designation, oversized foreground name marquee, transparent navigation).
- **Secondary References Verified**:
  - `https://magicui.design/docs/components/marquee` (MIT — continuous marquee pacing and WCAG pause considerations)
  - `https://ui.aceternity.com/components/text-generate-effect` (Aceternity License — editorial entrance rhythm)
  - `https://21st.dev/@cnippet-dev/components/m-vertical-cut-reveal-2` (motion inspiration for masked line reveals authored natively in GSAP)
  - `https://www.dev-station.dev/portfolio/c8719287-9e70-441e-a1c5-ca753f008b15` (Gabriel Paclibar — portrait contrast & editorial display authority)
  - `https://recent.design/i/74i0pf1-shivam-sinha` (Shivam Sinha — minimal typographic top chrome)
- **Strict Exclusions Enforced**: Zero hero cards, zero marketing paragraphs, zero rectangular CTA button clusters, zero floating tech badges, zero fake terminal animations, zero invented metrics or availability claims, and zero AI-generated human portraits.

---

## 2. Studio Neutral Grey Backdrop & Contrast Engineering

- **Brand Ground**: Built around the locked `#999D9E` Neutral Grey studio key light (`--color-neutral-grey`) centered behind the portrait over a `#74787B` monochromatic studio edge ground with an imperceptible top falloff (`rgba(28, 29, 32, 0.24)` -> `0%`).
- **Accessibility Guarantee**: Preserves the unmistakable Dennis Snellenberg monochromatic studio atmosphere while ensuring pure white navigation (`© Code by Sumit`, `Work`, `About`, `Contact`) passes **WCAG 2.1 AA (`>= 4.5:1`)** and large white designation/display typography passes **`>= 3.2:1`** — verified at **100/100 Lighthouse Accessibility** (`0` contrast failures) on both Desktop and Mobile.

---

## 3. Desktop, Tablet & Mobile Hero Composition

### Desktop (`>= 1024px`: `1024`, `1280`, `1440`, `1440×720`, `1920`, `2560`)

- **Top Chrome (`--z-header: 40`)**: Global `DesktopHeader` in `"grey-hero"` white ink mode (`© Code by Sumit` left; `Work`, `About`, `Contact` right).
- **Center Stage (`--z-decorative: 10`)**: Full-height centered `HeroPortrait` vessel anchored flush to `bottom: 0`, gracefully scaled at `1024px–1279px` (`clamp(21rem, 32vw, 27rem)`) and `1280px+` (`clamp(28rem, 35vw, 39rem)` up to `44rem` on ultrawide) so side elements maintain generous clean air.
- **Mid-Left (`--z-sticky: 30`)**: Flush-left `#1C1D20` rounded-right `LocationBadge variant="hanger"` (`200–220px × 84–96px`) displaying `"Located in"` / `"India"` visually (full `"Located in Delhi NCR, India"` for assistive tech) alongside a `#999D9E` sphere housing the orthographic 3D rotating `AnimatedGlobe` (`11s/rev`, `14°` axial tilt, restrained `1.85×` fine-pointer hover boost).
- **Mid-Right (`--z-sticky: 30`)**: Minimal `34px` diagonal white `HeroArrow` (`↘`, `aria-hidden="true"`, restrained `4px` hover nudge) above 2-line `Software Engineer` / `& Creative Developer` (`clamp(1.5rem, 2.05vw, 2.5rem)` at `lg`, `clamp(1.75rem, 2.35vw, 2.625rem)` at `xl+`), plus `HeroAvailability` (strictly hidden until verified in `siteConfig`).
- **Lower Foreground (`--z-preview: 20` / `30`)**: Monumental pure-white `Sumit Thakur —` horizontal marquee (`clamp(7.25rem, 17.5vw, 22.5rem)` desktop, `clamp(4.5rem, 20vw, 8.25rem)` mobile, `line-height: 0.94`, `letter-spacing: -0.038em`, calm `48 px/s` desktop / `34 px/s` mobile base drift with clamped `1.0×`–`2.5×` scroll-velocity acceleration and smooth direction reversal) paired with `HeroMotionControl` (`44×44px` circular `"Pause hero motion"` toggle coordinating marquee, 3D globe, and availability pulse together).
- **Typography Depth Decision (Prompt 12 Section 14)**: Standard pure-white foreground placement over the lower portrait torso is intentionally retained over a front/back split mask until an authentic transparent-cutout portrait of Sumit Thakur is supplied, ensuring maximum display dominance, crisp contrast, and zero duplicate text layers.

### Tablet Portrait (`768px–1023px`) & Mobile Portrait (`320px–767px`)

- Uses a dedicated unobstructed vertical composition so the centered portrait arch is never collided by floating side labels:
  1. Top navigation (`DesktopHeader` on `768px+`, `MobileHeader` on `< 768px`).
  2. Full-height centered portrait stage completely clear across head and chest.
  3. Oversized foreground `Sumit Thakur —` marquee (`clamp(4.25rem, 18.5vw, 7.25rem)` mobile, `clamp(6.75rem, 15.2vw, 13rem)` tablet) + accessible Pause/Play toggle.
  4. Clean bottom editorial bar (`HeroDesignation` left locked on **2 intentional lines** `Software Engineer` / `& Creative Developer`; `HeroLocation variant="compact"` right showing dark pill on `>= 768px`, full `Delhi NCR, India` on `>= 420px`, crisp `Delhi NCR` on `375px–419px`, and globe + readable `Delhi NCR, India` caption on `320px`).

### Mobile Landscape (`844×390`, `@media (max-height: 30rem)`)

- Dedicated unlayered height-constrained media rules keep `100dvh` framing so Header, centered slim Portrait arch, Marquee, Pause button, 2-line Designation, and Location pill all render cleanly above the `390px` fold with zero clipping.

---

## 4. Section 03 — Personal Introduction (`HomeIntroduction`, Prompt 14)

- **Hero-to-Introduction Transition**: Flows directly from `#999D9E` neutral grey hero onto crisp **Pure White (`#FFFFFF`)** in normal document order (zero pinning, zero artificial scroll delay, zero visual divider), then continues cleanly onto `#FFFFFF` for upcoming Section 04 (Selected Work, Prompt 15).
- **Desktop Asymmetry (`>= 1024px`)**: Centered `84rem` max-width container (`padding-top: clamp(8.75rem, 11.8vw, 12.25rem)`, `padding-bottom: clamp(7.5rem, 10.2vw, 10.75rem)`), 2-column CSS grid (`minmax(0, 1.92fr) minmax(17.5rem, 0.84fr)`, `column-gap: clamp(4.25rem, 7vw, 7.5rem)`):
  - **Left Column (~68%)**: Oversized 4-line DM Sans editorial statement (`clamp(2.125rem, 3.05vw, 3.5rem)`, weight `400`, `lh 1.27`, `-0.032em`, `#1C1D20`), zero forced `<br>` tags, optional section label omitted by default (`showSectionLabel: false`).
  - **Right Column (~28%)**: Optically top-aligned 35-word supporting paragraph (`17px–19px`, `lh 1.6`, `#66686B`), followed by generous vertical space and leftward editorial offset (`-8px` to `-28px`) framing the `168px`–`180px` circular magnetic `#1C1D20` **`About me`** CTA (curvilinear `#455CE9` hover fill + `52px` scrubbed scroll parallax + `/about` `TransitionLink`).
- **Tablet (`768px–1023px`)**: Broad full-width statement (`clamp(2.125rem, 4.1vw, 2.75rem)`) above an asymmetric horizontal row (supporting copy left + `148px` circular `About me` CTA right).
- **Mobile (`320px–767px`)**: Generous top clearance (`clamp(6rem, 18vw, 7.25rem)`, `scroll-margin-top: 1.5rem`) clearing the fixed top-right floating hamburger button cleanly (~48px air), vertical stack of statement (`clamp(1.6875rem, 6.1vw, 2.375rem)`) -> supporting copy -> right-aligned `124px` (`sm: 136px`) circular CTA.
- **Verified Live Audit**: **100/100/100/100** Lighthouse (Desktop & Mobile), **LCP `299ms`**, **INP `39ms`**, **CLS `0.00`**, `0px` horizontal overflow across `320px`–`2560px` + `844×390` landscape.

---

## 5. Section 04 — Editorial Selected Work & Homepage Composition Audit (Prompt 15)

- **Selected Work Composition**: Continues seamlessly on Pure White (`#FFFFFF`) immediately below `HomeIntroduction`, anchored by `RECENT WORK` (`12px`, `0.06em` tracking, `#66686B`), thin `1px` `#D8D8D8` horizontal dividers, 4 configuration-driven featured project rows (`StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`), a single shared portal-mounted `400×300px` floating matte preview with smooth vertical reel switching (`power3.inOut`) + weighted `0.45s` `quickTo` pointer follow, centered `84px` Electric Blue (`#455CE9`) `"View"` cursor (`0.16s` follow), and a centered magnetic curved-fill `More work ⁶` outline pill navigating to `/work`.
- **Responsive & Reduced-Motion Morph**: Strictly **1 `<TransitionLink>` per project** across all breakpoints — morphing cleanly from desktop fine-pointer horizontal rows (`>= 1024px`) to single-column (`320px–767px`) and 2-column (`768px–1023px`, touch/coarse pointers, and `prefers-reduced-motion`) visible `4:3` editorial thumbnail galleries.
- **Complete Homepage Composition Audit (Hero -> Introduction -> Selected Work -> Route Directory Scaffold)**: Verified full-page visual rhythm at `1440×900` (`#999D9E` neutral grey studio hero -> `#FFFFFF` spacious editorial introduction -> `#FFFFFF` monumental Selected Work rows -> `#F1F1F1` off-white scaffold), **100/100/100/100** Lighthouse (Desktop & Mobile), **LCP `500ms`**, **INP `31ms`**, **CLS `0.00`**, `0` console errors, `0` GSAP warnings, and `Lenis: 1`. See [PROJECT_SHOWCASE.md](./PROJECT_SHOWCASE.md).
