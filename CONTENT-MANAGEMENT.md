# Portfolio Content Management Guide

**Portfolio Owner:** Sumit Thakur  
**Architecture:** Lightweight Content-First Typed TypeScript Registries + Zod 4 Validation + Server-Only Data Boundaries + Read-Only CMS Adapter Interface  
**Validation CLI:** `npm run content:check` (dev-safe) · `npm run content:check -- --strict` (production launch gate)

---

## 1. Content Architecture Overview

This portfolio uses a **zero-database, zero-admin-dashboard, git-versioned content architecture** optimized for Next.js App Router performance, strict type safety, and truthful publication gating.

- **Single Source of Truth:** Core identity (`siteConfig`) propagates automatically to Home, About, Contact, Resume, Footer, Preloader, Ecosystem, Playground, and SEO metadata — changing `siteConfig.name`, `siteConfig.primaryRole`, or `siteConfig.location.display` updates every surface simultaneously.
- **Server-Only Isolation:** Long-form registries (`src/data/experience.ts`, `src/data/education.ts`, `src/data/credentials.ts`, `src/data/technologies.ts`, `src/data/services.ts`, `src/data/testimonials.ts`, `src/lib/content/server.ts`) import `"server-only"` so private notes, draft entries, and full datasets never bloat client bundles.
- **Unified Validation & Selectors (`src/lib/content/`):**
  - `src/lib/content/types.ts` — Canonical bundle, validation, completeness, and CMS adapter types.
  - `src/lib/content/schemas.ts` — Strict Zod 4 schemas validating profiles, projects, assets, focal points, URLs, experience, education, certifications, skills, services, testimonials, resume, navigation, and experiments.
  - `src/lib/content/validators.ts` — Cross-registry reference integrity, disk file existence, and accidental secret/localhost leak scanner.
  - `src/lib/content/selectors.ts` — Unified pure selectors composing existing domain selectors without duplicating filtering logic.
  - `src/lib/content/completeness.ts` — Programmatic launch-readiness and completeness classifier.
  - `src/lib/content/provider.ts` — Read-only `ContentProviderAdapter` boundary for optional future CMS integration.

---

## 2. Authoritative Source-of-Truth Files

| Content Domain                  | Source File(s)                                                                  | Server-Only? | Propagates To                                      |
| ------------------------------- | ------------------------------------------------------------------------------- | ------------ | -------------------------------------------------- |
| **Core Identity, Contact, SEO** | `src/config/site.ts`                                                            | No           | Home, About, Contact, Resume, Footer, SEO, OG      |
| **Personal Profile & Bio**      | `src/config/profile.ts`, `src/data/biography.ts`, `src/data/personal.ts`        | Bio/Personal | About, Resume, Structured Data                     |
| **Availability Status**         | `src/config/site.ts`, `src/config/availability.ts`                              | No           | Home, About, Contact, Resume, Footer               |
| **Projects & Case Studies**     | `src/content/projects/<slug>.ts`, `src/content/projects/index.ts`               | Resolved SSR | Home, `/work`, `/work/[slug]`, Resume, Sitemap     |
| **Visual Asset Registry**       | `src/config/assets.ts`, `src/lib/assets/server.ts`, `public/images/{demo,real}` | Resolver SSR | Home, About, Contact, Footer, Projects, Playground |
| **Professional Experience**     | `src/data/experience.ts`                                                        | Yes          | About, `/experience`, `/resume`                    |
| **Education & Institutions**    | `src/data/education.ts`, `src/data/institutions.ts`                             | Yes          | About, `/experience`, `/resume`, JSON-LD           |
| **Certifications & Awards**     | `src/data/credentials.ts`, `src/data/achievements.ts`                           | Yes          | `/experience`, `/resume`                           |
| **Technical Skills & Graph**    | `src/data/technologies.ts`, `src/config/technologies.ts`                        | Data yes     | Home preview, `/skills`, `/resume`                 |
| **Services, Process & FAQ**     | `src/data/services.ts`, `src/data/process.ts`, `src/data/faq.ts`                | Yes          | Home preview, `/services`, `/contact` options      |
| **Testimonials**                | `src/data/testimonials.ts`                                                      | Yes          | Hidden while empty (strict permission gate)        |
| **Resume Configuration & PDF**  | `src/config/resume.ts`, `public/resume/sumit-thakur-resume.pdf`                 | No           | `/resume`, Global Footer, Command Palette          |
| **Navigation & Feature Flags**  | `src/config/navigation.ts`, `src/lib/interactions/feature-flags.ts`             | No           | Header, Curved Drawer, Footer, Command Palette     |
| **Playground Experiments**      | `src/data/experiments.ts`                                                       | No           | `/playground` (controlled component allow-list)    |
| **SEO & Indexing Rules**        | `src/config/seo.ts`, `src/lib/seo/`                                             | No           | Metadata, Open Graph, JSON-LD, Sitemap, Robots     |

