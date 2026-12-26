# Personal Identity Architecture & Content Approval Workflow

Documents the centralized TypeScript schema, server-only data registry, pure validation layer, privacy enforcement, and 4-state publication workflow introduced in Prompt 25.

---

## 1. File Architecture (Single Source of Truth)

| Layer             | Files                                                       | Responsibility                                                                                                                                                                                                                                                                                          |
| ----------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Types**         | `src/types/personal.ts` (exported via `src/types/index.ts`) | Strongly typed contracts for `PersonalPhilosophy`, `PersonalManifestoItem`, `PersonalValue`, `WorkingPrinciple`, `PersonalInterest`, `PersonalPhotography`, `PersonalAmbition`, `FutureDirection`, `PersonalStatement`, `AboutConclusionPropsData`, `AboutPageChapter`, and `PublishedPersonalContent`. |
| **Config**        | `src/config/personal.ts`                                    | Centralized section visibility defaults, motion tokens (`personalMotionConfig`), display category labels, and verified canonical internal routes (`VERIFIED_ABOUT_RELATED_ROUTES`).                                                                                                                     |
| **Server Data**   | `src/data/personal.ts` (`import "server-only"`)             | Canonical storage for owner-approved personal content. Currently empty/null until Sumit Thakur approves real content via `docs/PERSONAL_CONTENT_QUESTIONNAIRE.md`.                                                                                                                                      |
| **Validation**    | `src/lib/personal/validatePersonalContent.ts`               | Pure validator checking unique IDs/slugs, approval consistency, safe `https://` URLs, path-traversal-safe `/images/` paths, positive photo dimensions, and canonical project/experience references.                                                                                                     |
| **Selectors**     | `src/lib/personal/getPublishedPersonalContent.ts`           | Pure publication filters, deterministic `displayOrder` sorting, tabular numbering, `deriveAboutPageChapters()`, `resolveAvailabilityForConclusion()`, and `resolvePublicAboutConclusion()`.                                                                                                             |
| **Server Loader** | `src/lib/personal/server.ts` (`import "server-only"`)       | Verifies local `/images/*` assets exist on disk via `fs.statSync`, strips `reviewNote` and `privacyNotes`, rejects `devSpecimen` records, and joins verified projects and experiences.                                                                                                                  |

---

## 2. Four-Stage Editorial Approval Workflow

Every content-dependent personal record carries `approvalStatus: "draft" | "owner-review" | "approved" | "published"` and `published: boolean`:

1. **`draft`**: Proposed or in-progress wording. Excluded from public output.
2. **`owner-review`**: Pending explicit confirmation from Sumit Thakur. Excluded from public output.
3. **`approved`**: Confirmed authentic, staged prior to publication (`published: false`). Excluded from public output.
4. **`published`**: Confirmed authentic AND explicitly marked `published: true` (and `devSpecimen !== true`). Eligible for public SSR rendering.

Personal opinions and values do not require third-party certification, but they **must** be explicitly authored or approved by the portfolio owner before publication.

---

## 3. Privacy & Anti-Leakage Guarantees

- `src/data/personal.ts` and `src/lib/personal/server.ts` enforce `import "server-only"`.
- `reviewNote`, `privacyNotes`, and `devSpecimen` records are stripped/rejected prior to passing props to Client Components.
- `PersonalPhotography` requires `publicationApproval === true`, `published === true`, non-empty `alt`, positive `width`/`height`, safe `/images/` path, and `fs.statSync` verification on disk.
- Production `/design-system*` routes return true HTTP `404` via `src/proxy.ts` and `notFound()`, preventing any development specimen copy or SVG fixtures from entering production HTML or client JS bundles.
