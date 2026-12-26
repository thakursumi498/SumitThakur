# Canonical Technology Registry & Icon Architecture (Prompt 26)

## Single Source of Truth Architecture

Prompt 26 unified previously split technology definitions (`src/config/technologies.ts` and `src/data/skills.ts`) into one canonical architecture:

1. **Canonical Vocabulary & Categories**: `src/config/technologies.ts`
   - Defines `SKILL_CATEGORIES` (12 stable categories) and `SKILL_CATEGORY_MAP`.
   - Defines `TECHNOLOGIES` (20 canonical technology vocabulary entries with stable IDs, kebab-case slugs, canonical names, `shortName` monograms, legacy case-study categories, `primaryCategoryId`, multi-category `categoryIds`, aliases, brand colors + dark-surface overrides, inline SVG icons, official & documentation URLs, and peer `relatedTechnologyIds`).
   - Preserves backward-compatible exports (`TECHNOLOGIES`, `TechnologyId`, `TECHNOLOGY_CATEGORIES`) consumed by case studies, Experience, and Resume.
   - `src/data/skills.ts` now derives strictly from canonical `TECHNOLOGIES` instead of maintaining duplicate hardcoded skill lists.
2. **Owner-Approved Public Records (Server-Only)**: `src/data/technologies.ts`
   - `ownerApprovedTechnologies`: `TechnologyRecord[]` (currently `[]` pending owner confirmation).
   - `engineeringCapabilitiesRecords`: `EngineeringCapability[]` (currently `[]` pending owner confirmation).
   - `technologyEvidenceRegistry`: `TechnologyEvidenceRecord[]` (strictly internal; never serialized to client bundles).
3. **Strict Types**: `src/types/technology.ts` (re-exported via `src/types/index.ts`).
4. **Validation**: `src/lib/technologies/validation.ts` (`validateTechnologyRegistry`, `isSafeTechnologyUrl`, `isValidHexColor`, `isSafeLocalIconPath`).
5. **Pure Selectors**: `src/lib/technologies/selectors.ts`
   - `getPublishedTechnologies`, `getFeaturedTechnologies`, `getTechnologyBySlug`, `getTechnologyCategoriesWithCounts`, `getTechnologiesByCategory`, `getTechnologiesByUsageStatus`, `getExploringTechnologies`, `searchTechnologies`, `filterTechnologies`, `getProjectsForTechnology`, `getExperienceForTechnology`, `getTechnologiesForProject`, `getPublishedCapabilities`, `normalizeTechnologyCategoryParam`, `normalizeTechnologyUsageParam`, `normalizeTechnologyViewParam`, `buildSkillsPageData`.
6. **Server Loader**: `src/lib/technologies/server.ts` (`import "server-only"`)
   - `getPublishedSkillsData()` joins `ownerApprovedTechnologies` and `engineeringCapabilitiesRecords` against `getPublishedProjects()`, `getProfessionalHistory()`, and `getPublishedCredentials()` to compute bidirectional links without duplicating arrays.

---

## 12 Canonical Technology Categories

| ID             | Title                     | Short Label    |
| -------------- | ------------------------- | -------------- |
| `languages`    | Programming Languages     | Languages      |
| `frontend`     | Frontend Engineering      | Frontend       |
| `backend`      | Backend & APIs            | Backend        |
| `databases`    | Databases & Storage       | Databases      |
| `ai-ml`        | AI & Machine Learning     | AI & ML        |
| `automation`   | Automation & Integrations | Automation     |
| `creative`     | Creative Development      | Creative Dev   |
| `cloud-devops` | Cloud & DevOps            | Cloud & DevOps |
| `tools`        | Developer Tools           | Tools          |
| `design`       | Design & Prototyping      | Design         |
| `testing`      | Testing & Quality         | Testing        |
| `architecture` | System Architecture       | Architecture   |

---

## Qualitative Usage Classification (Zero Arbitrary Scores)

`TechnologyUsageStatus` replaces fake percentages, star ratings, and unverified year counts with truthful qualitative labels (`TECHNOLOGY_USAGE_LABELS` in `src/config/skills.ts`):

- `primary` -> **Primary stack**
- `regular` -> **Regularly used**
- `project-based` -> **Project experience**
- `familiar` -> **Familiar**
- `exploring` -> **Currently exploring**

---

## Technology Icon Architecture & Licensing

