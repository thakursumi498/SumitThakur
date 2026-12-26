# Asset & Verified Content Requirements

> Status: **Prompt 02 Inventory**. Strictly separates **currently verified/present assets** from **missing assets required from Sumit Thakur**.
> **Zero-Fabrication Rule**: Never substitute AI-generated imagery for personal portraits or real project screenshots, never invent social handles or emails, and never upload a placeholder resume PDF.

---

## 1. Currently Verified & Present Assets / Data

| Category                     | Item                                                                                                                                                 | Location / Source                              | Status                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| **Brand Identity**           | Name (`Sumit Thakur`), Primary Role (`Software Engineer & Creative Developer`), Secondary Disciplines, Location (`Delhi NCR, India`, `Asia/Kolkata`) | `src/config/site.ts`                           | **Verified**                                                                                     |
| **Education**                | `B.Tech in Artificial Intelligence and Machine Learning`, `Guru Gobind Singh Indraprastha University`, `Batch of 2027`                               | `src/data/education.ts` & `src/config/site.ts` | **Verified**                                                                                     |
| **Project Identities**       | Core names & brief descriptions for **StaffSphere**, **Relay**, **Property25**, **AI Voice Calling Agent**, **Portmic**, **Oops We Did It**          | `src/data/projects.ts`                         | **Core identity verified** _(detailed case study content, URLs, roles, dates, stacks are draft)_ |
| **Dynamic Open Graph Image** | Programmatic 1200×630 Charcoal/White/Electric Blue editorial OG image                                                                                | `src/app/opengraph-image.tsx`                  | **Present** _(upgradeable later with verified portrait)_                                         |
| **Vector Favicon**           | Minimal `#1C1D20` + `#FFFFFF` + `#455CE9` `"ST"` SVG icon                                                                                            | `src/app/icon.svg`                             | **Present** _(add `apple-touch-icon` & PNG fallback in polish phase)_                            |
| **Typography**               | `DM Sans` + `IBM Plex Mono` loaded via `next/font/google` (SIL OFL)                                                                                  | `src/app/layout.tsx`                           | **Verified & Installed**                                                                         |

---

## 2. Missing Assets & Verified Information Needed from Sumit Thakur

### 2.1 Personal Portrait Photographs (`public/images/portraits/`)

- **Missing (Prompt 11 Hero Slot Ready)**:
  1. **Hero Editorial Portrait** (`public/images/portraits/hero-portrait.webp` or `.avif` — **Prompt 11 drop-in target**):
     - **Dimensions & Aspect**: Minimum `1800 × 2250 px` (`4:5` vertical portrait orientation, crisp on `2x` Retina displays).
     - **Composition & Crop**: Head-and-shoulders to mid-torso vertical framing with `~15%–20%` clean headroom above the crown (`desktopObjectPosition: "50% 18%"`, `mobileObjectPosition: "50% 15%"` pre-configured in `src/config/homepage.ts`) so the subject anchors cleanly to the bottom hero edge while keeping top navigation unobstructed and the lower torso cleanly behind the white `Sumit Thakur —` marquee.
     - **Lighting & Background**: Soft directional studio or natural window lighting with clean subject separation on a neutral mid-grey backdrop (`#999D9E` / `#85898C`) or transparent cutout (`WebP`/`AVIF` alpha) that blends seamlessly into `.hero-studio-backdrop`. Dark charcoal/neutral wardrobe maximizes contrast behind the pure white foreground marquee.
     - **Current Status**: Development-only architectural studio placeholder (`data-portrait-placeholder="development"`) is mounted in `HeroPortrait.tsx` (with graceful `onError` load-fallback verified in Section 30 and bottom overscan bleed ready for `-7.5%` upward scroll-out parallax); zero fictional or AI-generated portraits used.
  2. **About Page Editorial Portrait** (`about-portrait.webp` / `.jpg`, high-res editorial candid/studio vertical shot, min `1400×1800px`).
  3. **Circular Avatar Crop** (`avatar-circle.webp`, `400×400px` square tight head/shoulders crop for Contact Hero & Footer CTA).
- **Requirement**: Authentic photography of Sumit Thakur only — clean natural or studio lighting, neutral tones compatible with `#999D9E`, `#FFFFFF`, and `#1C1D20`.

### 2.2 Actual Project Screenshots (`public/images/projects/<slug>/`)

