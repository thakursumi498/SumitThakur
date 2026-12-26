# Project Content Management Guide (Prompt 17)

> Developer-friendly workflow for adding, updating, validating, and unpublishing projects without modifying individual pages or duplicating project data.

---

## 1. Adding a New Project (8 Steps)

1. **Create a project content file** in `src/content/projects/<slug>.ts` using `defineProject(...)` (copy the structure from [PROJECT_CONTENT_TEMPLATE.md](./PROJECT_CONTENT_TEMPLATE.md)).
2. **Author only verified facts**: Supply required identity (`id`, `slug`, `title`, `summary`, `primaryCategory`, `categories`, `featured`, `published`, `displayOrder`, `status`, `caseStudyStatus`) and only verified optional metadata (`role`, `services`, `technologies`, `client`, `year`, `duration`, `links`). Omit anything unverified.
3. **Add verified project assets** under `public/images/projects/<slug>/` (`thumbnail.webp`, `preview.webp`, `cover.webp`, screenshots) with explicit `width`, `height`, and descriptive `alt` text. Never commit sensitive credentials, private dashboards, or unapproved client imagery.
4. **Assign valid Work categories** from `workConfig.categories` (`full-stack`, `ai-automation`, `web-development`, `digital-products`).
5. **Configure visibility & ordering**: Set `published`, `featured`, `displayOrder`, `status`, and `caseStudyStatus` independently.
6. **Compose optional case study sections**: Add only relevant sections from the discriminated-union types in `src/types/case-study.ts`. Reorder freely or mark incomplete sections `hidden: true`.
7. **Register & validate**: Export and append the project in `src/content/projects/index.ts`, then run:
   ```bash
   npm run test:projects && npm run typecheck && npm run lint
   ```
8. **Verify the live route**: Visit `/work/<slug>`, `/work`, `/`, and `/sitemap.xml` — the new project automatically appears in Homepage Selected Work (if `featured: true`), Work archive, category filters, dynamic counts, static params, next-project navigation, and sitemap.

---

## 2. Updating an Existing Project

- Edit the single file `src/content/projects/<slug>.ts`.
- All dependent surfaces (Homepage, `/work`, floating previews, `/work/[slug]`, Next Case, and `/sitemap.xml`) update automatically on the next build/refresh.
- Preserve existing `slug` values once shared externally so bookmarked URLs and indexed links do not break.

---

## 3. Unpublishing or Staging a Draft Project

- Set `published: false` in `src/content/projects/<slug>.ts`.
- Immediate effect across the entire portfolio:
  - Excluded from `generateStaticParams()` and `/sitemap.xml`.
  - `/work/<slug>` immediately returns **HTTP `404 Not Found`** with generic `"Project Not Found"` metadata (zero private metadata leakage).
  - Automatically hidden from Homepage Selected Work, `/work` archive, category counts, related projects, and `getNextProject` / `getPreviousProject`.
- Note: Do **not** store secrets, private repository URLs, or confidential customer data in TypeScript files even when `published: false`.

---

## 4. Security & Privacy Review Rules

Before flipping any project or asset to `published: true` / `visibility: "public"`:

- Verify zero API keys, access tokens, database credentials, internal IPs, or private endpoints appear in copy or screenshots.
- Keep private repositories marked `visibility: "private"` (or omit `links.github` altogether).
- Confirm all external URLs use public `https://` (`validateProject` rejects `javascript:`, `data:`, `vbscript:`, credentials-in-URL, and malformed links).
- Ensure client names, testimonials, and metrics are factually verified and approved for public display.

## Storytelling authoring

Record substantive claims and publication approval in the [evidence inventory](./PROJECT_CONTENT_EVIDENCE.md). Compose the narrative with the typed section variants in the [storytelling system](./PROJECT_STORYTELLING_SYSTEM.md). Keep the verified identity and add an authored overview when there is further verified context. Put additional verified capabilities in `features` and reference them from the showcase or explorer. Use the [technology registry](./PROJECT_TECHNOLOGY_REGISTRY.md) for stack, rationale and cross-references.

Run `npm run test:projects` before browser review. The production build validates the collection before generating work routes. The [privacy guide](./PROJECT_CONTENT_PRIVACY.md) describes approval, redaction and use of restricted evidence.

---

## Adding Cinematic Media (Prompt 18)

1. Place verified, privacy-sanitised files in `public/images/projects/<slug>/` (`cover.webp`, `desktop-01.webp`, `mobile-01.webp`, `gallery-01.webp`, …) and optional `public/videos/projects/<slug>/` (`demo.mp4` + `poster.webp` + optional `captions.vtt`). Create folders only when real files exist.
2. Reference them from `src/content/projects/<slug>.ts` — `assets.cover`, `assets.mobileScreenshots`, `assets.coverVideo`, `cover: { variant, … }` and `sections: [...]` (see [PROJECT_MEDIA_SYSTEM.md](./PROJECT_MEDIA_SYSTEM.md)). Every image needs intrinsic `width`/`height` and meaningful `alt`.
3. Choose compositions per project (laptop vs browser vs phone vs gallery) from what the assets genuinely show — never infer device type from a project name; never put a desktop capture in a phone frame.
4. Run `npm run test:projects`; validation warns about missing captions, duplicate/desktop phone screens, and silent videos without descriptions.
