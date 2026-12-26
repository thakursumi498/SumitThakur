# Page-Wise & Section-Wise Design Blueprint

> Status: **Locked Blueprint (Prompt 02)**. Defines exact structure, tonal surfaces, visual hierarchy, interactive behavior, and content requirements for every route in the application.

---

## 1. Global Chrome & Transitions (All Routes)

### 1.1 Top Editorial Navigation Bar

- **Reference**: Dennis Snellenberg top bar + Shivam Sinha extreme restraint.
- **Layout**: Transparent header (`~88px` height), adaptive ink (`#FFFFFF` on dark surfaces, `#1C1D20` on light/hero surfaces).
  - Left: Magnetic brand lockup (`© Sumit Thakur` with subtle hover text rotation/reveal).
  - Right (Desktop `>= 768px`): Clean inline magnetic links (`Work`, `About`, `Experience`, `Services`, `Contact`) with a centered `6px` active/hover dot indicator beneath the active route.
  - Right (Mobile `< 768px`): Compact `"• Menu"` trigger opening the fullscreen curved drawer.
- **Floating Circular Menu Trigger**: Appears smoothly via GSAP scale-in once scroll passes the hero fold (`~100px`), anchored top-right (`80×80px` desktop, `64×64px` mobile), `#1C1D20` circle with a crisp **two-line** horizontal icon that morphs into an `X` when open and floods `#455CE9` on hover.

### 1.2 Fullscreen Curved Navigation Overlay

- **Desktop**: Right-anchored `#1C1D20` drawer (`540px` wide) over a dimmed backdrop scrim; curved SVG left edge flattens organically on open (`0.8s power4.inOut`).
- **Mobile**: Full-viewport `100vw × 100dvh` panel.
- **Contents**: Uppercase tracked `"NAVIGATION"` eyebrow -> oversized vertical links (`Home`, `Work`, `About`, `Experience`, `Services`, `Resume`, `Contact`) with active dot indicator -> bottom hairline -> verified Social links (`GitHub`, `LinkedIn`, `X`, etc.). Keyboard focus-trapped with `Escape` dismissal.

### 1.3 Global Route Transition Overlay

- Curved dark `#141517` SVG curtain displaying the destination page title (e.g., `Work`, `StaffSphere`, `About`, `Contact`) before parting smoothly into the new route. Instant cross-cut under `prefers-reduced-motion`.

---

## 2. Homepage Blueprint (`/`) — 8 Sections

### SECTION 01 — Cinematic Preloader

- **Primary Reference**: Dennis Snellenberg Preloader.
- **Surface**: Fullscreen `#141517` (`z-index: var(--z-preloader)`).
- **Content**: Centered `54px` white greeting cycling smoothly through multilingual welcomes (`Hello`, `नमस्ते`, `Bonjour`, `Ciao`, `Olá`, `こんにちは`, `Guten Tag`, `Welcome`) with subtle leading dot.
- **Choreography**: First word holds ~`800ms`, subsequent words step at ~`140ms`, final greeting holds ~`300ms`, then curved bottom SVG curtain wipes upward (~`650ms`) revealing the Hero already settling into place.
- **Safeguards**: Stored in `sessionStorage` so it plays **once per session** on initial entry; skipped completely under `prefers-reduced-motion: reduce`.

### SECTION 02 — Fullscreen Hero

- **References**: Dennis Snellenberg Hero + Gabriel Paclibar / Mike Lyndon Bigcas editorial authority.
- **Surface**: Neutral Grey (`#999D9E`), `min-height: 100dvh` (`~105vh` desktop for gentle parallax overlap).
- **Composition**:
  - Top: Minimal transparent navigation bar (`Section 1.1`).
  - Center/Background: Full-viewport editorial portrait of Sumit Thakur (`object-cover object-top`, subtle GSAP vertical parallax on scroll). _(Until portrait photography is supplied, architect clean typed slot without fake AI faces.)_
  - Left Mid (Desktop): Rounded-right pill hanger anchored to left viewport edge (`#1C1D20` background, white text) reading `"Located in Delhi NCR, India"` with a softly rotating wireframe globe. On mobile (`< 768px`), compacts into a corner globe icon + concise location caption.
  - Right Mid: Subtle downward-right arrow + `"Software Engineer & Creative Developer"` (`clamp(1.5rem, 2.3vw, 2.25rem)`) + restrained availability indicator driven directly from `siteConfig.contact.availability` (with subtle `#455CE9` dot when active).
  - Bottom Foreground: Oversized continuous horizontal name marquee — **`Sumit Thakur — Sumit Thakur —`** (`clamp(4.5rem, 14vw, 13.5rem)`, pure `#FFFFFF`, `line-height: 1.0`, seamless infinite loop whose velocity/direction responds subtly to Lenis scroll delta).
