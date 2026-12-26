# Visual Asset Registry & Real Image Replacement Guide

**Asset Registry:** `src/config/assets.ts` (`PORTFOLIO_ASSETS`) · **Types:** `src/types/assets.ts`  
**Server Resolver:** `src/lib/assets/server.ts` (`resolveServerAsset`, `resolveServerProjectAssets`)  
**Total Registered Assets:** `35` optimized WebP assets (`5` profile/about + `30` across `6` projects)

---

## 1. How the Centralized Asset Architecture Works

Every portfolio visual is indexed by a strongly typed `PortfolioAssetId` inside `src/config/assets.ts` with:

- `src`: Current temporary WebP path under `public/images/demo/...`
- `realSrc`: Exact drop-in replacement path under `public/images/real/...`
- `width` / `height` / `aspectRatio`: Intrinsic layout dimensions preventing CLS (`0.000` shift)
- `focalPoint` / `mobileFocalPoint`: Configurable CSS `object-position` (e.g., `"50% 16%"` for portraits, `"50% 0%"` for mobile screens, `"50% 50%"` for desktop UI) propagated automatically to Home Hero, About Portrait, Editorial Gallery, and Project Case Studies without editing component stylesheets
- `blurDataURL`: Compact base64 WebP blur placeholder
- `isDemo` / `isConceptVisual` / `approvedForPublication`: Honest provenance flags enforced by `npm run content:check`
- `source` / `license` / `attribution`: Rights and attribution tracking

### Automatic Real-Asset Precedence (`preferRealAssets: true`)

While `demoAssetConfig.preferRealAssets` is `true`, `resolveServerAsset()` and `resolveServerProjectAssets()` automatically inspect `public/<realSrc>` on the server:

- If an authentic WebP file exists at the matching `public/images/real/...` path **and** the owner has explicitly set `approvedForPublication: true` in `src/config/assets.ts` (publication-permission gate), it supersedes the demo asset with `isDemo: false` and decrements the launch-blocker count in `npm run content:check`. Simply dropping an unapproved file into `public/images/real/` will not publish it automatically.
- Once all 35 assets are replaced, set `demoAssetConfig.useDemoAssets = false` in `src/config/assets.ts` and delete obsolete files under `public/images/demo/`.

---

## 2. Six-Step Real Image Replacement Workflow

1. **Prepare & Compress the Authentic Visual:**
   - Export as **WebP** (quality `80–85`) matching the target aspect ratio and recommended dimensions below.
   - Keep every image under the Phase 9.2 performance budget (`<= 160 KB` per asset; hero portrait ideally `<= 90 KB`).
   - **Privacy Check:** Redact or sanitize any real customer names, emails, API keys, internal dashboards, or confidential employer branding before saving.
2. **Place the File at the Exact `realSrc` Path:**
   - Save directly under `public/images/real/...` using the exact path listed in Section 3 below.
3. **Update Metadata, Alt Text & Focal Point (if needed):**
   - In `src/config/assets.ts`, update `alt` to accurately describe the real image, tune `focalPoint` / `mobileFocalPoint` if subject framing shifts, and set `isDemo: false`, `isConceptVisual: false`, `approvedForPublication: true`, `source: "Owner-supplied authentic asset"`, `license: "All rights reserved — Sumit Thakur"`.
   - For project case studies (`src/content/projects/<slug>.ts`), remove `"illustrative concept visual"` / `"temporary demo UI concept"` captions once replaced with real captures.
4. **Verify Automatically:**
   ```bash
   npm run content:check
   ```
   Confirm `realAssetsDetected` increases, `demoAssetsRemaining` decreases, and `CRITICAL ERRORS: 0`.
5. **Rebuild & Visually Inspect Across Viewports:**
   ```bash
   npm run build && npm run start
   ```
   Inspect desktop (`1440×900`), tablet (`768×1024`), and mobile (`390×844`) crops to confirm focal points keep portraits and UI headers framed cleanly.
6. **Clean Up Obsolete Demo Files (Final Launch Step):**
   - Once `demoAssetsRemaining === 0`, set `demoAssetConfig.useDemoAssets = false` in `src/config/assets.ts`, update each asset's `src` to its `/images/real/...` path, remove unreferenced files in `public/images/demo/`, and run `npm run content:check -- --strict`.

---

## 3. Complete 35-Asset Inventory & Replacement Checklist

### A. Personal Portraits & Studio Editorial Photography (5 Assets)

