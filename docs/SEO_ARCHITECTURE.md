# SEO, Metadata, Structured Data & Sitemap Architecture (Prompt 17)

> Documents dynamic per-project metadata generation, truthful Schema.org JSON-LD serialization, and canonical sitemap integration for Sumit Thakur's portfolio.

---

## 1. Dynamic Case Study Metadata (`generateMetadata`)

Implemented in `src/app/work/[slug]/page.tsx` via `buildProjectMetadata(project)` (`src/lib/projects/seo.ts`):

- **Title Format**: `<Project Title> — Sumit Thakur` (via root layout `title.template: "%s — Sumit Thakur"`).
- **Description**: Uses verified `project.seo.description ?? project.summary` (zero exaggerated marketing claims).
- **Canonical URL**: `/work/<slug>` resolved against `metadataBase` (`NEXT_PUBLIC_SITE_URL`).
- **Open Graph & Twitter**:
  - `openGraph.type: "article"`, `locale: "en_IN"`, `siteName: "Sumit Thakur"`, full canonical URL, title, and description.
  - Emits `openGraph.images` and `twitter.card: "summary_large_image"` **only** when a verified `seo.ogImage` or `assets.cover` exists (falls back cleanly to `twitter.card: "summary"` otherwise — never emits broken image URLs).
- **Unpublished / Unknown Protection**: `generateMetadata` calls `getPublishedProjectBySlug(slug)` and returns generic `{ title: "Project Not Found", robots: { index: false, follow: false } }` for unknown or unpublished slugs so private project titles never leak in `<head>`.

---

## 2. Truthful Schema.org JSON-LD (`buildProjectJsonLd` + `serializeJsonLd`)

Each published `/work/[slug]` page embeds a single `<script type="application/ld+json">` block:

- **Entity Type Selection (`project.seo.schemaType`)**:
  - `WebApplication`: `StaffSphere`, `Relay`, `Property25`, `Portmic`
  - `SoftwareApplication`: `AI Voice Calling Agent`
  - `CreativeWork`: `Oops We Did It`
- **Verified Properties Only**: `@context`, `@type`, `name`, `description`, `url`, `creator` (`Person` — Sumit Thakur), `applicationCategory` / `genre`, plus optional `image`, `sameAs` (strictly validated public external URLs), and `keywords` (strictly verified `technologies`).
- **Strictly Excluded**: Zero fabricated `aggregateRating`, `review`, `offers` / pricing, `award`, `datePublished`, or user counts.
- **Injection Safety**: `serializeJsonLd()` escapes `<`, `>`, `&`, `\u2028`, and `\u2029` (`\u003c`, etc.) to prevent `</script>` breakouts and never renders raw untrusted HTML.

---

## 3. Sitemap Integration (`src/app/sitemap.ts`)

- Single authoritative sitemap consuming `navigationItems` + `getPublishedProjects()` from the canonical project registry.
- **Includes**: Static portfolio routes + every published `/work/<slug>` canonical URL (deduplicated).
- **Excludes**: Unpublished projects (`published: false`), `/design-system`, and arbitrary `/work?category=...&view=...` filter query combinations.
- **Modification Dates**: Emits `lastModified` **only** when a project supplies an actual verified ISO `seo.lastModified` (`YYYY-MM-DD`) — never invents timestamps.

---

## 4. Production Domain Configuration Requirement

- `getBaseUrl()` (`src/lib/utils.ts`) reads `process.env.NEXT_PUBLIC_SITE_URL` and falls back to `http://localhost:3000` in local development.
- **Pre-Launch Action**: Configure `NEXT_PUBLIC_SITE_URL` (e.g., `https://<verified-domain>`) in Vercel/production environment variables before final launch so canonical links, Open Graph URLs, JSON-LD `url`s, and `/sitemap.xml` emit the exact production domain.

---

## 5. Unified `Person` Structured Data Across `/about` & `/experience` (Prompts 21, 23 & 24)

Both `/about` (`about-person-jsonld`) and `/experience` (`experience-person-jsonld`) consume the single canonical `buildPersonJsonLd()` builder in [`src/lib/seo/about.ts`](../src/lib/seo/about.ts):

