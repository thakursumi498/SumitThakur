# Canonical Service Registry & Data Architecture (Prompt 28)

## 1. Source-of-Truth & Server-Only Boundary

All service definitions live in a single canonical, server-only registry:

- **Types**: `src/types/service.ts` (re-exported via `src/types/index.ts`)
- **Configuration & Motion Tokens**: `src/config/services.ts` (`servicesConfig`, `servicesMotionConfig`, `DELIVERABLE_TIER_LABELS`)
- **Canonical Server Registry**: `src/data/services.ts` (`import "server-only"`)
- **Validation**: `src/lib/services/validation.ts`
- **Pure Selectors & Reducers**: `src/lib/services/selectors.ts`
- **Server Assembly & Media Disk Verification**: `src/lib/services/server.ts` (`import "server-only"`)
- **SEO & Schema.org Builders**: `src/lib/seo/services.ts`

Unpublished records (`draft`, `pending-approval`, `review`, `approved`) and `privateNotes` never leave server modules and are never serialized into public client chunks.

## 2. Publication Lifecycle & Zero-Fabrication Enforcement

`ServicePublicationStatus`:

- `"draft"` — early internal note; never rendered publicly.
- `"pending-approval"` — candidate discipline awaiting explicit owner sign-off (current status of all 5 candidate records in `src/data/services.ts`); never rendered publicly.
- `"review"` / `"approved"` — internal review states; still excluded from public output.
- `"published"` — explicitly owner-approved for public `/services`, `HomeServicesPreview`, `/contact?service=<slug>`, `/sitemap.xml`, and `Schema.org Service` JSON-LD.

Records flagged `devSpecimen: true` are strictly excluded unless `allowDevSpecimens: true` is explicitly passed in the dev-only Section 96 playground (`/design-system?section=services`, which returns HTTP `404` in production).

## 3. Deliverable Tiers & Truthful Framing

Every `ServiceDeliverable` requires a truthful `tier`:

- `"typical"` (`Typical`) — standard scope component usually included.
- `"optional"` (`Optional`) — available when relevant to project goals.
- `"project-dependent"` (`Project-dependent`) — depends on product architecture and engagement scope.

`validateServiceRegistry()` automatically flags prohibited commercial guarantees (e.g., `"guaranteed"`, `"100% uptime"`, `"money-back"`, `"instant results"`, `"fixed 24-hour delivery"`) as validation warnings/errors, validates unique IDs/slugs, safe media paths (`isSafeServiceMediaSrc`), non-empty diagram nodes, and cross-registry references against published capabilities, technologies, and projects.

## 4. Pure Selectors & Helpers (`src/lib/services/selectors.ts`)

1. `getPublishedServices(records, options)`
2. `getFeaturedServices(records, options)`
3. `getServiceBySlug(records, slug, options)`
4. `getServiceById(records, id, options)`
5. `getServicesByCategory(records, category, options)`
6. `getServiceCategories(records, options)`
7. `getServicesForProject(records, projectId, options)`
8. `getServicesForTechnology(records, technologyId, options)`
9. `getServicesForCapability(records, capabilityId, options)`
10. `getRelatedProjectsForService(service, publishedProjects)`
11. `getRelatedTechnologiesForService(service, publishedTechnologies)`
12. `getServiceMedia(service, mediaVerifier)`

Additional pure utilities: `buildServiceAnchorId`, `buildServiceContactHref`, `resolveContactServiceContext`, `resolveDeepLinkedServiceId`, `reduceServiceAccordionState`, and `buildServicesPageData`.

## 5. SEO & Structured Data Policy (`src/lib/seo/services.ts`)

- **When `0` services are published**:
  - `robots: { index: false, follow: true }`
  - `/services` is omitted from `src/app/sitemap.ts`
  - `buildServicesJsonLd()` emits only canonical `WebPage` + `BreadcrumbList` (`0` `Service` schema items)
- **When `>= 1` owner-approved services are published**:
  - `robots: { index: true, follow: true }`
  - `/services` is automatically included in `/sitemap.xml`
  - `buildServicesJsonLd()` emits `WebPage` + `BreadcrumbList` + `ItemList` of Schema.org `Service` entities (`provider` linked to canonical `#person`, `serviceType`, `description`, `url` anchored to `#service-<slug>`), strictly omitting pricing/offers unless explicitly approved.

## 6. How to Publish an Approved Service Safely

1. Complete owner sign-off in `docs/SERVICE_CONTENT_QUESTIONNAIRE.md`.
2. Update the chosen candidate record in `src/data/services.ts`:
   - Confirm title, summary, description, deliverables (with honest tiers), use cases, related technology/capability/project IDs, and CTA copy.
   - Attach an approved local asset under `public/images/services/` (or an illustrative diagram / typography-led visual) with `publicationStatus: "published"`.
   - Change the service's `publicationStatus` from `"pending-approval"` to `"published"`.
3. Run `npm run typecheck && npm run lint && npm run test:projects && npm run build`.
4. `/services`, `HomeServicesPreview`, `/contact?service=<slug>`, `/sitemap.xml`, and `Schema.org Service` JSON-LD activate automatically with zero component changes.