| Asset ID             | Drop-In Replacement Path (`public/...`)          | Recommended Spec          | Default Focal Point       | Used On                             |
| -------------------- | ------------------------------------------------ | ------------------------- | ------------------------- | ----------------------------------- |
| `hero-portrait`      | `public/images/real/profile/hero-portrait.webp`  | `1200×1500+` (`4:5`) WebP | `50% 16%` (mob `50% 14%`) | Home Hero                           |
| `contact-avatar`     | `public/images/real/profile/contact-avatar.webp` | `480×480+` (`1:1`) WebP   | `50% 20%`                 | Contact Hero, Global Footer, Resume |
| `about-portrait`     | `public/images/real/about/about-portrait.webp`   | `1200×1500+` (`4:5`) WebP | `50% 16%` (mob `50% 14%`) | `/about` Hero Portrait              |
| `about-workspace`    | `public/images/real/about/workspace-studio.webp` | `1600×1066+` (`3:2`) WebP | `50% 50%`                 | `/about` Studio Spread              |
| `about-craft-detail` | `public/images/real/about/detail-craft.webp`     | `1200×1500+` (`4:5`) WebP | `50% 45%`                 | `/about` Craft Detail               |

### B. Project Visuals — 5 Slots Per Project (30 Assets Total)

Every project uses a consistent 5-asset visual kit:

| Slot Suffix           | Aspect Ratio | Min Dimensions | Default Focal Point | Placement                                           |
| --------------------- | ------------ | -------------- | ------------------- | --------------------------------------------------- |
| `thumb.webp`          | `4:3`        | `1200×900`     | `50% 50%`           | Home Selected Work, `/work` Grid & Previews, Resume |
| `cover.webp`          | `16:9`       | `1600×900`     | `50% 50%`           | Case Study Hero Cover, Horizontal Showcase          |
| `desktop-main.webp`   | `16:9`       | `1600×900`     | `50% 50%`           | Primary Laptop/Browser Mockup                       |
| `desktop-detail.webp` | `16:9`       | `1600×900`     | `50% 50%`           | Secondary Workflow / Feature Browser View           |
| `mobile-screen.webp`  | `9:16`       | `720×1280`     | `50% 0%`            | Paired Phone Mockup                                 |

#### Exact Per-Project Drop-In Directories

| Project                    | Case Study Route               | Drop-In Directory (`public/images/real/...`)                        | Asset IDs (`src/config/assets.ts`)                                                                                       |
| -------------------------- | ------------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **StaffSphere**            | `/work/staffsphere`            | `public/images/real/projects/staffsphere/`                          | `staffsphere-thumb`, `staffsphere-cover`, `staffsphere-desktop-main`, `staffsphere-desktop-detail`, `staffsphere-mobile` |
| **Relay**                  | `/work/relay`                  | `public/images/real/projects/relay/`                                | `relay-thumb`, `relay-cover`, `relay-desktop-main`, `relay-desktop-detail`, `relay-mobile`                               |
| **Property25**             | `/work/property25`             | `public/images/real/projects/property25/`                           | `property25-thumb`, `property25-cover`, `property25-desktop-main`, `property25-desktop-detail`, `property25-mobile`      |
| **AI Voice Calling Agent** | `/work/ai-voice-calling-agent` | `public/images/real/projects/ai-voice-agent/` _(note folder name!)_ | `ai-voice-thumb`, `ai-voice-cover`, `ai-voice-desktop-main`, `ai-voice-desktop-detail`, `ai-voice-mobile`                |
| **Portmic**                | `/work/portmic`                | `public/images/real/projects/portmic/`                              | `portmic-thumb`, `portmic-cover`, `portmic-desktop-main`, `portmic-desktop-detail`, `portmic-mobile`                     |
| **Oops We Did It**         | `/work/oops-we-did-it`         | `public/images/real/projects/oops-we-did-it/`                       | `oops-thumb`, `oops-cover`, `oops-desktop-main`, `oops-desktop-detail`, `oops-mobile`                                    |

> **Important Naming Note:** The route slug for AI Voice Calling Agent is `/work/ai-voice-calling-agent`, while its asset registry drop-in folder is `public/images/real/projects/ai-voice-agent/` (matching `PORTFOLIO_ASSETS["ai-voice-*"].realSrc`). Always run `npm run content:check` to verify every file path matches.

---

## 4. Source, Licensing & Publication Safety Rules

- **Authentic Media Only for Launch:** Never publish temporary AI-generated portrait models as authentic photographs of Sumit Thakur, and never mislabel fictional concept mockups as real deployed software screenshots.
- **Third-Party Photography / Icons:** If any stock or commissioned photography is used, record the exact license and attribution string in `src/config/assets.ts` (`license`, `attribution`).
- **Open Graph Social Cards:** Dynamic route OG cards (`src/app/**/opengraph-image.tsx`) are rendered cleanly via Next.js `ImageResponse` typography & brand tokens — zero demo photography leaks into social preview cards.
- **No Unreferenced Public Secrets:** Anything stored inside `public/` is publicly downloadable even if unlinked; never store raw NDA documents, private builds, or unredacted customer exports inside `public/`.
