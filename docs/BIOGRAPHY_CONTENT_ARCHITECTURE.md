# Biography Content Architecture (`docs/BIOGRAPHY_CONTENT_ARCHITECTURE.md`)

> Prompt 22 of 50 — Type-Safe Schema, Server-Only Registry, Validation & Publication Pipeline

---

## 1. Architectural Principles

- **Server-First Data Boundary**: Raw biography chapters and `internalVerificationNote` strings live strictly inside `src/data/biography.ts`, guarded by `import "server-only"`.
- **Zero Client Draft Leakage**: Only the sanitized `PublishedBiographyData` object produced by `getPublishedBiography()` in `src/lib/biography/server.ts` crosses into `BiographySection`. Draft, review, unapproved, or empty chapters are dropped before serialization.
- **No Duplicate Registries or CMS Overhead**: Extends the existing centralized personal configuration architecture (`src/config/biography.ts` + `src/data/biography.ts`) and resolves project references directly from the canonical project registry (`src/lib/projects`). No CMS or database is introduced.

---

## 2. File & Module Map

| File                                                                                              | Responsibility                                                                                                                                                                                                                                                    | Runtime Boundary                         |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| [`src/types/biography.ts`](../src/types/biography.ts)                                             | Strict TypeScript types & discriminated unions (`BiographyChapter`, `BiographyContentBlock`, `BiographyMedia`, `BiographyStatement`, `BiographyConfiguration`, `PublishedBiographyChapter`, `PublishedBiographyData`, `BiographyValidationResult`)                | Shared Types                             |
| [`src/config/biography.ts`](../src/config/biography.ts)                                           | Layout measure (`65ch`, `1440px`), sticky nav threshold (`minimumChapters: 3`), reading time (`225 WPM`, `minimumWords: 220`), GSAP motion tokens, conclusion CTA (`/work`)                                                                                       | Shared Config                            |
| [`src/data/biography.ts`](../src/data/biography.ts)                                               | Canonical 6-chapter draft registry (`biographyChapters`) + optional `biographyDarkStatement` + `internalVerificationNote`                                                                                                                                         | **Server-Only (`import "server-only"`)** |
| [`src/lib/biography/validateBiography.ts`](../src/lib/biography/validateBiography.ts)             | Pure validator checking unique IDs/slugs, deterministic order, non-empty published headings/blocks, approved media/statements, valid published project IDs, and safety warnings                                                                                   | Shared Pure Logic                        |
| [`src/lib/biography/getBiographyReadingTime.ts`](../src/lib/biography/getBiographyReadingTime.ts) | Word counter & reading-time estimator (`225 WPM`, excludes decorative labels/eyebrows, suppresses under `220` words)                                                                                                                                              | Shared Pure Logic                        |
| [`src/lib/biography/getPublishedChapters.ts`](../src/lib/biography/getPublishedChapters.ts)       | Publication gate, asset-existence callback hook, layout fallback downgrader (`text-left-image-right` / `image-left-text-right` / `full-width-image` / `image-pair` → `text-led` when approved images are absent), canonical project resolver, dark statement gate | Shared Pure Logic                        |
| [`src/lib/biography/server.ts`](../src/lib/biography/server.ts)                                   | Server entrypoint (`getPublishedBiography()`, `validateRepositoryBiography()`) wiring `fs.statSync` existence checks against `public/` so broken local paths never render publicly                                                                                | **Server-Only (`import "server-only"`)** |
| [`src/lib/biography/index.ts`](../src/lib/biography/index.ts)                                     | Client-safe barrel exporting pure helpers only (never re-exports `server.ts` or `src/data/biography.ts`)                                                                                                                                                          | Client-Safe Barrel                       |

---

## 3. Publication Workflow (4-State Gate)

Every `BiographyChapter` declares an explicit `BiographyPublicationState`:

```ts
export type BiographyPublicationState = "draft" | "review" | "approved" | "published";
```

A chapter is emitted publicly by `getPublishedChapters()` **if and only if ALL five conditions hold**:

1. `chapter.publicationState === "published"`
2. `chapter.published === true`
3. `chapter.approvedForPublication === true`
4. `chapter.title.trim().length > 0`
5. At least one valid, sanitized public content block, approved media asset, or approved statement remains after filtering.

### Per-Item Sanitization Rules

- **Media (`BiographyMedia`)**: Must have `approvedForPublication: true`, non-empty `src` and `alt`, positive `width`/`height`, AND pass `assetExists(src)` (on the server, `publicAssetExists()` verifies the file physically exists inside `public/` via `fs.statSync`, blocking path traversal `..`). Unapproved or missing images are stripped; chapters whose chosen layout requires imagery automatically downgrade cleanly to `text-led`.
- **Statements & Quotations**: Require `approvedForPublication: true` and non-empty `text`. Unapproved statements/quotes are silently omitted from public payloads.
- **Related Projects (`relatedProjectIds` & `relatedProjectLink` blocks)**: Resolved exclusively against published entries in `getPublishedProjects()`. Invalid, unknown, or unpublished project IDs are discarded cleanly (and flagged by `validateBiography()`).
- **Internal Notes (`internalVerificationNote`)**: Never copied onto `PublishedBiographyChapter`.

---

## 4. Deterministic Ordering & Numbering

Published chapters are sorted ascending by `(a.order - b.order)` with deterministic fallback on `a.id.localeCompare(b.id)`. After sorting, `chapterIndex` (`1..N`) and zero-padded `formattedNumber` (`"01"`, `"02"`, …) are computed strictly across the **published** list so omitted draft chapters never create visual numbering gaps (e.g., skipping from `01` to `04`).

---

## 5. Automated Unit Test Coverage

[`tests/biography.test.ts`](../tests/biography.test.ts) validates the entire biography data layer in 7 test suites executed via `npm run test:projects`:

1. Publication gate exclusion (`draft`, `review`, `approved`, unapproved, empty-content chapters).
2. Deterministic chapter ordering, zero-padded numbering, and stripping of `internalVerificationNote`.
3. Missing photography & unapproved photography layout downgrade (`text-left-image-right` / `image-pair` / `full-width-image` → `text-led`, plus pair-to-single fallback when only primary media exists).
4. Canonical project reference resolution and stripping of unknown/unpublished project IDs.
5. Reading-time calculation (`225 WPM`, exclusion of decorative labels, suppression under `220` words).
6. Schema validation errors (duplicate IDs, duplicate slugs, missing headings, unapproved media/statements on published chapters, invalid project IDs).
7. Dark editorial statement gating (`approvedForPublication: false` suppression vs approved rendering) and sticky navigation `minimumChapters: 3` threshold.