- **Verified Academic Alumni (`alumniOf`)**: Derived directly from published canonical education records (`Guru Gobind Singh Indraprastha University`, `@type: "CollegeOrUniversity"`).
- **Verified Ongoing Employment (`worksFor`) & Roles (`hasOccupation`)**: Emits `worksFor` strictly for verified `isCurrent === true` roles (never former employers, never `JobPosting`); cleanly omitted while `0` roles exist.
- **Verified Credentials (`hasCredential`) & Recognition (`award`)**: Maps published credentials to Schema.org `EducationalOccupationalCredential` (`name`, `credentialCategory`, `recognizedBy`)—strictly omitting private `credentialId` values—and published awards to `award` strings; cleanly omitted while `0` records exist.
- **Empty-Route Indexing Hygiene**: `/experience` sets `robots: { index: false, follow: true }` and is automatically excluded from `/sitemap.xml` while `0` verified roles exist. No separate indexable routes are generated for nonexistent credential collections.

---

## Prompt 25 & Phase 5 SEO Review

- Confirmed canonical `/about` metadata (`About — Sumit Thakur`), single semantic `<h1>`, zero empty placeholder sections, and unified Schema.org `Person` JSON-LD (`alumniOf` = verified GGSIPU; zero unapproved personal interests, hobbies, beliefs, credentials, or awards serialized into structured data).
- Verified production `/design-system?section=personal` returns true HTTP `404` and dev-only route emits `noindex, nofollow, nocache`. See `docs/PHASE_5_AUDIT.md`.

---

## Prompt 26 `/skills` Metadata, Sitemap & Structured Data

- **Metadata (`src/lib/seo/skills.ts` -> `buildSkillsMetadata`)**:
  - Title: `Skills & Technologies — Sumit Thakur` (via root title template).
  - Canonical URL: strictly `/skills` (client-side explorer query parameters are excluded from canonical tags, and no thin per-technology SEO routes are generated).
  - Open Graph & Twitter: `summary_large_image` reusing the approved `/opengraph-image`, with truthful keywords grounded solely in `siteConfig` roles (expanding to approved technology names ONLY when owner-approved technologies exist).
- **Structured Data (`buildSkillsJsonLd`)**:
  - Emits a single Schema.org `@graph` containing `BreadcrumbList` (`Home -> Skills`) plus the single canonical `Person` entity from `buildPersonJsonLd()` — appending ONLY owner-approved published technology names to `knowsAbout` without declaring duplicate `Person` entities or stuffing unverified keywords.
- **Sitemap (`src/app/sitemap.ts`)**:
  - Includes canonical `/skills` via `navigationItems` and strictly excludes `/design-system` (production HTTP `404`).
- **Verification**: Public `/skills` achieved **100 SEO** on both Desktop and Mobile Lighthouse audits.

---

## Prompt 28 — Services SEO, Indexing & Schema.org Policy (`src/lib/seo/services.ts`)

- **Canonical Path**: `/services` (`buildServicesMetadata` + `buildServicesJsonLd`).
- **Truthful Unpublished State (`0` approved services)**:
  - Emits `robots: { index: false, follow: true }` so search engines do not index unapproved placeholder service copy while still following links to verified case studies and `/contact`.
  - `src/app/sitemap.ts` automatically excludes `/services` until `publishedServices.length > 0`.
  - JSON-LD `@graph` emits canonical `WebPage` + `BreadcrumbList` only (`0` `Service` schema items).
- **Published State (`>= 1` owner-approved services)**:
  - Switches automatically to `robots: { index: true, follow: true }`, adds `/services` to `/sitemap.xml`, and emits an `ItemList` of Schema.org `Service` entities (`provider` linked to canonical `#person`, `serviceType`, `description`, `#service-<slug>` URL) with zero fabricated pricing or offers.
- **Verification**: Public `/services` achieved **100 Accessibility / 100 Best Practices / 100 Agentic Browsing** on Desktop & Mobile Lighthouse (SEO `66` solely due to the intentional `noindex, follow` gate while `0` services are approved).

---

## Prompts 29–30 — Process, FAQ & Inquiry Context SEO Decisions

- **No Duplicate Process/FAQ Routes**: Process (`/services#process`), Collaboration (`/services#collaboration`), and FAQ (`/services#faq`) live inside canonical `/services` with stable fragment anchors rather than creating fragmented indexable routes.
- **No Unnecessary `FAQPage` Structured Data**: `faqConfig.structuredData.emitFaqPageSchema = false` (per current Google Search eligibility guidance for personal portfolios).
- **Validated Inquiry Query Parameters**: `/contact` remains canonical at `/contact` (`alternates.canonical = "/contact"`) while safely validating `?service=`, `?type=`, `?source=`, `?project=`, and `?capability=` server-side without indexing query permutations or echoing untrusted strings.