---

## 3. Common Content Editing Recipes

Run `npm run content:check` after any content edit to verify schemas, cross-references, and asset files immediately.

### 3.1 Change Professional Title, Display Name, or Location

Edit `src/config/site.ts`:

- `name`, `firstName`, `lastName`, `brandSignature`
- `primaryRole`, `secondaryRoles`
- `location.city`, `location.display`, `location.shortDisplay`, `location.timezone`

These values automatically flow into `profile.ts`, `footer.ts`, `resume.ts`, `seo.ts`, `preloader.ts`, `ecosystem.ts`, `page.tsx`, and OG images.

### 3.2 Update Biography & Short Introduction

1. Update `personalProfile.shortIntroduction` in `src/config/profile.ts` and change `status: "verified"` once approved.
2. Add owner-approved narrative chapters in `src/data/biography.ts` with `contentStatus: "verified"`, `publicationState: "published"`, `published: true`, `approvedForPublication: true`.

### 3.3 Add a New Project Case Study

1. Create `src/content/projects/<your-slug>.ts` using `defineProject({ ... })` (follow `src/content/projects/staffsphere.ts`).
2. Add matching asset entries in `src/types/assets.ts` (`PortfolioAssetId`) and `src/config/assets.ts` (`RAW_PORTFOLIO_ASSETS`), and place compressed WebP visuals under `public/images/real/projects/<your-slug>/`.
3. Register the exported project inside `PROJECT_REGISTRY` in `src/content/projects/index.ts`.
4. Add only verified public `https://` links (`visibility: "public"`). Never include private repositories or internal staging URLs.
5. Run `npm run content:check && npm run build`.

### 3.4 Feature, Unfeature, Hide, or Archive a Project

- **Draft (hidden from public navigation, `/work`, and `/sitemap.xml`):** set `published: false` and `caseStudyStatus: "draft"`. _(Reminder: hiding links is not access control; never put confidential material inside public builds.)_
- **Feature on Homepage Selected Work:** set `featured: true` and adjust `displayOrder` (`1`, `2`, `3`, …) or configure `homepageSelectedWorkConfig.featuredProjectIds` in `src/config/homepage.ts`.
- **Archived Project:** set `status: "archived"`; keep `published: true` if the case study URL should remain resolvable for historical links, or `published: false` to remove from listings and sitemap.

### 3.5 Replace Project or Personal Images

See [ASSET-REPLACEMENT.md](./ASSET-REPLACEMENT.md) for exact dimensions, focal points, and drop-in `public/images/real/...` paths.

### 3.6 Update Professional Experience

Edit `src/data/experience.ts`:

1. Add the verified employer/client organization to `organizations` (`published: true`, `contentStatus: "verified"`).
2. Add the role entry to `experiences` referencing that `organizationId`, with confirmed `roleTitle`, `employmentType`, `period` (`startDate`, `endDate` or `isCurrent: true`), `summary`, and `responsibilities`.
3. Keep completed engagements strictly `isCurrent: false`.

### 3.7 Add Verified Skills & Technology Relationships

1. Browse canonical technology metadata in `src/config/technologies.ts` (prevents duplicate spelling/icons).
2. Add owner-confirmed entries to `ownerApprovedTechnologies` and verified pairings to `ownerApprovedRelationships` in `src/data/technologies.ts` with `published: true` and `approvalStatus: "published"`.
3. Never add fabricated proficiency percentages.

