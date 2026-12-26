# Technology Graph Architecture & Relationship Policy (Prompt 27)

## Single-Source Graph Model

The interactive ecosystem extends Prompt 26's canonical technology registry without creating a second registry:

- **Types**: `src/types/ecosystem.ts` (re-exported via `src/types/index.ts`)
  - `TechnologyGraphNode`: derived directly from `PublishedTechnology` (`id`, `entityId`, `entityType`, `slug`, `label`, `shortName`, `categoryId`, `categoryTitle`, `categoryIds`, `icon`, `brandColor`, `description`, `approvedUsageContext`, `usageLabel`, `featured`, `displayOrder`, `preferredClusterId`, `visualWeight: 1 | 2 | 3`, `relatedProjects`, `relatedExperience`, `relatedCredentials`, `relatedCapabilityIds`). Note: `visualWeight` strictly expresses featured/usage presentation priority, never an arbitrary proficiency score.
  - `TechnologyRelationshipRecord` / `PublishedTechnologyRelationship`: typed edge connecting two published nodes with `relationshipType` (`used-together`, `framework-of`, `runtime-for`, `integrates-with`, `supports-capability`, `used-in-project`, `related-technology`), `direction` (`undirected` | `directed`), `scope` (`general-technical` | `owner-verified`), human-readable `publicDescription`, optional verified `relatedProjectIds` / `relatedCapabilityIds`, `displayPriority`, `ownerApproved`, and `published`.
- **Server-Only Authoring Store**: `src/data/technologies.ts` (`ownerApprovedRelationships: []` — strictly empty until Sumit confirms real technology & project pairings).
- **Server Loader**: `getPublishedTechnologyGraph()` in `src/lib/technologies/server.ts` (`import "server-only"`).

---

## Relationship Evidence Rules (Zero Fabrication)

1. **General vs. Owner-Verified Distinction**: Every relationship explicitly declares `scope: "general-technical"` (e.g., Next.js is built on React) or `scope: "owner-verified"` (backed by approved project or experience evidence). General technical compatibility is NEVER presented as personal production experience.
2. **Strict Publication Gate**: Only relationships where `ownerApproved === true`, `published === true`, `devSpecimen !== true` (in production), and BOTH `sourceId` and `targetId` resolve to published nodes are emitted.
3. **Graceful Missing-Content Handling**:
   - `< 2` published technologies -> `TechnologyEcosystemSection` returns `null` on `/skills`.
   - `>= 2` published technologies with `0` verified relationships -> renders canonical category grouping with a quiet factual note and `0` invented edges.

---

## Validation & Pure Selectors

- **Validation (`src/lib/technologies/graphValidation.ts`)**: `validateTechnologyGraph()` flags duplicate node IDs/slugs, blank labels, duplicate relationship IDs, missing/unpublished source or target nodes, self-connections, unsupported types/directions/scopes, blank descriptions, unapproved published edges, duplicate equivalent edges (`A<->B` undirected and `A->B` directed), unknown project/capability references, and owner-verified `used-in-project` edges missing `relatedProjectIds`.
- **Selectors (`src/lib/technologies/graphSelectors.ts`)**: `getTechnologyGraph`, `getPublishedGraphNodes`, `getPublishedGraphEdges`, `getFeaturedGraphNodes`, `getTechnologyNeighbors`, `getTechnologyRelationships`, `getRelationshipsByCategory`, `getRelationshipsByProject`, `getRelationshipsByCapability`, `getConnectedTechnologyIds`, `getTechnologySubgraph`, `getTechnologyGraphSummary`, `normalizeEcosystemViewParam`, `resolveDeepLinkedTechnologyId`, `resolveActivePauseReasons`, `shouldOrbitRun`.

---

## Adding a Verified Relationship

1. Confirm both source and target technologies are published in `ownerApprovedTechnologies` (`src/data/technologies.ts`).
2. Add a `TechnologyRelationshipRecord` to `ownerApprovedRelationships` in `src/data/technologies.ts` with a unique kebab-case `id`, accurate `relationshipType`, `direction`, honest `scope` (`"owner-verified"` or `"general-technical"`), concise `publicDescription`, verified `relatedProjectIds` / `relatedCapabilityIds` (if applicable), `ownerApproved: true`, and `published: true`.
3. Run `npm run typecheck && npm run test:projects` to verify referential integrity and collision bounds.

---

## Current Content Readiness & Known Limitations

- **Approved public relationships**: `0` (`ownerApprovedRelationships = []`), matching `0` approved technologies in Prompt 26; public `/skills` cleanly omits `TechnologyEcosystemSection` until owner confirmations are supplied.
- **Browser coverage**: Live Chrome Desktop (`1440×900`, `1920×1080`, `2560×1440`), Tablet (`768×1024`, `1024×768`), and Mobile (`320×568`–`430×932`, `844×390`) verified; cross-browser Firefox/WebKit checks were not executed in this Chrome-only environment.