- **Guardrail**: Name & portrait remain the undisputed visual center. Zero marketing CTA buttons, badges, or cluttered metrics inside the hero.

### SECTION 03 — Personal Introduction

- **References**: Dennis Snellenberg Home Intro + Land-book (Julien Pianetti) asymmetric pacing.
- **Surface**: Clean Off-White (`#F1F1F1`), generous vertical padding (`clamp(5rem, 11vw, 11rem)`).
- **Composition**: Asymmetric 12-column editorial grid:
  - Left (Cols 1–7): Large editorial statement (`clamp(1.75rem, 2.8vw, 2.65rem)`, `lh 1.3`, `#1C1D20`) communicating Sumit's core positioning _(draft thesis: "I don't just build websites. I build digital products, intelligent systems, and meaningful experiences.")_ animated via GSAP `SplitText` line-mask reveal on scroll.
  - Right (Cols 9–12): Concise 2–3 sentence supporting bio (Full-Stack Engineering, AI & Business Automation, SaaS architecture) + large circular magnetic **`About me`** button (`173×173px` desktop / `144×144px` mobile, `#1C1D20` -> `#455CE9` hover fill, subtle scroll parallax).

### SECTION 04 — Selected Work

- **References**: Dennis Snellenberg Work Section + Dries Bos precision index.
- **Surface**: Pure White (`#FFFFFF`).
- **Header**: Subtle uppercase monospace eyebrow `"SELECTED WORK"` with hairline divider.
- **Interactive Rows** (Desktop `>= 1024px`):
  - Full-width rows separated by animated `1px` hairlines (`scaleX` reveal on scroll) showcasing all 6 core projects:
    1. **StaffSphere** — Enterprise SaaS / HRMS
    2. **Relay** — AI & Automation / WhatsApp Platform
    3. **Property25** — Marketplace / Full-Stack
    4. **AI Voice Calling Agent** — Conversational AI & Calling Automation
    5. **Portmic** — Service & Booking Platform
    6. **Oops We Did It** — Technology & Digital Solutions Brand
  - **Hover Interaction**: Project name shifts smoothly left (`-14px`), category shifts right (`+14px`), ink softens slightly, while a cursor-following `400×360px` matte-framed preview window smoothly switches screenshots (vertically sliding track inside the floating frame) alongside a circular `#455CE9` `"View"` cursor badge.
- **Mobile & Touch (`< 1024px`)**: Hover modal disabled; renders clean editorial single/two-column static project previews with matte frame, project title, hairline rule, category, and year/status.
- **Bottom CTA**: Centered magnetic pill button **`More work`** with superscript project count linking to `/work`.
- **Media Guardrail**: Uses verified real project screenshots once supplied in `/public/images/projects/`. Never renders fake generated screenshots as live products.

### SECTION 05 — Product Showcase

- **References**: Awwwards (Jesper Landberg, Elliott Mangham) + 21st.dev (`Morph Gallery` editorial framing) + Aceternity UI (`Container Scroll` restrained framing).
- **Surface**: Alternating Off-White (`#F1F1F1`) with generous vertical rhythm.
- **Composition**: Large, unhurried alternating asymmetric product showcases (2-column / 60-40 editorial splits, NEVER repetitive small card grids):
  - Highlights flagship software products (e.g., StaffSphere desktop dashboard + Relay/Portmic mobile flows) inside razor-thin Charcoal editorial browser/mobile frames on neutral matte backdrops.
  - Scroll-triggered `clip-path` + scale (`1.08 -> 1.0`) image reveals paired with gentle vertical parallax (`±35px`).
  - Direct editorial case study links (`Explore Case Study ->`) and optional walkthrough video preview modal when demo videos are provided.

