# Project Data Architecture (Prompts 15–17)

This document defines the **single canonical project registry** (`src/content/projects/`), strict TypeScript data models (`src/types/project.ts`, `src/types/case-study.ts`), lookup & validation library (`src/lib/projects/`), and automated test suite (`tests/projects.test.ts`).

---

## 1. Canonical Source of Truth (Zero Competing Data Sources)

Every public and static surface — Homepage Selected Work, featured counts, `/work` archive, overlapping category filters, floating previews, dynamic `/work/[slug]` case studies, next-project navigation, and `/sitemap.xml` — reads strictly from **one** canonical registry:

| Module                      | Purpose                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/types/case-study.ts`   | Strict case study models: `ProjectStatus`, `CaseStudyStatus`, `ProjectTheme`, `ProjectImageAsset`, `ProjectVideoAsset`, `ProjectAssets`, `ProjectExternalLink`, `ProjectLinks`, 23-member discriminated union `CaseStudySection`, `ProjectSeo`, and validation report interfaces.                                                                                                                                                                                                                                                                                                                |
| `src/types/project.ts`      | Authoritative `ProjectInput` (concise authoring shape) and normalized JSON-serializable `Project` model.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| `src/content/projects/*.ts` | Individual canonical project modules (`staffsphere.ts`, `relay.ts`, `property25.ts`, `ai-voice-calling-agent.ts`, `portmic.ts`, `oops-we-did-it.ts`) registered in `src/content/projects/index.ts` (`PROJECT_REGISTRY`).                                                                                                                                                                                                                                                                                                                                                                         |
| `src/lib/projects/`         | Canonical factory (`defineProject`), queries (`getAllProjects`, `getPublishedProjects`, `getFeaturedProjects`, `getSelectedWorkProjects`, `getProjectBySlug`, `getPublishedProjectBySlug`, `getProjectsByCategory`, `getProjectCategories`, `getProjectCategoryCounts`, `getRelatedProjects`, `getNextProject`, `getPreviousProject`), security & schema validation (`isSafeExternalUrl`, `getPublicProjectLinks`, `getPrimaryProjectExternalLink`, `validateProject`, `validateProjectsCollection`), and SEO/JSON-LD helpers (`buildProjectMetadata`, `buildProjectJsonLd`, `serializeJsonLd`). |
| `src/config/projects.ts`    | Thin asset-spec (`PROJECT_ASSET_SPECS`), route href (`getProjectCaseStudyHref`), and media precedence helper (`getProjectPreviewMedia`, `getProjectThumbnailMedia`) delegating exclusively to `src/lib/projects/`.                                                                                                                                                                                                                                                                                                                                                                               |
| `src/data/projects.ts`      | Zero-data backwards-compatible re-export facade delegating to `PROJECT_REGISTRY` and `src/lib/projects/`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

---

## 2. Independent Status & Publication Model

- **`published` (`boolean`)**: Controls public visibility across routes, feeds, counts, next-project navigation, and `/sitemap.xml`. Private/draft projects remain strictly unreachable (`HTTP 404` on `/work/[slug]`).
- **`status` (`completed | in-progress | maintained | archived | unknown`)**: Reflects verified software lifecycle state independently of case study completeness.
- **`caseStudyStatus` (`draft | partial | complete`)**: Tracks authoring maturity of the case study without fabricating missing sections or exposing internal editorial notes publicly.

---

## 3. Discriminated-Union Section Architecture

`CaseStudySection` (`src/types/case-study.ts`) uses an exhaustive TypeScript discriminated union across 23 supported section types:
`overview`, `rich-text`, `challenge`, `solution`, `features`, `technology-stack`, `architecture`, `single-image`, `image-grid`, `gallery`, `laptop`, `browser`, `phone`, `tablet`, `multi-device`, `full-width-media`, `feature-media`, `asymmetric-media`, `video`, `process`, `results`, `quote`, `lessons-learned`.

- `ProjectSectionRenderer` enforces compile-time exhaustiveness (`never` assertion), skips `hidden: true` and empty sections automatically, and never performs raw HTML injection.

---

## 4. Validation & Automated Testing (`npm run test:projects`)

- `validateProjectsCollection()` checks unique IDs/slugs, lowercase kebab-case slugs, required titles/summaries, valid `workConfig.categories` references, publication consistency, unique section IDs, supported section types, safe public `http(s)` URLs (blocking `javascript:`, `data:`, `vbscript:`, credentials-in-URL), positive image dimensions, theme color validity, finite non-negative `displayOrder`, valid non-self `nextProjectSlug`, and `YYYY-MM-DD` `seo.lastModified`.
- Issues are cleanly categorized into **critical `errors`**, **non-blocking `warnings`**, and **informational `info`** (missing optional assets/metadata).
- Executed with zero extra test frameworks via Node's built-in `node:test` runner (`scripts/run-project-tests.mjs` + `tests/projects.test.ts`): **17/17 tests passing**.

---

## 5. Adding a Project or Work Category

See [PROJECT_CONTENT_GUIDE.md](./PROJECT_CONTENT_GUIDE.md) and [PROJECT_CONTENT_TEMPLATE.md](./PROJECT_CONTENT_TEMPLATE.md) for the complete 8-step workflow and copy-paste example template.