- **Prepared Folder Structure (Prompts 15–16)**: Directories created under `public/images/projects/` for all 6 projects (`staffsphere`, `relay`, `property25`, `ai-voice-calling-agent`, `portmic`, `oops-we-did-it`), wired to `PROJECT_ASSET_SPECS` in `src/config/projects.ts` and shared identically across Homepage Selected Work and the dedicated `/work` List & Grid archive.
- **Missing for ALL 6 core projects** (`staffsphere`, `relay`, `property25`, `ai-voice-calling-agent`, `portmic`, `oops-we-did-it`) plus any additional projects:
  - `thumbnail.webp` (`4:3`, `1200 × 900 px` WebP/AVIF — mobile/tablet & reduced-motion gallery tile)
  - `preview.webp` (`4:3`, `1200 × 900 px` WebP/AVIF — Selected Work desktop cursor-following floating preview)
  - `cover.webp` (`16:10` or `4:3`, min `1600×1000px` — Work Archive & Case Study lead visual)
  - `desktop-01.webp` .. `desktop-03.webp` (`16:10` / `16:9`, min `1920×1200px` — crisp browser captures for Case Study & Product Showcase)
  - `mobile-01.webp` .. `mobile-03.webp` (`9:19.5`, min `780×1688px` — for Case Study tri-column mobile showcase)
- **Strict Policy**: Until real screenshots are provided, `ProjectPreviewImage` and `ProjectThumbnail` render honest monochromatic architectural matte cards keyed to each project's `backgroundColor` (with automatic `onError` recovery and production-clean labels) — **never fake/AI-generated UI mockups masquerading as real screenshots**.

### 2.3 Project Demonstration Videos (`public/videos/`)

- **Missing (Optional / High Impact)**:
  - Short `10–25s` silent loop MP4/WebM screen recordings (`<= 4MB` compressed, `1080p`, H.264/VP9) for interactive products like **AI Voice Calling Agent**, **Relay**, **StaffSphere**, or **Portmic** (for optional walkthrough modals inspired by Elliott Mangham).
  - Poster frame image required for every video (`preload="none"` or `"metadata"` for performance).

### 2.4 Technology Logos (`public/icons/tech/` or inline monochrome SVG registry)

- **Missing**:
  - Curated set of crisp monochrome vector (`SVG`, `currentColor`) marks for Sumit's verified stack across **Frontend, Backend, AI & Automation, Databases, Cloud & Deployment** (to be finalized once Sumit confirms the exact verified stack list).

### 2.5 Resume PDF (`public/documents/`)

- **Missing**:
  - Verified up-to-date PDF resume (e.g. `public/documents/Sumit-Thakur-Resume.pdf`) + verified `lastUpdated` date in `src/config/site.ts`.
  - **Strict Policy**: `/resume` must NOT expose a fake or dummy PDF download link until the real PDF is provided.

### 2.6 Professional Social Links & Contact Details (`src/config/site.ts`)

- **Missing (all currently `null` / `draft`)**:
  - Verified public professional email address (`email`)
  - Optional phone number (**ONLY if Sumit explicitly approves public display**)
  - Verified **GitHub** profile URL
  - Verified **LinkedIn** profile URL
  - Verified **X (Twitter)** / **Instagram** / other professional URLs (only those intended for public portfolio display)
  - Verified availability status text (e.g., open to SWE roles / freelance engagements / advisory)
  - Verified Resend deployment credentials in `.env.local` (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `NEXT_PUBLIC_SITE_URL`)

### 2.7 Verified Project Metadata & Experience History (`src/data/projects.ts`, `src/data/experience.ts`)

- **Missing**:
  - For each of the 6 projects: confirmed role, build year/timeframe, verified tech stack, live public URL (if public), public GitHub URL (if public), problem/solution narrative, architecture highlights, and any factual verified results.
  - For Experience & About: verified employment/internship/freelance/entrepreneurial organizations, exact verified durations, responsibilities, and any verified open-source or community leadership contributions.

### 2.8 Favicon & Open Graph Production Polish (`src/app/` & `public/icons/`)

- **Present**: `src/app/icon.svg` and `src/app/opengraph-image.tsx`.
- **Missing for Production Launch**:
  - `src/app/apple-icon.png` (`180×180px`) and legacy `favicon.ico` (`32×32px`) for Safari/legacy browser parity.
  - Per-project dynamic Open Graph images (`src/app/work/[slug]/opengraph-image.tsx`) once verified cover images or finalized titles/categories are locked.
  - `manifest.webmanifest` (optional PWA/brand polish in Phase 6).

---

## Prompt 17 Case Study Media Asset Contract

Every canonical project in `src/content/projects/<slug>.ts` supports the full typed `ProjectAssets` schema (`src/types/case-study.ts`):

- **Required Dimensions & Alt Text**: Every `ProjectImageAsset` supplied in `assets` or media sections must provide positive finite `width`, `height`, and descriptive `alt` text (enforced by `validateProject()`).
- **Per-Project Case Study Slots (`public/images/projects/<slug>/`)**:
  - `cover.webp` (`1920 × 1080`, 16:9, LCP priority image for `ProjectCover`)
  - Optional `cover.mp4` + `cover-poster.webp` (`assets.coverVideo` — muted/accessible controls)
  - `thumbnail.webp` & `preview.webp` (`1200 × 900`, 4:3, Work Archive & Floating Preview)
  - Optional `desktop-*.webp` (`16:10`), `mobile-*.webp` (`4:5`), `gallery-*.webp`, and `architecture-*.webp`
