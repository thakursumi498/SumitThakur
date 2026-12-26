# Creative Direction — Sumit Thakur

> Status: **Locked Blueprint (Prompt 02)**. All subsequent visual, layout, component, and animation prompts must strictly follow this creative direction.

---

## 1. Brand Essence & Positioning

**Brand Subject**: **Sumit Thakur**  
**Primary Positioning**: **Software Engineer & Creative Developer**  
**Location**: Delhi NCR, India (building globally)

**Additional Core Disciplines**:

- Full-Stack Engineering
- Artificial Intelligence
- Business Automation
- SaaS Product Development
- Creative Web Development
- Technology Entrepreneurship

**Draft Positioning Thesis** _(editable draft copy — subject to final owner refinement)_:

> _"I don't just build websites. I build digital products, intelligent systems, and meaningful experiences."_

**Audience & Communication Goal**:
Designed simultaneously for **technical recruiters, CTOs, startup founders, business owners, freelance clients, potential collaborators, and investors**.

The portfolio must communicate **senior-grade engineering rigor + international creative taste + product-building ownership**. Sumit's academic background (B.Tech in Artificial Intelligence & Machine Learning, Guru Gobind Singh Indraprastha University, Batch of 2027) is presented proudly as an authentic technical credential inside About/Experience/Resume — never as a "college student portfolio" framing.

---

## 2. Visual Identity & Art Direction

### 2.1 Mood & Character

**Cinematic · Editorial · Minimal · Confident · Creative · Sophisticated · International · Technically Impressive**

Think **Swiss editorial typography meets European creative studio craft meets real-world product engineering**. Every pixel earns its space through proportion, contrast, motion physics, and restraint.

### 2.2 Locked Color Palette & Surface Alternation

| Role                       | Token                                                  | Hex                   | Editorial Purpose                                                                                 |
| -------------------------- | ------------------------------------------------------ | --------------------- | ------------------------------------------------------------------------------------------------- |
| Primary Dark Canvas        | `--color-charcoal`                                     | `#1C1D20`             | Contact page, global CTA footer, navigation drawer, high-impact dark editorial bands              |
| Deep Black                 | `--color-deep-black`                                   | `#101113`             | Preloader canvas, route transition curtains, deep footer contrast                                 |
| Primary Light Canvas       | `--color-white`                                        | `#FFFFFF`             | Selected Work rows, Work index, Case Study hero & galleries, About intro                          |
| Secondary Light Canvas     | `--color-off-white`                                    | `#F1F1F1`             | Personal Introduction band, Services/Capabilities contrast strips, related project footers        |
| Hero Editorial Grey        | `--color-neutral-grey`                                 | `#999D9E`             | Fullscreen Hero canvas behind editorial portrait & oversized white marquee                        |
| Muted Dark Text            | `--color-muted-dark-text`                              | `#66686B`             | WCAG AA muted metadata & captions on `#FFFFFF` / `#F1F1F1`                                        |
| Muted Light Text           | `--color-muted-light-text`                             | `#B5B7BA`             | WCAG AAA muted copy on `#1C1D20` / `#101113`                                                      |
| Light / Dark Border Tokens | `--color-border-light-raw` / `--color-border-dark-raw` | `#D8D8D8` / `#38393C` | Crisp `1px` architectural rules across sections & forms                                           |
| Signature Accent           | `--color-electric-blue`                                | `#455CE9`             | Circular magnetic CTAs, active hover fills, custom cursor pill, timeline scroll line, focus rings |
| Accessible Accent Text     | `--color-accent-text`                                  | `#334BD3` / `#8496FF` | WCAG AA small accent indices & text links (light / dark surfaces) preserving Electric Blue hue    |

**Surface Rhythm Rule**:

- Pages breathe through **alternating dark (`#1C1D20` / `#101113`), hero grey (`#999D9E`), pure white (`#FFFFFF`), and off-white (`#F1F1F1`) sections** controlled exclusively via `[data-surface]`.
- **No light/dark theme toggle** will be introduced — surface polarity is an intentional art-direction tool.

### 2.3 Typographic Hierarchy

