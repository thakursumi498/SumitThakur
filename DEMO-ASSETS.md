# Temporary Demo Visual Assets Inventory (`DEMO-ASSETS.md`)

> **Status:** Active Demo Asset Mode (`demoAssetConfig.useDemoAssets = true`, `preferRealAssets = true`)
> **Scope:** Complete visual asset integration pass for **Sumit Thakur's Personal Portfolio**
> **Total Registered Assets:** `35` optimized `.webp` files (`2,036 KB` total footprint · `~58 KB` average per asset)
> **Authentic Assets Overwritten:** `0` (`public/` contained no prior imagery)

---

## 1. Important Provenance & Truthfulness Notice

1. **All 35 assets under `public/images/demo/` are temporary demo visuals** created strictly to bring every visual slot across the portfolio to production-ready visual polish while authentic photography and real product captures are being gathered.
2. **Temporary Editorial Portraits (`hero-portrait`, `about-portrait`, `contact-avatar`)**:
   - Depict an original AI-generated studio model matching the `#999D9E` Dennis-inspired hero palette and natural daylight editorial direction.
   - **Never misrepresented in structured data:** `personalProfile.portrait` in `src/config/profile.ts` remains `null`, so `Schema.org Person.image` on `/about` stays strictly `undefined` until Sumit Thakur supplies an owner-approved authentic photograph.
3. **Fictional Illustrative UI Concepts (`isConceptVisual: true` — all 30 project assets)**:
   - Every thumbnail, hero cover, desktop dashboard/screen, and mobile interface across **StaffSphere**, **Relay**, **Property25**, **AI Voice Calling Agent**, **Portmic**, and **Oops We Did It** is an **original fictional UI mockup** tailored to each project's real domain.
   - Case study captions transparently identify these views as illustrative temporary demo concepts, with zero fabricated client testimonials, revenue claims, analytics claims, or fake live domains.
4. **Source & Licensing**:
   - **Source:** 100% original AI-generated temporary editorial assets created specifically for this portfolio via Nano Banana (`image-generator`).
   - **License / Attribution:** Zero third-party stock copyright restrictions; no external photographer attribution required (`attribution: null`). Still intended for full replacement with authentic real assets prior to public launch.

---

## 2. Centralized Architecture & Demo Asset Mode

All temporary visual assets are managed from a single typed source of truth:

- **Types:** `src/types/assets.ts` (`PortfolioAssetId`, `PortfolioAssetRecord`, `DemoAssetModeConfig`)
- **Registry & Config:** `src/config/assets.ts` (`demoAssetConfig`, `PORTFOLIO_ASSETS` with dimensions, aspect ratios, `realSrc`, and 16px base64 WebP `blurDataURL` placeholders)
- **Client-Safe Helpers:** `src/lib/assets/registry.ts` (`getPortfolioAsset`, `toProjectImageAsset`, `getDemoAboutPortrait`, `getDemoAboutPhotography`, `getDemoAssetsInventory`)
- **Server-Side Real-Asset Precedence:** `src/lib/assets/server.ts` (`resolveServerAsset`, `resolveServerAboutPortrait`, `resolveServerAboutPhotography`, `resolveServerProjectAssets`)

### Folder Structure

```text
public/images/
  demo/
    profile/
      hero-portrait.webp
      contact-avatar.webp
    about/
      about-portrait.webp
      workspace-studio.webp
      detail-craft.webp
    projects/
      staffsphere/{thumb,cover,desktop-main,desktop-detail,mobile-screen}.webp
      relay/{thumb,cover,desktop-main,desktop-detail,mobile-screen}.webp
      property25/{thumb,cover,desktop-main,desktop-detail,mobile-screen}.webp
      ai-voice-agent/{thumb,cover,desktop-main,desktop-detail,mobile-screen}.webp
      portmic/{thumb,cover,desktop-main,desktop-detail,mobile-screen}.webp
      oops-we-did-it/{thumb,cover,desktop-main,desktop-detail,mobile-screen}.webp
    services/
    textures/
  real/            <-- Drop authentic WebP files here with matching relative paths to auto-override!
```

