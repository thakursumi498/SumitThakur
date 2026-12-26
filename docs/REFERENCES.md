# Design & Engineering Reference Research

> Updated in **Prompt 02** following live desktop (`1440×900`) and mobile (`390×844`) browser inspection across all primary and secondary reference platforms.
> **Originality Rule:** All findings capture design principles, spatial ratios, motion physics, and UX ergonomics. No proprietary source code, copyrighted typography files, photography, or personal copy may ever be copied.

---

## 1. Access & Inspection Audit Log

| Platform                         | Target URL(s)                                                                                         | Access Status                                              | Notes & Observed Limitations                                                                                                                                                                                                                 |
| -------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dennis Snellenberg** (Primary) | `https://dennissnellenberg.com/`, `/work`, `/work/the-damai`, `/about`, `/contact`                    | **Inspected Live** (Desktop `1440×900` + Mobile `390×844`) | Full interactive DOM, computed CSS, preloader telemetry, hover previews, drawer, and mobile adaptation verified.                                                                                                                             |
| **Aceternity UI**                | `https://ui.aceternity.com/components` + 9 component pages + `/licence`                               | **Inspected Live**                                         | All 9 components loaded cleanly with demos, props, and license terms.                                                                                                                                                                        |
| **Magic UI**                     | `https://magicui.design/docs/components` + 8 component pages + GitHub license                         | **Inspected Live**                                         | All 8 components loaded cleanly; core library confirmed MIT License.                                                                                                                                                                         |
| **21st.dev**                     | `https://21st.dev/community/components` + 9 category indexes + 7 component pages                      | **Inspected Live (with copy quota)**                       | Live previews, metadata, and `Usage.tsx` are accessible, but direct source copy via the 21st.dev UI is capped by a free daily quota ("2 free copies left today"). License terms vary per community author and must be verified individually. |
| **DEV/STATION**                  | `https://www.dev-station.dev/portfolios/category/fullstack` + 3 listings                              | **Inspected Live**                                         | Full-stack listings, scores, tech tags, and live links verified.                                                                                                                                                                             |
| **Awwwards**                     | `https://www.awwwards.com/websites/portfolio/`, `/websites/winner_category_portfolio/` + 3 SOTD pages | **Inspected Live**                                         | Verified Portfolio Honors (`AH`), `DEV`, and `SOTD` personal developer portfolios.                                                                                                                                                           |
| **Godly.website**                | `https://godly.website/` -> `https://recent.design/?ref=godly`                                        | **Redirected -> Inspected Live**                           | `godly.website` automatically redirects to `recent.design/?ref=godly` (`https://recent.design/websites?category=portfolio`). Inspected 3 verified portfolio listings there with no login/CAPTCHA barrier.                                    |
| **Land-book**                    | `https://land-book.com/design/portfolio` + 3 detail pages                                             | **Inspected Live (partial Pro gate)**                      | Desktop full-height screenshots and outbound links loaded cleanly after dismissing cookie banner; mobile full-scroll screenshots and board saves are Pro-gated.                                                                              |

---

## 2. Primary Reference Deep Analysis — `dennissnellenberg.com`

### 2.1 Empirical Visual & Timing Measurements (Desktop `1440×900` & Mobile `390×844`)

1. **Initial Preloader & Multilingual Greeting Sequence (`/`)**
   - **Surface & Type**: Full-viewport `#141517` background, centered white (`#FFFFFF`) greeting text at `54px`, weight `450`.
   - **Observed Cadence**: Opens with `"Hello"` held ~`950ms` (`137ms` -> `1088ms`) so the eye registers the entrance calmly, then cycles rapidly at ~`150ms` intervals through multilingual greetings (`Bonjour`, `स्वागत हे`, `Ciao`, `Olá`, `おい`, `Hallå`, `Guten tag`, `Hallo`), holding the final word ~`367ms` before launching a curved upward curtain exit (`2521ms` -> `3054ms`, ~`533ms` wipe) as the hero rises beneath it.
   - **Why It Feels Premium**: Asymmetric pacing (slow first word -> brisk rhythmic sweep -> decisive curved exit) feels intentional rather than mechanical.
   - **Our Adaptation**: Implement session-gated (`sessionStorage`) replay prevention and instant skip under `prefers-reduced-motion: reduce`. Include English and Hindi (`नमस्ते`) alongside international greetings authentic to Sumit Thakur's Delhi NCR + global positioning.

2. **Fullscreen Hero Composition (`/`)**
   - **Surface & Scale**: Neutral Grey (`#999D9E`) canvas spanning `115vh` (~`1035px` on `1440×900`), framing a center-cropped editorial portrait behind the giant white horizontal name marquee (`216px` desktop, line-height `1.0`, `144px` on `390px` mobile).
   - **Spatial Hierarchy**:
     - Minimal transparent top navigation bar (`91px` height, `#1C1D20` ink on light/grey hero): brand credit left (`© ...`), inline text links right (`Work`, `About`, `Contact`) with magnetic hover pull and centered dot indicator.
     - Left-edge pill hanger (`257×104px` on desktop) housing location text + rotating wireframe globe; collapses on `390px` mobile to a compact corner globe badge (`96×96px`).
     - Right-mid designation block (`33.12px` desktop, `24.8px` mobile) with diagonal arrow-down-right cue.
   - **Mobile Reflow (`390×844`)**: Inline links collapse into a `"• Menu"` trigger; portrait dominates vertical space; oversized marquee shifts above the designation; hover-dependent chrome disappears.