- **Current Asset Status**: All 6 projects currently have `null` / `[]` media slots — zero synthetic or fabricated screenshots exist anywhere in `public/images/projects/`. Neutral charcoal editorial matte frames remain active until verified owner captures are provided and privacy-sanitized (see [PROJECT_CONTENT_INVENTORY.md](./PROJECT_CONTENT_INVENTORY.md)).

## Storytelling media associations

Use stable media IDs on approved project assets for features, workflow steps and development stages. Include real screenshots sized for the relevant device and video descriptions with captions or transcripts where applicable. Review alternative text, visible product data, account names, embedded metadata and disclosure approval before association. The [privacy guide](./PROJECT_CONTENT_PRIVACY.md) covers redaction. Prompt 19 found no approved project media for the six public records.

---

## Cinematic Media Assets (Prompt 18)

| Asset                    | Path                                                                       | Spec                                                      |
| ------------------------ | -------------------------------------------------------------------------- | --------------------------------------------------------- |
| Cover                    | `public/images/projects/<slug>/cover.webp`                                 | ≥1920×1080 (16:9) or natural ratio; LCP image             |
| Desktop / laptop screens | `desktop-NN.webp`                                                          | ≥1600 px wide, 16:10 preferred; readable UI text          |
| Mobile screens           | `mobile-NN.webp`                                                           | genuine portrait captures ≥780×1690, **distinct screens** |
| Tablet screens           | `tablet-NN.webp`                                                           | only if a real tablet UI exists (4:3 / 3:4)               |
| Gallery                  | `gallery-NN.webp`                                                          | 16:10, each image meaningfully different                  |
| Video                    | `public/videos/projects/<slug>/demo.mp4` (+ `poster.webp`, `captions.vtt`) | H.264 MP4, silent unless captioned; poster required       |

Quality: keep UI text legible (WebP quality ≥85, no upscaling); keep originals outside `public/`. Publication gate: redact keys, tokens, private URLs, customer data, phone numbers, emails and analytics **in the file itself** (never CSS blur). **Current status: no real project media exists for any of the six projects** — see [PROJECT_MEDIA_SYSTEM.md §6](./PROJECT_MEDIA_SYSTEM.md).

---

## About Page & Personal Branding Assets (Prompt 21)

| Asset                                     | Target Path                                                           | Specification                                                                                                      | Current Status                                                                                 |
| ----------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Primary About Portrait                    | `public/images/about/portrait.webp`                                   | `1600–2400px` longer edge, `4:5` / `3:4` / `5:6`, authentic photograph of Sumit Thakur, natural/minimal background | **Missing (Asset Blocker)** — public `/about` uses honest 62/32 text-led spread until approved |
| Secondary / Mobile Portrait (Optional)    | `public/images/about/portrait-secondary.webp`, `portrait-mobile.webp` | Supply only if framing differs meaningfully from primary portrait                                                  | **Missing (Optional)**                                                                         |
| Personal Handwritten Signature (Optional) | `public/branding/signature.svg`                                       | Sanitized standalone single-stroke SVG (≤10 KB, no scripts/external refs, never from legal docs)                   | **Missing (Optional)** — public `/about` uses clean DM Sans `PersonalWordmark`                 |
| Approved Resume PDF (Optional)            | `public/documents/<approved-resume>.pdf`                              | Verified PDF linked via `siteConfig.resume.pdfPath` + `approvedForPublicAction: true`                              | **Missing** — `/about` links to `/work` (`Explore my work`) instead of a broken download       |

See [PORTRAIT_ART_DIRECTION.md](./PORTRAIT_ART_DIRECTION.md) and [PERSONAL_SIGNATURE_SYSTEM.md](./PERSONAL_SIGNATURE_SYSTEM.md) for complete art direction, privacy, and approval gates.

---

## Editorial Biography Photography Assets (Prompt 22)

| Asset                                   | Target Path                                                              | Specification                                                            | Current Status                                                |
| --------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------ | ------------------------------------------------------------- |
| Secondary Editorial Portrait (Optional) | `public/images/about/biography/secondary-portrait.webp`                  | `4:5` or `3:4`, min `1400×1750px`, authentic photography of Sumit Thakur | **Missing (`public/images/about/` does not exist yet)**       |
| Workspace Environment (Optional)        | `public/images/about/biography/workspace.webp`                           | `16:10` or `3:2`, min `1800×1125px`, privacy-cleared authentic workspace | **Missing (Optional)**                                        |
| Editorial Chapter Spreads (Optional)    | `public/images/about/biography/editorial-01.webp` .. `editorial-03.webp` | `4:3`, `3:2`, `4:5`, or `16:10` matching chapter layout variant          | **Missing (Optional — chapters auto-fallback to `text-led`)** |