---

## 3. Complete Demo Asset Inventory (35 Assets)

### A. Profile & Editorial Studio Photography (`5` Assets — `363 KB`)

| Asset ID             | Demo File Path                             | Drop-In Real Path (`public/images/real/...`) | Pages & Components                                                                                  | Dimensions & Ratio  |  Size  |      Concept UI?      | Recommended Replacement Spec                                                    |
| :------------------- | :----------------------------------------- | :------------------------------------------- | :-------------------------------------------------------------------------------------------------- | :------------------ | :----: | :-------------------: | :------------------------------------------------------------------------------ |
| `hero-portrait`      | `/images/demo/profile/hero-portrait.webp`  | `/images/real/profile/hero-portrait.webp`    | `/` (`HomeHero` -> `HeroPortrait`)                                                                  | `1200×1500` (`4:5`) | 53 KB  |    No (Demo Model)    | `1200×1500+` px (`4:5`), neutral `#999D9E` studio backdrop, head in upper third |
| `contact-avatar`     | `/images/demo/profile/contact-avatar.webp` | `/images/real/profile/contact-avatar.webp`   | `/about` (`AboutConclusion`), `/services` (`ServicesContactTransition`), `/contact` (`ContactPage`) | `480×480` (`1:1`)   |  7 KB  |    No (Demo Model)    | `480×480+` px (`1:1`), tight head-and-shoulders crop, WebP/AVIF                 |
| `about-portrait`     | `/images/demo/about/about-portrait.webp`   | `/images/real/about/about-portrait.webp`     | `/about` (`AboutPage` -> `AboutPortraitSection` -> `AboutPortrait`)                                 | `1200×1500` (`4:5`) | 84 KB  |    No (Demo Model)    | `1200×1500+` px (`4:5`), soft natural architectural light, WebP/AVIF            |
| `about-workspace`    | `/images/demo/about/workspace-studio.webp` | `/images/real/about/workspace-studio.webp`   | `/about` (`LifestyleGallery` + `ProjectLightbox`)                                                   | `1600×1066` (`3:2`) | 80 KB  | No (Editorial Studio) | `1600×1066+` px (`3:2`), authentic desk/workspace editorial photograph          |
| `about-craft-detail` | `/images/demo/about/detail-craft.webp`     | `/images/real/about/detail-craft.webp`       | `/about` (`LifestyleGallery` + `ProjectLightbox`)                                                   | `1200×1500` (`4:5`) | 139 KB | No (Editorial Studio) | `1200×1500+` px (`4:5`), tactile notebook/craft/process studio detail           |

### B. StaffSphere — Enterprise SaaS (`5` Assets — `180 KB`)

| Asset ID                     | Demo File Path                                          | Drop-In Real Path                                       | Pages & Components                                                                                                                                     | Dimensions & Ratio  | Size  | Concept UI? |
| :--------------------------- | :------------------------------------------------------ | :------------------------------------------------------ | :----------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------ | :---: | :---------: |
| `staffsphere-thumb`          | `/images/demo/projects/staffsphere/thumb.webp`          | `/images/real/projects/staffsphere/thumb.webp`          | `/` (`SelectedWork` preview & mobile cards), `/work` (List & Grid), `/services` (`ServicesRelatedWork`), `/work/oops-we-did-it` (`NextProjectSection`) | `1200×900` (`4:3`)  | 25 KB |     Yes     |
| `staffsphere-cover`          | `/images/demo/projects/staffsphere/cover.webp`          | `/images/real/projects/staffsphere/cover.webp`          | `/work/staffsphere` (`ProjectCover` contained + OG image)                                                                                              | `1600×900` (`16:9`) | 26 KB |     Yes     |
| `staffsphere-desktop-main`   | `/images/demo/projects/staffsphere/desktop-main.webp`   | `/images/real/projects/staffsphere/desktop-main.webp`   | `/work/staffsphere` (`MultiDeviceShowcase` laptop + Lightbox)                                                                                          | `1600×900` (`16:9`) | 52 KB |     Yes     |
| `staffsphere-desktop-detail` | `/images/demo/projects/staffsphere/desktop-detail.webp` | `/images/real/projects/staffsphere/desktop-detail.webp` | `/work/staffsphere` (`BrowserMockup` section + Lightbox)                                                                                               | `1600×900` (`16:9`) | 45 KB |     Yes     |
| `staffsphere-mobile`         | `/images/demo/projects/staffsphere/mobile-screen.webp`  | `/images/real/projects/staffsphere/mobile-screen.webp`  | `/work/staffsphere` (`MultiDeviceShowcase` phone + Lightbox)                                                                                           | `720×1280` (`9:16`) | 32 KB |     Yes     |