3. **Personal Introduction (`/`)**
   - Clean light surface (`#FFFFFF`) with generous vertical breathing room (`189px` top padding on `1440px`), asymmetric 2-column split: left editorial statement (`33.12px`, `lh 1.45`) paired with a concise supporting paragraph on the right and a `173×173px` circular magnetic `#1C1D20` button (`144×144px` mobile) that fills with Electric Blue (`#455CE9`) on hover.

4. **Selected Work & Floating Cursor Preview (`/`)**
   - Full-width tabular rows separated by `1px` hairlines (`rgba(28, 29, 32, 0.175)`).
   - Hovering a row triggers **two coordinated micro-movements**: the project title shifts subtly outward left while the category/services label shifts outward right and both mute slightly in opacity, creating spatial tension while a square floating matte-framed preview (`16:10` screenshot centered on a bespoke matte backdrop) tracks the cursor smoothly alongside a circular `#455CE9` `"View"` cursor pill.
   - Mobile (`390px`) cleanly disables hover rows (`display: none`) and renders static full-width square matte thumbnails with crisp title, hairline, and metadata underneath.

5. **Floating Circular Menu & Fullscreen Curved Drawer (Global)**
   - After scrolling past the hero threshold, a circular dark floating trigger with a crisp **two-line** horizontal icon (not a generic 3-line hamburger) scales into the top-right corner.
   - Clicking reveals a right-anchored `#1C1D20` slide-in drawer (`540px` wide on desktop, `100vw` on mobile) over a soft gradient backdrop scrim. Its left edge carries a curved SVG arc that flattens smoothly as the panel settles; inside sit an uppercase `10.4px` `"NAVIGATION"` eyebrow, oversized vertical route links with active dot indicators, and a bottom socials strip.

6. **Curved SVG Section & Page Transitions**
   - Light content transitions into the `#1C1D20` / `#141517` footer via a subtle convex curved boundary whose height flattens dynamically during scroll, synchronized with upward parallax on the footer content.
   - Route changes trigger a full-viewport curved dark overlay displaying the destination route name (`Work`, `About`, `Contact`, or Project title) before revealing the next page.

7. **Work Index & Case Study Rhythm (`/work`, `/work/the-damai`)**
   - `/work` opens with massive indented editorial display H1 (`88.2px`, `lh 1.065`), followed by pill category filters (`73px` tall, `border-radius: 9999px`) on the left and circular List/Grid toggles on the right.
   - Case studies alternate intentionally between: pure white display hero (`100.8px`) + 3-column uppercase metadata (`Role/Services | Architecture/Credits | Location & Year`) + circular `#455CE9` `"Live site"` CTA -> full-bleed hero media -> tinted neutral matte device mockup bands -> full-bleed visual breaks -> pure white 3-column mobile screen showcase -> dark `#1C1D20` `"Next case"` footer where a masked thumbnail rises upward from beneath a razor-thin hairline on hover.

8. **About Page (`/about`)**
   - Pure white editorial hero (`88.2px`) -> full-width hairline intersected on the right by a circular `#455CE9` sphere housing a rotating wireframe globe with subtle scroll parallax -> asymmetric portrait + narrative split -> Off-White / mist-grey (`#E9EAEB` -> our `#F1F1F1`) 3-column numbered capability section (`01`, `02`, `03`) -> recognition/experience band -> curved transition into dark footer.

9. **Contact Page (`/contact`)**
   - Full dark Charcoal (`#1C1D20`) canvas from top to bottom.
   - Oversized `"Let's start a project together"` (`88.2px`) paired with a circular personal portrait.
   - Asymmetric 2-column layout: left numbered form fields (`01`–`05`, separated by `rgba(255,255,255,0.2)` hairlines, with subtle label opacity shift on focus/input) ending in a hairline intersected by a `173×173px` circular `#455CE9` magnetic `"Send it!"` button; right column displays concise contact details, business/location info, and socials.
   - Footer collapses into a compact `79px` utility bar (Version, Local Time, Socials) rather than repeating `"Let's work together"`.

### 2.2 Accessibility & Engineering Improvements Over Primary Reference

Chrome DevTools inspection surfaced three concrete engineering issues on `dennissnellenberg.com` that our architecture will actively solve:

1. **Unsemantic View Toggles**: Desktop List/Grid view toggles on `/work` used generic `<div>` elements without ARIA roles, dropping them from the accessibility tree. **Fix**: Use semantic `<button type="button" aria-pressed={...} aria-label="...">` controls.
2. **Contact Form Accessibility Warnings**: DevTools reported 4 missing `autocomplete` attributes and 6 `<label for>` mismatches on `/contact`. **Fix**: Bind every numbered input cleanly with matching `id`/`htmlFor`, standard `autoComplete` tokens, and `aria-invalid`/`aria-describedby` Zod error feedback.
3. **Scroll Engine Resize Fragility**: Legacy Locomotive Scroll + jQuery + Barba.js caused resize recursion on dynamic viewport changes. **Fix**: Use `Lenis` driven by `gsap.ticker` inside Next.js App Router (already architected in Prompt 01).