### 3.8 Publish or Update Services & FAQs

1. Review candidate services in `src/data/services.ts`; update copy, deliverables, `relatedTechnologyIds`, and `relatedProjectIds` to match actual offerings, then switch `publicationStatus: "published"`.
2. Review candidate questions in `src/data/faq.ts` and switch approved entries to `publicationStatus: "published"`.
3. Contextual `/contact?type=project&service=<id>` links automatically derive from published service IDs.

### 3.9 Replace and Approve the Resume PDF

1. Export a clean, ATS-readable (ideally tagged PDF/UA) file to `public/resume/sumit-thakur-resume.pdf`.
2. In `src/config/site.ts`, update:
   ```ts
   resume: {
     pdfPath: { value: "/resume/sumit-thakur-resume.pdf", status: "verified" },
     lastUpdated: { value: "2026-12-20", status: "verified" },
   }
   ```
3. `src/config/resume.ts` automatically flips `document.status` from `"draft"` to `"approved"`, switches CTA labels from `"Download Draft CV"` to `"Download CV"`, and removes the draft disclaimer banner.

### 3.10 Update Availability Status

1. In `src/config/site.ts`, set `contact.availabilityState` (`status: "verified"`, `value: "available-work" | "selected-projects" | "open-collaboration" | "unavailable"`) and `contact.availability` (`status: "verified"`, `value: "<approved public message>"`).
2. Optionally update per-channel flags (`freelance`, `employment`, `collaboration`) in `src/config/availability.ts`.
3. Home, About, Contact, Resume, and Footer automatically synchronize.

### 3.11 Verify Social Links & Public Contact Email

In `src/config/site.ts`:

- Set `contact.email` (`status: "verified"`, `value: "you@yourdomain.com"`) if you want a public `mailto:` and copy button exposed.
- Set verified HTTPS URLs and `status: "verified"` for `github`, `linkedin`, `x`, or `instagram` inside `siteConfig.socials`.
- Unverified or `null` entries stay cleanly hidden from Navigation, Footer, Contact, Resume, Command Palette, and Schema.org `sameAs`.
- **Server-only delivery credentials (`RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, rate-limit keys) belong strictly in `.env.local` / hosting secrets — NEVER in `src/config/` or `src/data/`.**

---

## 4. Content Authoring Standards

- **Project Titles:** Concise and recognizable (`StaffSphere`, `Relay`, `Property25`).
- **Descriptions:** Specific, factual, and grounded in real architecture or user workflows — avoid generic AI filler ("revolutionizing", "cutting-edge synergy").
- **Experience & Contribution:** State exact responsibilities and personal scope clearly; never fabricate team sizes, revenue, user counts, or performance percentages.
- **Zero Unverified Claims:** Keep unfinished items marked `"draft"` or `"pending-approval"` so they never publish accidentally.

---

## 5. Content Validation & CI Commands

```bash
# Run deterministic schema, cross-reference, disk-asset, and security leak checks (dev-safe)
npm run content:check

# Strict pre-launch gate (fails if demo assets, draft resume, or missing domain/socials remain)
npm run content:check -- --strict

# Run full unit & content regression suite (200 tests)
npm run test:projects
```

---

## 6. Future Headless CMS Integration Boundary

`src/lib/content/provider.ts` defines a lightweight, **read-only** `ContentProviderAdapter` contract (`providerId`, `readOnly: true`, `getBundle()`, `getPublishedProjects()`, `getProjectBySlug()`, `getApprovedTestimonials()`).

- Today, `localContentProvider` (`src/lib/content/server.ts`) implements this interface using local TypeScript registries with zero external dependencies.
- If a headless CMS (**Sanity**, **Payload**, or **Contentful**) is introduced later:
  1. Implement a read-only adapter returning a `PortfolioContentBundle` validated through `validatePortfolioContentBundle()`.
  2. Keep CMS tokens strictly server-side (`import "server-only"`), fetch at build/ISR time, and never expose public write APIs.