### C. Relay — AI & Automation (`5` Assets — `278 KB`)

| Asset ID               | Demo File Path                                    | Drop-In Real Path                                 | Pages & Components                                                                                                           | Dimensions & Ratio  | Size  | Concept UI? |
| :--------------------- | :------------------------------------------------ | :------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------- | :------------------ | :---: | :---------: |
| `relay-thumb`          | `/images/demo/projects/relay/thumb.webp`          | `/images/real/projects/relay/thumb.webp`          | `/` (`SelectedWork`), `/work` (List & Grid), `/services` (`ServicesRelatedWork`), `/work/staffsphere` (`NextProjectSection`) | `1200×900` (`4:3`)  | 33 KB |     Yes     |
| `relay-cover`          | `/images/demo/projects/relay/cover.webp`          | `/images/real/projects/relay/cover.webp`          | `/work/relay` (`ProjectCover` editorial + OG image)                                                                          | `1600×900` (`16:9`) | 37 KB |     Yes     |
| `relay-desktop-main`   | `/images/demo/projects/relay/desktop-main.webp`   | `/images/real/projects/relay/desktop-main.webp`   | `/work/relay` (`LaptopMockup` dark section + Lightbox)                                                                       | `1600×900` (`16:9`) | 67 KB |     Yes     |
| `relay-desktop-detail` | `/images/demo/projects/relay/desktop-detail.webp` | `/images/real/projects/relay/desktop-detail.webp` | `/work/relay` (`MultiDeviceShowcase` browser + Lightbox)                                                                     | `1600×900` (`16:9`) | 92 KB |     Yes     |
| `relay-mobile`         | `/images/demo/projects/relay/mobile-screen.webp`  | `/images/real/projects/relay/mobile-screen.webp`  | `/work/relay` (`MultiDeviceShowcase` phone + Lightbox)                                                                       | `720×1280` (`9:16`) | 49 KB |     Yes     |

### D. Property25 — Real Estate Marketplace (`5` Assets — `427 KB`)

| Asset ID                    | Demo File Path                                         | Drop-In Real Path                                      | Pages & Components                                                                                                     | Dimensions & Ratio  |  Size  | Concept UI? |
| :-------------------------- | :----------------------------------------------------- | :----------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------- | :------------------ | :----: | :---------: |
| `property25-thumb`          | `/images/demo/projects/property25/thumb.webp`          | `/images/real/projects/property25/thumb.webp`          | `/` (`SelectedWork`), `/work` (List & Grid), `/services` (`ServicesRelatedWork`), `/work/relay` (`NextProjectSection`) | `1200×900` (`4:3`)  | 66 KB  |     Yes     |
| `property25-cover`          | `/images/demo/projects/property25/cover.webp`          | `/images/real/projects/property25/cover.webp`          | `/work/property25` (`ProjectCover` full-bleed + `AsymmetricMedia` + OG image)                                          | `1600×900` (`16:9`) | 67 KB  |     Yes     |
| `property25-desktop-main`   | `/images/demo/projects/property25/desktop-main.webp`   | `/images/real/projects/property25/desktop-main.webp`   | `/work/property25` (`BrowserMockup` section + Lightbox)                                                                | `1600×900` (`16:9`) | 124 KB |     Yes     |
| `property25-desktop-detail` | `/images/demo/projects/property25/desktop-detail.webp` | `/images/real/projects/property25/desktop-detail.webp` | `/work/property25` (`AsymmetricMedia` primary frame + Lightbox)                                                        | `1600×900` (`16:9`) | 100 KB |     Yes     |
| `property25-mobile`         | `/images/demo/projects/property25/mobile-screen.webp`  | `/images/real/projects/property25/mobile-screen.webp`  | `/work/property25` (`PhoneMockup` section + Lightbox)                                                                  | `720×1280` (`9:16`) | 70 KB  |     Yes     |