### SECTION 06 — Technical Expertise

- **References**: Magic UI (`Marquee`) + 21st.dev (`Toolchain Marquee` accessible pause control) + Julien Pianetti numbered pillars.
- **Surface**: Pure White (`#FFFFFF`).
- **Composition**:
  1. **Controlled Technology Marquee**: Two subtle opposite-direction monochrome rows of crisp SVG technology marks + labels with `pauseOnHover` and an explicit accessible **Pause / Play** button (WCAG 2.1 SC 2.2.2).
  2. **Categorized Expertise Ledger** (5 clean editorial rows/columns with hairline borders — ZERO skill percentage bars):
     - `01` **Frontend**
     - `02` **Backend**
     - `03` **AI & Automation**
     - `04` **Databases**
     - `05` **Cloud & Deployment**

### SECTION 07 — Professional Experience

- **References**: Aceternity UI (`Timeline` adapted with Electric Blue `#455CE9` progress rail) + 21st.dev (`Experience Timeline`) + Harry Atkins Swiss tabular restraint.
- **Surface**: Off-White (`#F1F1F1`).
- **Composition**: Minimal chronological timeline with sticky left year/period rail (`desktop`), a `1px` vertical track that fills smoothly downward in Electric Blue (`#455CE9`) tied to GSAP ScrollTrigger progress, and clean right-column entries showing:
  - Organization / Venture name
  - Role / Position
  - Verified duration (strictly factual — draft markers preserved until Sumit supplies verified dates)
  - 2–3 concise architectural / impact descriptions (zero fabricated metrics)
- Footer link to full `/experience` page.

### SECTION 08 — Contact CTA & Editorial Footer

- **References**: Dennis Snellenberg Footer + 21st.dev (`Footer With Big Wordmark` optional subtle signature) + Land-book (Damian Fejdasz) availability strip.
- **Surface**: Curved flattening SVG bridge from `#F1F1F1` into Dark Charcoal (`#1C1D20`).
- **Composition**:
  - Top Band: Small circular portrait inline with oversized **`Let's work together`** display typography (`clamp(2.75rem, 6.2vw, 5.75rem)`).
  - Intersecting Hairline: Full-width `rgba(255,255,255,0.2)` rule intersected on the right by a `173×173px` circular magnetic Electric Blue (`#455CE9`) **`Get in touch`** button sliding slightly horizontally on scroll and navigating cleanly into `/contact`.
  - Direct Pill Actions: Rounded hairline pill links for verified Email and (only if approved) Phone/Booking channel.
  - Bottom Utility Bar: Copyright/Edition, live **Delhi NCR Local Time (`IST`)**, and verified Social links (`GitHub`, `LinkedIn`, `X`, etc.) with clean underline hover animations.

---

## 3. Work Page (`/work`) & Case Studies (`/work/[slug]`)

### 3.1 Work Index (`/work`)