- **Server Existence & Privacy Gate**: `src/lib/biography/server.ts` verifies every referenced local path via `fs.statSync` against `public/` and requires `approvedForPublication: true`. All submitted photos must pass the EXIF-removal and screen/location privacy review in [EDITORIAL_PHOTOGRAPHY.md](./EDITORIAL_PHOTOGRAPHY.md) before publication. Never substitute fake or AI-generated workspace photography.

---

## Company Identity Logo Assets (Prompt 23)

| Asset                                  | Target Path                                                                | Specification                                                                                                                                                                          | Current Status                                                          |
| -------------------------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Approved Organization Logos (Optional) | `public/images/companies/<organization-slug>/logo.svg` (or `.webp`/`.png`) | Official verified mark with usage permission, clean transparency, positive `width`/`height`, descriptive `alt`, light/dark variants (`logo-light.svg`, `logo-dark.svg`) only if needed | **Missing (`public/images/companies/` does not exist yet — `0` files)** |
| Verified Resume PDF (Optional)         | `public/documents/<approved-resume>.pdf`                                   | Verified PDF matching confirmed `/experience` roles (`approvedForPublicAction: true`, verified via `fs.statSync` in `src/lib/experience/server.ts`)                                    | **Missing (`public/documents/.gitkeep` only)**                          |

- **Fallback & Strict Policy**: Until approved logos are supplied, `CompanyLogo` renders an understated neutral `DM Sans` typographic monogram (`aria-hidden="true"`) alongside the company name—never scraping third-party logos or committing fake logo files under `public/images/companies/`. See [COMPANY_IDENTITY_SYSTEM.md](./COMPANY_IDENTITY_SYSTEM.md).

---

## Education, Credential & Award Assets (Prompt 24)

| Asset                                          | Target Path                                                                            | Specification                                                                                                             | Current Status                                                                    |
| ---------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Approved Institution Logos (Optional)          | `public/images/education/institutions/<institution-slug>/logo.svg` (or `.webp`/`.png`) | Official verified mark (`object-fit: contain`, never stretched or recoloured)                                             | **Missing (`0` files — renders clean editorial typography without fake emblems)** |
| Privacy-Reviewed Certificate Images (Optional) | `public/images/credentials/<credential-slug>/{thumbnail,preview,full}.webp`            | Redacted public preview (landscape or portrait, `object-fit: contain`), private originals kept strictly outside `public/` | **Missing (`0` files — text-only fallback supported)**                            |
| Approved Credential Documents (Optional)       | `public/documents/credentials/<credential-slug>.pdf`                                   | Metadata-stripped, pixel-redacted PDF verified via `fs.statSync`                                                          | **Missing (`0` files)**                                                           |
| Authentic Award / Event Photos (Optional)      | `public/images/awards/<award-slug>/{preview,image}.webp`                               | Privacy-cleared for identifiable teammates                                                                                | **Missing (`0` files — text-led award rows supported)**                           |

See [CREDENTIAL_ASSET_PRIVACY.md](./CREDENTIAL_ASSET_PRIVACY.md) for the mandatory redaction and EXIF/PDF-metadata checklist.

---

## Prompt 25 Asset Inventory — Lifestyle & Personal Interest Photography

- **Approved Public Lifestyle / Interest Photographs**: **`0` assets** currently exist under `public/images/about/lifestyle/` or `public/images/about/interests/`.
- **Requirements Before Upload**: Authentic owner-approved photography only (zero AI-generated lifestyle shots or stock photos); strip EXIF GPS/device metadata; inspect backgrounds for private addresses, screens, credentials, plates, and unconsented faces; supply optimized WebP derivatives (`1600px` max edge landscape / `1200px` portrait) with explicit `width`, `height`, `alt`, and `publicationApproval: true`. See `docs/BEYOND_CODING_AND_LIFESTYLE.md`.

---

## Prompt 28 — Services Visual Assets (`public/images/services/`)

- **Current State**: `0` commercial service photography/mockup assets are stored under `public/images/services/` while all `5` candidate service records remain `pending-approval`.
- **Supported Visual Modes**: Local approved screenshots/device mockups (`public/images/services/<slug>.webp`, verified via `fs.statSync` on the server), explicitly labeled illustrative `workflow-diagram` / `architecture-diagram` SVGs, or `typography-led` editorial fallbacks (zero missing-image 404s).
- **Privacy Rule**: Never reuse client-confidential screenshots or invent client brand mockups; illustrative diagrams must stay labeled `"Illustrative workflow"` / `"Illustrative architecture"`.