### E. AI Voice Calling Agent — Conversational AI (`5` Assets — `255 KB`)

| Asset ID                  | Demo File Path                                             | Drop-In Real Path                                          | Pages & Components                                                                                                          | Dimensions & Ratio  | Size  | Concept UI? |
| :------------------------ | :--------------------------------------------------------- | :--------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------- | :------------------ | :---: | :---------: |
| `ai-voice-thumb`          | `/images/demo/projects/ai-voice-agent/thumb.webp`          | `/images/real/projects/ai-voice-agent/thumb.webp`          | `/` (`SelectedWork`), `/work` (List & Grid), `/services` (`ServicesRelatedWork`), `/work/property25` (`NextProjectSection`) | `1200×900` (`4:3`)  | 32 KB |     Yes     |
| `ai-voice-cover`          | `/images/demo/projects/ai-voice-agent/cover.webp`          | `/images/real/projects/ai-voice-agent/cover.webp`          | `/work/ai-voice-calling-agent` (`ProjectCover` contained + OG image)                                                        | `1600×900` (`16:9`) | 34 KB |     Yes     |
| `ai-voice-desktop-main`   | `/images/demo/projects/ai-voice-agent/desktop-main.webp`   | `/images/real/projects/ai-voice-agent/desktop-main.webp`   | `/work/ai-voice-calling-agent` (`MultiDeviceShowcase` dark laptop + Lightbox)                                               | `1600×900` (`16:9`) | 70 KB |     Yes     |
| `ai-voice-desktop-detail` | `/images/demo/projects/ai-voice-agent/desktop-detail.webp` | `/images/real/projects/ai-voice-agent/desktop-detail.webp` | `/work/ai-voice-calling-agent` (`BrowserMockup` section + Lightbox)                                                         | `1600×900` (`16:9`) | 83 KB |     Yes     |
| `ai-voice-mobile`         | `/images/demo/projects/ai-voice-agent/mobile-screen.webp`  | `/images/real/projects/ai-voice-agent/mobile-screen.webp`  | `/work/ai-voice-calling-agent` (`MultiDeviceShowcase` phone + Lightbox)                                                     | `720×1280` (`9:16`) | 36 KB |     Yes     |

### F. Portmic — Service Platform (`5` Assets — `358 KB`)

