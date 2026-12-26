# Professional Experience Data Architecture (`docs/PROFESSIONAL_EXPERIENCE_DATA.md`)

> Prompt 23 of 50 — Centralized Schema, Company Registry, 4-State Publication Gate & Validation

---

## 1. Single Source of Truth

All professional history data lives in one server-only registry shared by `/experience`, `/about` (`AboutExperiencePreview`), `/sitemap.xml`, and `Person` JSON-LD—zero duplicated arrays, zero database, and zero external CMS:

- **Types**: [`src/types/experience.ts`](../src/types/experience.ts)
- **Configuration**: [`src/config/experience.ts`](../src/config/experience.ts)
- **Server-Only Raw Records**: [`src/data/experience.ts`](../src/data/experience.ts) (`import "server-only"`)
- **Pure Validation & Sanitization**: [`src/lib/experience/registry.ts`](../src/lib/experience/registry.ts)
- **Pure Date & Duration Accounting**: [`src/lib/experience/dates.ts`](../src/lib/experience/dates.ts)
- **Server File-Existence & Resume Gate**: [`src/lib/experience/server.ts`](../src/lib/experience/server.ts) (`import "server-only"`)

---

## 2. Core Data Contracts

### `ExperienceOrganization` (Reusable Company Registry)

Organizations are declared once and referenced by `organizationId` across any number of roles (supporting multiple roles/promotions at the same company without duplicating metadata):

- Core fields: `id`, `name`, `contentStatus`, `published`, optional `publicationState`
- Optional verified metadata: `slug`, `displayName`, `website` (strictly `https://` + `isSafeExternalUrl`), `description`, `industry`, `location`, `brandColor`, `organizationType`, `logo` / `lightLogo` / `darkLogo` (`{ src, alt, width, height, approved: true }`).

### `ProfessionalExperience` (Role Record)

- Core fields: `id`, `slug`, `organizationId`, `roleTitle`, `period` (`startDate`, `datePrecision: "month" | "year"`, discriminated `isCurrent`), `contentStatus`, `published`, optional `publicationState`.
- Optional structured metadata: `employmentType` (`full-time | part-time | internship | contract | freelance | self-employed | apprenticeship | volunteer | other`), `location`, `workArrangement` (`remote | hybrid | on-site`), `teamName`, `department`, `industry`, `roleLevel`, `organizationDescription`, `roleDescription`, `summary`, `displayOrder`, `featured`.
- Nested approved arrays (each item independently gated by `ExperiencePublication`):
  - `responsibilities` (`{ text }`)
  - `contributions` (`{ id?, title, summary, technicalContext?, verifiedOutcome?, technologyIds?, relatedProjectIds? }`)
  - `achievements` (`{ text, evidenceId, measurement?: { metric, unit, baseline, result, period, approved: true } }`) — **`evidenceId` is strictly stripped before any public object is returned**.
  - `technologyIds` (validated against canonical `TECHNOLOGIES` in `src/config/technologies.ts`)
  - `relatedProjectIds` (validated exclusively against published non-draft case studies in `getPublishedProjects()`)

---

## 3. 4-State Publication Workflow & Strict Allowlist

Every record and nested bullet supports:

```ts
export type ExperiencePublicationStatus = "draft" | "review" | "approved" | "published";
```

A record renders publicly **if and only if**:

1. `contentStatus === "verified"`
2. `published === true`
3. `publicationState === undefined || publicationState === "published"`

`validateExperience()` fails closed if `published: true` is paired with `contentStatus: "draft"` or `publicationState: "draft" | "review" | "approved"`. `getPublishedExperiences()` maps strictly through an explicit allowlist—never passing `evidenceId`, unpublished bullets, draft roles, or `internalVerificationNote` into client payloads.

---

## 4. Deterministic Reverse-Chronological Sorting

`compareExperiences(a, b)` sorts published roles deterministically without mutating source arrays:

1. Ongoing roles first (`isCurrent === true` before `false`)
2. Most recent `endDate` descending
3. Most recent `startDate` descending
4. Explicit `displayOrder` ascending (when provided)
5. Stable `id` tie-break

---

## 5. Validation Rules Enforced (`validateExperience`)

- Unique kebab-case `organization.id`, `role.id`, and `role.slug`
- Duplicate employment fingerprint rejection (`organizationId|roleTitle|startDate|endDate`)
- Public role must reference a published verified organization
- Strict period validation via `validatePeriod()` (no future dates, no end before start, no current role with `endDate`, no mismatched precision)
- Strict HTTPS company websites (`isSafeExternalUrl`) and local company logo path pattern (`^/images/companies/<org-id>/[a-z0-9-]+\.(svg|webp|png)$`, plus server `fs.statSync` check in `server.ts` which also strips any `devSpecimen` flag)
- Validated `technologyIds` against `TECHNOLOGIES` and `relatedProjectIds` against published projects
- Verified non-empty responsibility texts, complete contributions, non-empty `evidenceId` on achievements, and finite approved measurement bounds
