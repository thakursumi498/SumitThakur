# Technical SEO Setup & Launch Guide — Sumit Thakur Portfolio

This guide documents the complete technical SEO architecture implemented in **Phase 9.1**, along with the exact steps required when connecting the final production domain, Google Search Console, and Bing Webmaster Tools.

---

## 1. Production Domain & Environment Configuration

No production domain has been invented or hardcoded. All canonical URLs, Open Graph URLs, JSON-LD entity `@id`s, `sitemap.xml`, and `robots.txt` derive dynamically from `NEXT_PUBLIC_SITE_URL` (`src/lib/utils.ts` -> `src/config/seo.ts`).

### Required Production Environment Variables

| Variable                               | Production Value                               | Preview / Staging Value         | Purpose                                                                                                            |
| -------------------------------------- | ---------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                 | `https://yourdomain.com` _(no trailing slash)_ | Preview deployment URL or omit  | Canonical origin for `metadataBase`, canonical tags, OG URLs, JSON-LD, sitemap, and robots                         |
| `NEXT_PUBLIC_ENABLE_INDEXING`          | `true` after owner approval                    | Always off on Vercel Preview    | Indexing defaults off and requires a valid production HTTPS origin                                                 |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | _(optional token from Search Console)_         | _(leave blank)_                 | Renders `<meta name="google-site-verification" ...>` in `src/app/layout.tsx`                                       |
| `NEXT_PUBLIC_BING_SITE_VERIFICATION`   | _(optional token from Bing Webmaster)_         | _(leave blank)_                 | Renders `<meta name="msvalidate.01" ...>` in `src/app/layout.tsx`                                                  |
| `NEXT_PUBLIC_RESUME_NOINDEX`           | `true` if the owner prefers to exclude the CV  | Whole deployment uses `noindex` | Controls resume page metadata, sitemap inclusion and the `X-Robots-Tag` on PDFs under `/resume/` and `/documents/` |

---

## 2. Metadata Architecture

- **Centralized configuration:** `src/config/seo.ts` (reusing `siteConfig`, `personalProfile`, `resumeConfig`, and `featureFlags` as the single source of truth).
- **Shared metadata & canonical builders:** `src/lib/seo/canonical.ts` (`normalizeCanonicalPath`, `buildCanonicalUrl`, `resolveRobotsDirectives`, `buildRouteMetadata`).
- **Root metadata (`src/app/layout.tsx`):** Sets `metadataBase`, `applicationName`, default title + `%s — Sumit Thakur` template, keywords, authors, OG/Twitter defaults, optional webmaster verification tokens, and environment-aware robots defaults. Deliberately **omits** a root `alternates.canonical` so 404 pages never inherit a misleading homepage canonical tag.
- **Unique Route Metadata:**
  - `/` — Explicit homepage title, verified description, canonical `/`.
  - `/work` — `Selected Work — Sumit Thakur`, canonical `/work` (canonicalizes `?category=...&view=...`).
  - `/work/[slug]` — Dynamic `generateMetadata` from `src/content/projects/` via `buildProjectMetadata()`, canonical `/work/[slug]`, and HTTP 404 + `noindex, nofollow` for unknown/unpublished slugs.
  - `/about` — `buildAboutMetadata()`, canonical `/about`, `openGraph.type: "profile"`.
  - `/services` — `buildServicesMetadata()`, sets `noindex, follow` automatically while 0 commercial service offerings are owner-approved.
  - `/skills` — `buildSkillsMetadata()`, canonical `/skills`.
  - `/experience` — `buildExperienceMetadata()`, sets `noindex, follow` automatically while 0 verified employment entries are published.
  - `/contact` — Canonical `/contact` (canonicalizes `?type=...&service=...` inquiry prefill links without exposing user input).
  - `/resume` — `buildResumeMetadata()`, respects `resumeConfig.visibility.allowSearchIndexing` and canonicalizes `?view=recruiter`.
  - `/playground` — `Creative Playground — Sumit Thakur`, canonical `/playground`, gated by `featureFlags.playgroundEnabled` and `seoConfig.playgroundIndexingEnabled`.
  - `/design-system` — Blocked with HTTP 404 in production via `src/proxy.ts`, marked `noindex, nofollow`, and excluded from sitemap/robots.

---

## 3. Canonical URL Policy