| Asset ID                 | Demo File Path                                      | Drop-In Real Path                                   | Pages & Components                                                           | Dimensions & Ratio  |  Size  | Concept UI? |
| :----------------------- | :-------------------------------------------------- | :-------------------------------------------------- | :--------------------------------------------------------------------------- | :------------------ | :----: | :---------: |
| `portmic-thumb`          | `/images/demo/projects/portmic/thumb.webp`          | `/images/real/projects/portmic/thumb.webp`          | `/work` (List & Grid), `/work/ai-voice-calling-agent` (`NextProjectSection`) | `1200×900` (`4:3`)  | 56 KB  |     Yes     |
| `portmic-cover`          | `/images/demo/projects/portmic/cover.webp`          | `/images/real/projects/portmic/cover.webp`          | `/work/portmic` (`ProjectCover` editorial + `ProjectGallery` + OG image)     | `1600×900` (`16:9`) | 61 KB  |     Yes     |
| `portmic-desktop-main`   | `/images/demo/projects/portmic/desktop-main.webp`   | `/images/real/projects/portmic/desktop-main.webp`   | `/work/portmic` (`LaptopMockup` + `ProjectGallery` + Lightbox)               | `1600×900` (`16:9`) | 105 KB |     Yes     |
| `portmic-desktop-detail` | `/images/demo/projects/portmic/desktop-detail.webp` | `/images/real/projects/portmic/desktop-detail.webp` | `/work/portmic` (`ProjectGallery` primary slide + Lightbox)                  | `1600×900` (`16:9`) | 89 KB  |     Yes     |
| `portmic-mobile`         | `/images/demo/projects/portmic/mobile-screen.webp`  | `/images/real/projects/portmic/mobile-screen.webp`  | `/work/portmic` (`PhoneMockup` dark section + Lightbox)                      | `720×1280` (`9:16`) | 47 KB  |     Yes     |

### G. Oops We Did It — Digital Brand (`5` Assets — `176 KB`)

| Asset ID              | Demo File Path                                             | Drop-In Real Path                                          | Pages & Components                                                | Dimensions & Ratio  | Size  | Concept UI? |
| :-------------------- | :--------------------------------------------------------- | :--------------------------------------------------------- | :---------------------------------------------------------------- | :------------------ | :---: | :---------: |
| `oops-thumb`          | `/images/demo/projects/oops-we-did-it/thumb.webp`          | `/images/real/projects/oops-we-did-it/thumb.webp`          | `/work` (List & Grid), `/work/portmic` (`NextProjectSection`)     | `1200×900` (`4:3`)  | 20 KB |     Yes     |
| `oops-cover`          | `/images/demo/projects/oops-we-did-it/cover.webp`          | `/images/real/projects/oops-we-did-it/cover.webp`          | `/work/oops-we-did-it` (`ProjectCover` full-bleed + OG image)     | `1600×900` (`16:9`) | 26 KB |     Yes     |
| `oops-desktop-main`   | `/images/demo/projects/oops-we-did-it/desktop-main.webp`   | `/images/real/projects/oops-we-did-it/desktop-main.webp`   | `/work/oops-we-did-it` (`MultiDeviceShowcase` browser + Lightbox) | `1600×900` (`16:9`) | 36 KB |     Yes     |
| `oops-desktop-detail` | `/images/demo/projects/oops-we-did-it/desktop-detail.webp` | `/images/real/projects/oops-we-did-it/desktop-detail.webp` | `/work/oops-we-did-it` (`FullWidthMedia` dark section + Lightbox) | `1600×900` (`16:9`) | 59 KB |     Yes     |
| `oops-mobile`         | `/images/demo/projects/oops-we-did-it/mobile-screen.webp`  | `/images/real/projects/oops-we-did-it/mobile-screen.webp`  | `/work/oops-we-did-it` (`MultiDeviceShowcase` phone + Lightbox)   | `720×1280` (`9:16`) | 35 KB |     Yes     |

---

## 4. Sections Intentionally Kept Minimal (No Extra Images Added)

Consistent with the Dennis Snellenberg editorial design language:

- **Homepage Introduction (`/`)**: Pure oversized typography and magnetic circular `About me` CTA on `#FFFFFF` — no distracting imagery.
- **Skills (`/skills`)**: Precision technical index, interactive orbital SVG technology constellation, and capability cards — zero stock photos.
- **Experience (`/experience`)**: Editorial career timeline & academic sections — intentionally clean and typography-first.
- **Services Index & Process (`/services`)**: Minimalist accordion and custom SVG methodology diagrams; visuals appear only in `ServicesRelatedWork` (4 unique project thumbnails) and `ServicesContactTransition` (circular portrait avatar).

---

## 5. How to Replace Demo Assets with Real Assets

### Option A — Zero-Code Automatic Override (Recommended for Fast Swaps)