Component: `src/components/skills/TechnologyIcon.tsx`

- **Zero heavy icon-pack bundles**: Renders tiny inline monochrome vector SVG paths (`fill="currentColor"` and optional `strokePaths` with `stroke="currentColor"` — e.g. React's hollow atomic orbits), approved local static SVGs under `/icons/technologies/*.svg` (validated against path traversal), or crisp typographic monograms (`shortName` fallback).
- **Accessible by design**: Every icon wrapper carries `aria-hidden="true"`; technology names are always presented as real text.
- **Color treatment**: Defaults to monochrome `#1C1D20` on light surfaces (or `#FFFFFF` on dark surfaces); transitions to official `brandColor` (or contrast-safe `darkBrandColor` on `#1C1D20`) on hover or when `colorMode="brand"` is explicitly set.
- **Licensing & trademark notes**: Inline geometric silhouettes and monograms are original minimal vector paths authored for this codebase (zero third-party hotlinked icons and zero bundled trademark icon packs). Official product names and marks remain trademarks of their respective owners (documented per entry in `icon.licenseNote`). Before adding third-party `.svg` files under `public/icons/technologies/`, verify their license (e.g., CC0 / MIT / official brand press kit) and strip scripts/external refs.

---

## Maintenance Guides

### Adding a New Technology

1. Add its canonical vocabulary entry in `src/config/technologies.ts` (`TECHNOLOGIES`) with stable kebab-case `id`/`slug`, `primaryCategoryId`, `categoryIds`, `aliases`, valid hex `brandColor`, `https://` URLs, `icon` (including non-empty `monogram` fallback), and `relatedTechnologyIds`.
2. Once owner-confirmed with supporting evidence, add a `TechnologyRecord` in `src/data/technologies.ts` (`ownerApprovedTechnologies`) with `approvalStatus: "published"`, `published: true`, qualitative `usageStatus`, approved `description`, and any verified `relatedProjectIds` / `relatedExperienceIds` / `relatedCertificationIds`.
3. Add a corresponding internal evidence entry in `technologyEvidenceRegistry` (`src/data/technologies.ts`).
4. Run `npm run test:projects` and `npm run typecheck`.

### Adding a New Category

1. Add the kebab-case union member to `SkillCategoryId` in `src/types/technology.ts`.
2. Add the category record to `SKILL_CATEGORIES` in `src/config/technologies.ts` with deterministic `displayOrder`.

### Adding a Technology Icon

- **Inline SVG**: Set `icon.type = "svg-path"` with `viewBox: "0 0 24 24"`, filled silhouettes in `paths`, hollow stroked elements in `strokePaths` + `strokeWidth`, and a 2-character `monogram` fallback.
- **Local SVG file**: Place optimized, script-free SVG at `public/icons/technologies/<slug>.svg` (optional `-dark.svg` / `-light.svg`) and set `icon.type = "local-svg"`, `src: "/icons/technologies/<slug>.svg"`, and `monogram`.

### Linking a Technology to a Project or Experience Role

- **Project**: Add `{ technologyId: "<canonical-id>", usage: "<project-specific role>" }` to `technologyUses` in `src/content/projects/<slug>.ts`. `getPublishedSkillsData()` automatically derives the reverse project link on `/skills` without duplicating IDs, and project-specific usage text never overwrites the canonical technology description.
- **Experience**: Add canonical IDs to `technologyIds` on an approved role in `src/data/experience.ts` (or explicitly reference `relatedExperienceIds` on the `TechnologyRecord`). Only published roles are ever exposed.

---

## Prompt 27 Graph & Constellation Integration

The canonical registry now powers Prompt 27's Interactive Technology Ecosystem (`src/types/ecosystem.ts`, `src/config/ecosystem.ts`, server-only `ownerApprovedRelationships` in `src/data/technologies.ts`, `src/lib/technologies/{graphValidation,graphSelectors,server}.ts`, and `src/lib/visualization/{orbitLayout,clusterLayout,collisionDetection,connectionGeometry}.ts`) with zero duplicate technology definitions and zero WebGL/Three.js dependencies. See [TECHNOLOGY_GRAPH_ARCHITECTURE.md](./TECHNOLOGY_GRAPH_ARCHITECTURE.md) and [TECHNOLOGY_ECOSYSTEM.md](./TECHNOLOGY_ECOSYSTEM.md).