- **Absolute origin** derived from `NEXT_PUBLIC_SITE_URL`.
- **No trailing slashes** on non-root routes (`/work`, `/work/staffsphere`, `/about`); root remains `/`.
- **Query/hash stripping:** Equivalent filter/view/prefill URLs (`/work?category=ai-automation`, `/contact?type=job`, `/resume?view=recruiter`) canonicalize cleanly to their base path.
- **404 safety:** Missing routes (`not-found.tsx` and `/work/[slug]/not-found.tsx`) return HTTP 404 + `noindex` with zero canonical URL tags.

---

## 4. Sitemap & Robots Configuration

### Dynamic XML Sitemap (`src/app/sitemap.ts`)

- Outputs canonical URLs for indexable public routes and all published projects (`getPublishedProjects()`).
- Automatically excludes: draft/unpublished projects, unpublished `/experience` or `/services` shells, `/resume` (when `allowSearchIndexing: false`), `/playground` (when disabled), `/api/*`, `/design-system`, and query-parameter variants.
- Returns `[]` on preview/noindex deployments (`VERCEL_ENV=preview` or `NEXT_PUBLIC_ENABLE_INDEXING=false`).
- Emits `<lastmod>` **only** when a verified `project.seo.lastModified` exists (never synthesizes `new Date()`).

### Environment-Aware Robots (`src/app/robots.ts` & `next.config.ts`)

- **Production (`indexingEnabled === true`):** Allows `/` (keeping `/_next/static/` CSS and JS fully crawlable), disallows `/api/` and `/design-system`, and points to `/sitemap.xml`.
- **Preview / Staging (`indexingEnabled === false`):** Emits `X-Robots-Tag: noindex, nofollow` (via `next.config.ts`) and `<meta name="robots" content="noindex, nofollow">` while keeping public HTML crawlable so search engines can actually read the `noindex` directive (per Google Search Central best practices), and omits the `sitemap` reference.
- **Security note:** Neither `robots.txt` nor `noindex` is an access control mechanism; never publish private documents under `public/`.

---

## 5. Structured Data (JSON-LD)

Implemented via typed builders in `src/lib/seo/json-ld.ts`, `src/lib/seo/about.ts`, `src/lib/projects/seo.ts`, `src/lib/seo/services.ts`, `src/lib/seo/skills.ts`, and rendered safely via `<JsonLdScript>` (`src/components/seo/JsonLdScript.tsx`) with HTML/script-injection escaping (`serializeJsonLd`).

| Route                                | Schema.org `@graph` Entities                                                                      | Notes                                                      |
| ------------------------------------ | ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `/`                                  | `WebSite` (`#website`) + `Person` (`#person`)                                                     | Zero fake `SearchAction`; verified personal fields only    |
| `/about`                             | `ProfilePage` (`mainEntity: #person`) + `Person` + `BreadcrumbList`                               | Omits unverified portrait/socials/employers until approved |
| `/work`                              | `CollectionPage` + `ItemList` (all published projects) + `BreadcrumbList`                         | Links directly to canonical `/work/[slug]` URLs            |
| `/work/[slug]`                       | `WebApplication` / `SoftwareApplication` / `CreativeWork` (`creator: #person`) + `BreadcrumbList` | Zero fake ratings, reviews, pricing, or release dates      |
| `/services`                          | `BreadcrumbList` + `Person` + `Service` _(only for approved services)_                            | Zero fake `Organization` or `LocalBusiness` markup         |
| `/skills`                            | `BreadcrumbList` + `Person` _(with approved `knowsAbout`)_                                        | Zero fabricated skill scores                               |
| `/contact`, `/resume`, `/playground` | `BreadcrumbList`                                                                                  | Matches real site hierarchy                                |

---

## 6. Social Sharing Images & Brand Icons

- **Reusable 1200 × 630 PNG renderer:** `src/lib/seo/og-image.tsx` (Charcoal `#1C1D20`, Pure White `#FFFFFF`, Neutral Grey `#999D9E`, Electric Blue `#455CE9`, `ST` badge, zero external network requests).
- **Route-specific colocated Open Graph images:**
  - `src/app/opengraph-image.tsx` (Default / Home)
  - `src/app/work/opengraph-image.tsx` (Selected Work)
  - `src/app/work/[slug]/opengraph-image.tsx` (Dynamic SSG per published project with safe fallback for unknown slugs)
  - `src/app/about/opengraph-image.tsx` (About Profile)
  - `src/app/contact/opengraph-image.tsx` (Contact)
  - `src/app/resume/opengraph-image.tsx` (Resume)
  - `src/app/playground/opengraph-image.tsx` (Creative Playground)