Because `demoAssetConfig.preferRealAssets` is `true`, server resolvers automatically check `public/images/real/...` before serving any demo image:

1. Export your real photograph or screenshot as `.webp` matching the aspect ratio in the tables above.
2. Save it at the exact mirror path under `public/images/real/` (for example, `public/images/real/projects/staffsphere/desktop-main.webp` or `public/images/real/profile/hero-portrait.webp`).
3. Rebuild or restart Next.js — the real asset automatically overrides the demo image across all server-rendered routes.

### Option B — Full Production Cutover (Including Schema.org & Real Captions)

When you are ready to retire temporary demo mode permanently:

1. **Portraits**:
   - Place authentic portrait files under `public/images/real/profile/` and `public/images/real/about/`.
   - Assign `homepageHeroConfig.portrait.src` in `src/config/homepage.ts`.
   - Assign `personalProfile.portrait` with `approvedForPublication: true` in `src/config/profile.ts` (this also activates `Schema.org Person.image` on `/about`).
2. **Lifestyle Studio Photography**:
   - Add approved authentic photographs to `src/config/personal.ts` (`publicationApproval: true`, `published: true`).
3. **Projects (`src/content/projects/*.ts`)**:
   - Replace `src`, `alt`, `caption`, and `blurDataURL` entries in `src/config/assets.ts` (setting `isDemo: false` and `isConceptVisual: false`) and update illustrative captions in `src/content/projects/*.ts` to describe verified real product workflows.
4. **Disable Demo Mode**:
   - Set `demoAssetConfig.useDemoAssets = false` in `src/config/assets.ts`.
   - Delete `public/images/demo/` once all real assets are verified.
   - Run `npm run typecheck && npm run lint && npm run test:projects && npm run build`.

---

## 6. Pre-Launch Real Asset Replacement Checklist (Sumit Thakur)

- [ ] **Homepage Hero Portrait** (`4:5`, `1200×1500+` px, clean neutral `#999D9E` studio background) -> `public/images/real/profile/hero-portrait.webp`
- [ ] **Circular Contact / Footer Avatar** (`1:1`, `480×480+` px, crisp head-and-shoulders crop) -> `public/images/real/profile/contact-avatar.webp`
- [ ] **About Page Editorial Portrait** (`4:5`, `1200×1500+` px, natural editorial lighting) -> `public/images/real/about/about-portrait.webp` + `src/config/profile.ts`
- [ ] **About Workspace / Studio Photography** (`3:2` + `4:5`, authentic desk/craft shots) -> `public/images/real/about/` + `src/config/personal.ts`
- [ ] **StaffSphere Real Captures** (`thumb` 4:3, `cover` 16:9, `desktop-main` 16:9, `desktop-detail` 16:9, `mobile-screen` 9:16)
- [ ] **Relay Real Captures** (`thumb` 4:3, `cover` 16:9, `desktop-main` 16:9, `desktop-detail` 16:9, `mobile-screen` 9:16)
- [ ] **Property25 Real Captures** (`thumb` 4:3, `cover` 16:9, `desktop-main` 16:9, `desktop-detail` 16:9, `mobile-screen` 9:16)
- [ ] **AI Voice Calling Agent Real Captures** (`thumb` 4:3, `cover` 16:9, `desktop-main` 16:9, `desktop-detail` 16:9, `mobile-screen` 9:16)
- [ ] **Portmic Real Captures** (`thumb` 4:3, `cover` 16:9, `desktop-main` 16:9, `desktop-detail` 16:9, `mobile-screen` 9:16)
- [ ] **Oops We Did It Real Visuals** (`thumb` 4:3, `cover` 16:9, `desktop-main` 16:9, `desktop-detail` 16:9, `mobile-screen` 9:16)
- [ ] Flip `demoAssetConfig.useDemoAssets = false` in `src/config/assets.ts` and remove `public/images/demo/`
- [ ] Verify `npm run typecheck && npm run lint && npm run test:projects && npm run build` passes cleanly