- **Single Primary Typeface**: `DM Sans` optical-size variable font (`axes: ["opsz"]`, loaded via `next/font/google`, SIL Open Font License) — selected over Inter, Manrope, and Geist for its Swiss low-contrast neo-grotesque geometry, native `450` display weight, and single-file performance. Fluid `clamp()` sizing spans `12px` uppercase metadata up to `clamp(4.75rem, 16vw, 19rem)` for clipped hero marquees.
- **Hierarchy Principle**: Typography and spatial composition act as the primary visual graphics — not boxes, cards, or illustrations.

### 2.4 Signature Tactile Motifs

1. **Oversized Horizontal Name Marquee**: Full-bleed `"Sumit Thakur —"` continuous marquee in the fullscreen hero that responds subtly to scroll direction.
2. **Circular Magnetic Action Buttons**: `173×173px` desktop (`144×144px` mobile) solid circles (`#1C1D20` on light surfaces, `#455CE9` on dark/accent CTAs) with spring-like magnetic pull, inner label counter-shift, and smooth bottom-up Electric Blue fill flood on hover.
3. **Curved Architectural Transitions**: Subtle SVG bezier arcs bridging preloader exit, full-screen navigation drawer edge, page-to-page curtains, and the light-to-dark footer boundary.
4. **Hairline Structure**: `1px` rules (`rgba(28, 29, 32, 0.14)` on light; `rgba(255, 255, 255, 0.18)` on dark) structure project rows, capability pillars, timeline nodes, and numbered contact inputs without heavy boxes.
5. **Floating Cursor Preview & Contextual Pill**: On desktop fine-pointer devices, hovering Selected Work rows reveals a crisp matte-framed `16:10` screenshot following pointer coordinates via GSAP `quickTo` alongside a circular `#455CE9` `"View"` indicator.

---

## 3. Explicit Visual Anti-Patterns (Forbidden)

Every future prompt must actively reject:

- Generic SaaS hero layouts ("Build 10x faster" + dual gradient buttons + floating mockup cards)
- Multi-color or decorative gradient backgrounds / mesh blobs
- Heavy glassmorphism cards or frosted translucent panels
- Neon cyberpunk / glowing card borders / particle starfields
- Repetitive small card grids or dashboard-style portfolio layouts
- Excessively rounded containers (pill/circular radii are reserved strictly for intentional magnetic buttons, filter pills, and small avatars)
- Percentage-based skill progress bars or star ratings
- Random floating icons, stock developer vectors, or AI-generated placeholder screenshots presented as real work

---

## 4. Design Decision Lock (Permanent Across Prompts 03–50)

1. **Primary Creative Reference Locked**: `dennissnellenberg.com` defines the foundational spatial rhythm, surface alternation, typographic scale, circular magnetic language, curved SVG transitions, Work list/preview pattern, and Contact page architecture.
2. **Secondary References Enhance — Never Dilute**: Shortlisted patterns from 21st.dev, Aceternity UI, Magic UI, Awwwards, Recent.design (Godly), Land-book, and DEV/STATION are customized into Sumit's `#1C1D20` / `#FFFFFF` / `#F1F1F1` / `#999D9E` / `#455CE9` system before integration. Never drop in unstyled library defaults.
3. **Single Coherent Aesthetic**: Never mix conflicting design languages across routes. `/`, `/work`, `/work/[slug]`, `/about`, `/experience`, `/services`, `/contact`, and `/resume` share one unified editorial identity.
4. **Factuality & Authenticity Lock**: Never fabricate project screenshots, client testimonials, employment dates, or performance metrics. Keep unverified content visibly flagged as editable drafts in typed data modules.
5. **Motion & Performance Discipline**: GSAP (`gsap`, `ScrollTrigger`, `SplitText`, `@gsap/react`) + `Lenis` (single RAF loop via `gsap.ticker`) remain the primary animation architecture; CSS handles lightweight hovers; `motion/react` is used selectively for shared-layout/presence transitions where clearly advantageous.
6. **Accessibility Non-Negotiable**: Fix every accessibility gap observed in references (semantic `<button aria-pressed>` view switchers, proper `<label htmlFor>` + `autoComplete` on Contact form, WCAG AA contrast, `prefers-reduced-motion` alternatives, and touch-first adaptations).