- **Icons:** Crisp vector `src/app/icon.svg` + `180 × 180` PNG `src/app/apple-icon.tsx` (`ST` monogram, zero unnecessary PWA manifest overhead).

---

## 7. Updating Project Metadata & Resume Indexing Policy

### Adding or Updating a Project

1. Edit the project entry in `src/content/projects/`.
2. Optionally set `seo.title`, `seo.description`, `seo.keywords`, `seo.lastModified` (real ISO date only), or `seo.ogImage` (verified real cover). If `seo.ogImage` is omitted, `/work/[slug]/opengraph-image` automatically renders a branded card.
3. Run `npm run test:projects && npm run build` to verify registry validation, static param generation, and metadata uniqueness.

### Controlling Resume Indexing

1. Set `resumeConfig.visibility.allowSearchIndexing` to `false` in `src/config/resume.ts` to emit `<meta name="robots" content="noindex, follow">` and remove `/resume` from `/sitemap.xml`.
2. Set `NEXT_PUBLIC_RESUME_NOINDEX=true` in deployment environment variables to add `X-Robots-Tag: noindex` to `/resume/*.pdf`.
3. If the resume must remain private, remove the PDF from `public/resume/` rather than relying on `noindex`.

---

## 8. Google Search Console Setup Checklist

1. Connect the approved production custom domain in your hosting provider (e.g., Vercel) and set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com` + `NEXT_PUBLIC_ENABLE_INDEXING=true`.
2. Open [Google Search Console](https://search.google.com/search-console/about) and add a **Domain property** (preferred via DNS TXT record) or **URL-prefix property**.
3. If using HTML meta-tag verification, paste the verification code into `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` and redeploy.
4. Confirm verification succeeds in Search Console.
5. Submit `https://yourdomain.com/sitemap.xml` under **Sitemaps**.
6. Run **URL Inspection** on `/`, `/work`, `/about`, and a representative case study (`/work/staffsphere`).
7. Request indexing for key landing routes if needed.
8. Monitor **Pages / Indexing**, **Core Web Vitals**, and **Search Performance** periodically. _(Note: Structured data and sitemap submission aid discovery and understanding but do not guarantee indexing, rich results, or specific rankings.)_

---

## 9. Bing Webmaster Tools Setup (Optional)

1. Open [Bing Webmaster Tools](https://www.bing.com/webmasters/) and add your production domain (or import directly from a verified Google Search Console property).
2. If verifying via meta tag, set `NEXT_PUBLIC_BING_SITE_VERIFICATION` in production environment variables and redeploy.
3. Submit `https://yourdomain.com/sitemap.xml`.
4. Use **URL Inspection** and **Site Scan** periodically to monitor crawl health.

---

## 10. Pre-Launch SEO Deployment Checklist

- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS production domain (no trailing slash).
- [ ] Confirm owner approval before enabling `NEXT_PUBLIC_ENABLE_INDEXING=true` in Production. Verify the preview `noindex` response and the approved resume visibility.
- [ ] Replace draft portrait/mockup assets and update verified `siteConfig.socials` / `siteConfig.contact.email` once approved.
- [ ] Verify `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, and `/work/staffsphere/opengraph-image` on the live domain.
- [ ] Run external validators once publicly reachable: [Google Rich Results Test](https://search.google.com/test/rich-results), [Schema Markup Validator](https://validator.schema.org/), and social card previewers.

---

## 11. Known Limitations

- **Production domain not yet connected:** Until `NEXT_PUBLIC_SITE_URL` is configured to a real HTTPS custom domain, local builds default to `http://localhost:3000`.
- **External live validators:** Google Rich Results Test, Schema Markup Validator, and social network scrapers require a publicly reachable HTTPS URL and therefore cannot be executed against `localhost` prior to deployment.
- **Owner-gated profile fields:** Unverified social links (`sameAs`), direct contact email, unapproved real portraits (`Person.image`), and unconfirmed commercial service scopes/roles remain intentionally omitted from public structured data and metadata until verified.