---

## 3. Secondary Reference Portfolio Synthesis (12 Verified Portfolios)

Inspected directly inside the portfolio/fullstack categories of DEV/STATION, Awwwards, Recent.design (redirected from Godly.website), and Land-book:

| Platform                       | Portfolio / Creator             | Verified URL                                                                                                               | Primary Design / Interaction Takeaway for Sumit Thakur                                                                                                                                                                                            |
| ------------------------------ | ------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **DEV/STATION**                | Mike Lyndon Bigcas              | `https://www.dev-station.dev/portfolio/aecb8bfe-ea69-4e49-ace4-31e20b74f71e` (`https://mikedev.site/`)                     | High-contrast dark engineering hero with crisp availability status and high-performance Next.js motion balance.                                                                                                                                   |
| **DEV/STATION**                | Don Luigi Lao                   | `https://www.dev-station.dev/portfolio/e6cd9dd5-6981-47ee-8f10-a9ab49eefa5d` (`https://luigi-portfolio-delta.vercel.app/`) | Sans display + monospace technical metadata pairing, near-zero-GPU CSS details, and clean engineering polish.                                                                                                                                     |
| **DEV/STATION**                | Gabriel Paclibar                | `https://www.dev-station.dev/portfolio/c8719287-9e70-441e-a1c5-ca753f008b15` (`https://gabrielpaclibar.vercel.app/`)       | Oversized condensed personal name lockup paired with a pragmatic single-line engineering thesis and moody portrait contrast.                                                                                                                      |
| **Awwwards (SOTD · DEV · AH)** | Jesper Landberg                 | `https://www.awwwards.com/sites/jesper-landberg-4`                                                                         | Monochrome restraint (`#000`/`#FFF`) with fluid GSAP Home -> Project Detail and Project -> Project continuity transitions.                                                                                                                        |
| **Awwwards (SOTD · DEV · AH)** | AW Portfolio (Antoine Wodniack) | `https://www.awwwards.com/sites/aw-portfolio`                                                                              | Single bold accent over near-black editorial ground; expressive preloader, about scroll, and contact CTA hover polish.                                                                                                                            |
| **Awwwards (SOTD · DEV · AH)** | Elliott Mangham                 | `https://www.awwwards.com/sites/elliott-mangham`                                                                           | Ultra-scannable editorial dark pacing, scroll-revealed client/experience rows, and interactive project walkthrough video modals.                                                                                                                  |
| **Recent.design (from Godly)** | Harry Atkins                    | `https://recent.design/i/9b18jw0-harry-atkins`                                                                             | Quiet Swiss typographic index tables (experience, recognition, stack) with crisp counts and zero decorative bloat.                                                                                                                                |
| **Recent.design (from Godly)** | Dries Bos                       | `https://recent.design/i/lfwp3ys-dries-bros`                                                                               | Architectural spreadsheet-precision tabular work index (`year \| project \| domain \| action ->`) uniting engineering clarity with editorial elegance.                                                                                            |
| **Recent.design (from Godly)** | Shivam Sinha                    | `https://recent.design/i/74i0pf1-shivam-sinha`                                                                             | Whisper-quiet 3-column typographic top bar demonstrating extreme chrome restraint so central craft breathes.                                                                                                                                      |
| **Land-book**                  | Julien Pianetti                 | `https://land-book.com/websites/103343-julien-pianetti-independent-designer-webflow-developer-and-motion`                  | Asymmetrical intro rhythm, numbered hairline capability blocks (`01`, `02`, `03`), and breathable direct-email contact pacing.                                                                                                                    |
| **Land-book**                  | Damian Fejdasz                  | `https://land-book.com/websites/103145-damian-fejdasz-ai-native-product-designer`                                          | Alternating light/dark editorial chapters, structured project rows with narrative + verified impact slot + visual preview, and oversized dark footer wordmark. _(Note: Sumit's portfolio only renders impact metrics when factual and verified.)_ |
| **Land-book**                  | Sergey Borisov                  | `https://land-book.com/websites/103336-sergey-borisov-a-art-director-lead-brand-designer`                                  | Chronological editorial archive rhythm using bold typographic year markers as spatial separators.                                                                                                                                                 |

---

## 4. Secondary Component Library Research Summary (24 Verified Components)

Detailed per-component audit, license verification, customization requirements, and page/section mapping are documented in [COMPONENT_REFERENCES.md](./COMPONENT_REFERENCES.md):

- **Aceternity UI** (9 verified components under `/components`, Aceternity License)
- **Magic UI** (8 verified components under `/docs/components`, MIT License)
- **21st.dev** (7 shortlisted verified community components across categories; per-author licenses documented; note free-tier daily copy quota)