- **Primary Reference**: `https://dennissnellenberg.com/work` + Dries Bos tabular view.
- **Surface**: Pure White (`#FFFFFF`) header and project listing -> Curved bridge into Dark Charcoal Footer.
- **Sections**:
  1. **Editorial Header**: Indented oversized H1 (e.g., `"Engineering digital products & intelligent systems"` — `clamp(2.5rem, 6.2vw, 5.5rem)`).
  2. **Filter & View Control Bar**:
     - Left: Magnetic pill filter buttons with superscript counts — **`All`**, **`Full-Stack`**, **`AI & Automation`**, **`SaaS`**, **`Web Development`** — dynamically computed from typed project data (`src/data/projects.ts` taxonomy will support primary + filterable category tags in the Work prompt).
     - Right (Desktop `>= 1024px`): Accessible circular `<button aria-pressed>` **List View** and **Grid View** toggles (fixing the primary reference's `<div>` accessibility gap).
  3. **Project Index**:
     - **List View**: 4-column uppercase hairline header (`Project | Category | Role / Stack | Status / Year`) + large interactive rows with cursor-following matte preview.
     - **Grid View** (and automatic Mobile layout): Spacious 2-column (1-column on mobile) editorial matte tiles with `aspect-[4/3]` media frame, crisp title, hairline divider, category, and year.
     - Smooth GSAP transition (`opacity` + `y` / `Flip`) when filtering categories or switching List <-> Grid.

### 3.2 Individual Case Study (`/work/[slug]`)

- **Primary Reference**: `dennissnellenberg.com/work/[case]` + Awwwards (Jesper Landberg, Elliott Mangham).
- **Goal**: Reads like an international digital product case study — never a college project report.
- **Section Flow**:
  1. **Cinematic Project Hero (`#FFFFFF`)**: Back link -> massive project title (`clamp(2.75rem, 7vw, 6.25rem)`) -> 3-column metadata row (`My Role`, `Category & Tech Stack`, `Status & Year`) + circular `#455CE9` magnetic **`Live site ↗`** CTA (rendered when verified live URL exists) and optional subtle **`GitHub ↗`** link (if public).
  2. **Hero Product Visual**: Full-bleed or generously framed verified hero screenshot/video with gentle parallax.
  3. **Overview, Problem Statement & Solution**: Asymmetric 12-column editorial narrative with strong reading measure (`max-w-[46rem]`).
  4. **Product Showcase Bands**: Alternating neutral matte (`#F1F1F1` / tinted neutral) desktop browser mockups, full-bleed detail frames, and a pure white multi-column mobile preview strip.
  5. **Architecture Overview & Major Features**: Crisp editorial engineering breakdown (system architecture notes, key technical decisions, challenges solved, and modular feature index — strictly factual).
  6. **Verified Outcomes** _(rendered conditionally ONLY when real, verifiable results exist)_.
  7. **Next Project Transition Footer (`#1C1D20`)**: Centered `"NEXT CASE"` eyebrow -> oversized next project title -> masked thumbnail rising smoothly from beneath a hairline on hover -> `"All work"` pill link.

---

## 4. About Page (`/about`)

- **Primary Reference**: `https://dennissnellenberg.com/about` + Land-book (Julien Pianetti) + Recent.design (Harry Atkins).
- **Section Flow**:
  1. **Editorial Header (`#FFFFFF`)**: Oversized statement headline -> full-width hairline intersected by a circular `#455CE9` rotating globe motif with scroll-linked horizontal shift.
  2. **Portrait & Personal Journey (`#FFFFFF`)**: Asymmetric 5/7 split — concise narrative on Sumit's journey across software engineering, AI automation, and entrepreneurship alongside a large editorial portrait with subtle parallax crop.
  3. **Professional Philosophy (`#F1F1F1`)**: Three concise numbered principles (`01 Engineering Rigor`, `02 Product & AI Thinking`, `03 Creative Craft`) in a breathable 3-column editorial strip.
  4. **Education & Work Experience Summary (`#FFFFFF`)**: Clean Swiss tabular ledger showcasing verified **B.Tech in Artificial Intelligence and Machine Learning — Guru Gobind Singh Indraprastha University (Batch of 2027)** alongside verified experience summary linking to `/experience`.
  5. **Entrepreneurial Journey, Open Source & Community (`#F1F1F1`)**: Structured editorial sections covering product-building / **Oops We Did It** and conditionally rendered Open-Source / Community Leadership rows _(populated strictly with verified contributions — zero invented achievements)_.
  6. **Technical Expertise Overview (`#FFFFFF`)**: Condensed capability matrix linking to `/services` and `/work`.
  7. **Curved Bridge -> Dark Charcoal Contact CTA Footer (`#1C1D20`)**.

---

## 5. Contact Page (`/contact`) — Major Design Priority

- **Primary Reference**: `https://dennissnellenberg.com/contact` + 21st.dev (`Contact Card` clean structure adapted to editorial underlines).
- **Surface**: Full Dark Charcoal (`#1C1D20`) from header to utility footer.
- **Section Flow**:
  1. **Hero Header**: Asymmetric top row pairing oversized **`Let's start a project together`** (`clamp(2.75rem, 6.2vw, 5.5rem)`) on the left with a circular personal portrait (`~88–104px`) + directional down-right cue on the right.
  2. **Main 2-Column Editorial Grid** (Left 8 cols: Form; Right 4 cols: Contact Info):
     - **Left — Numbered Enquiry Form** (React Hook Form + Zod + `/api/contact` + Resend):
       Each field sits between `1px` `rgba(255,255,255,0.2)` hairlines with an animated Electric Blue (`#455CE9`) bottom focus line, subtle label opacity transition when filled (`1.0 -> 0.55`), accessible `<label htmlFor>`, proper `autoComplete`, and crisp `aria-describedby` error feedback:
       - `01` **What's your name?** _(required, `autoComplete="name"`)_
       - `02` **What's your email?** _(required, `autoComplete="email"`)_
       - `03` **What's your organization?** _(optional, `autoComplete="organization"`)_
       - `04` **What services are you looking for?** _(required — e.g., Full-Stack, SaaS, AI Automation, Website, Advisory)_
       - `05` **Tell me about your project.** _(required multiline textarea)_
       - `06` **Estimated budget** _(optional — restrained editorial select/input)_
       - **Submit Area**: Final hairline intersected on the right by a `173×173px` circular magnetic Electric Blue (`#455CE9`) **`Send it!`** button with accessible loading, confirmed success state, and graceful fallback error banner.
     - **Right — Contact & Location Information**:
       - `CONTACT DETAILS`: Verified professional email (`mailto:` once supplied), Phone _(rendered ONLY if explicitly approved for public display)_.
       - `LOCATION & TIME`: `Delhi NCR, India` + live `Asia/Kolkata (IST)` clock.
       - `SOCIALS`: Verified `LinkedIn`, `GitHub`, and other approved professional profile links (zero invented handles).
  3. **Compact Dark Utility Footer (`~80px`)**: Version/Copyright, Local Time (`IST`), Socials — avoids duplicating the large `"Let's work together"` CTA already present at the top of `/contact`.

---

## 6. Experience (`/experience`), Services (`/services`) & Resume (`/resume`)

### 6.1 Experience Page (`/experience`)

- **Surface Alternation**: `#FFFFFF` editorial header -> `#F1F1F1` chronological timeline with `#455CE9` scroll rail -> `#FFFFFF` Leadership, Open-Source & Technical Contributions ledger -> Dark Charcoal Footer.
- **Structure**: Strict factual career timeline displaying verified organizations, positions, durations, role scope, technologies used, and verified leadership/professional contributions. Editable draft safeguards remain visible until verified entries are supplied.

### 6.2 Services Page (`/services`)

- **Surface Alternation**: `#1C1D20` bold editorial header -> `#FFFFFF` numbered editorial service index (`01`–`08`) -> `#F1F1F1` engagement process (`Discovery -> Architecture -> Build -> Ship`) -> Dark Charcoal Footer.
- **8 Required Service Offerings** (minimal, high-impact copy with oversized typography and subtle expandable/hoverable scope detail — zero card grids):
  - `01` **Full-Stack Software Development**
  - `02` **Custom SaaS Development**
  - `03` **Artificial Intelligence Solutions**
  - `04` **WhatsApp Automation**
  - `05` **AI Voice Calling Systems**
  - `06` **CRM and ERP Development**
  - `07` **Creative Website Development**
  - `08` **API Integrations**
    _(Architecture alignment note: `src/data/services.ts` will be expanded from its 3 Prompt 01 starter stubs to all 8 offerings during the Services prompt.)_

### 6.3 Resume Page (`/resume`)

- **Surface Alternation**: `#FFFFFF` editorial header + primary actions -> `#F1F1F1` structured scannable web resume (Summary, Verified Experience, Education — B.Tech AIML @ GGSIPU Batch of 2027, Core Capabilities, Selected Systems) -> Dark Charcoal Contact CTA Footer.
- **PDF Viewing & Download**:
  - Conditionally mounts an accessible embedded PDF viewer (`<object>`/`<iframe>` with fallback link) and circular magnetic **`Download PDF`** button **only when** `siteConfig.resume.pdfPath.value` points to a real verified PDF in `/public/documents/`.
  - While no verified PDF is uploaded, displays an honest editorial status notice and direct link to `/contact` — **never publishes a fake or placeholder PDF as a real resume**.
