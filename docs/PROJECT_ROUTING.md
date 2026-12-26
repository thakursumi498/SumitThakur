# Project Routing Architecture (Prompt 17)

> Documents Next.js 16 App Router dynamic project routing, static param generation, HTTP 404 semantics, and loading strategy for `/work/[slug]`.

---

## 1. Route Inventory

| Route                    | File                                | Role                                                                                                             |
| ------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `/work`                  | `src/app/work/page.tsx`             | Published project archive with overlapping category filters & List/Grid Flip views.                              |
| `/work/[slug]`           | `src/app/work/[slug]/page.tsx`      | Single reusable dynamic case study route for every published project.                                            |
| `/work/[slug]` (404)     | `src/app/work/[slug]/not-found.tsx` | Pure White branded `"Project not found."` UI preserving Charcoal global navigation and direct return to `/work`. |
| `/work/*` (404 fallback) | `src/app/work/not-found.tsx`        | Re-exports the Pure White project not-found boundary for nested `/work/` misses.                                 |
| `/sitemap.xml`           | `src/app/sitemap.ts`                | Emits canonical URLs for static routes + every published `/work/[slug]` route.                                   |

### Active Published Slugs (6)

1. `/work/staffsphere`
2. `/work/relay`
3. `/work/property25`
4. `/work/ai-voice-calling-agent`
5. `/work/portmic`
6. `/work/oops-we-did-it`

---

## 2. Static Generation & `dynamicParams` Decision (Next.js 16)

- **`generateStaticParams()`**: Reads exclusively from `getPublishedProjects()` (`src/lib/projects/getPublishedProjects.ts`). Unpublished drafts (`published: false`) are never returned and never prerendered.
- **Asynchronous `params`**: Both `generateMetadata` and `ProjectCaseStudyPage` await `params: Promise<{ slug: string }>` in strict compliance with Next.js 16 App Router conventions.
- **`export const dynamicParams = true` (Explicit Architectural Decision)**:
  - Initially evaluated `dynamicParams = false`, which in Next.js 16 short-circuits unmatched slugs _before_ entering `src/app/work/[slug]/page.tsx` — bypassing segment-level `src/app/work/[slug]/not-found.tsx` and falling through to the dark root `src/app/not-found.tsx` (which also clashed with `/work/*`'s light Charcoal header ink).
  - Keeping `dynamicParams = true` with an immediate synchronous `getPublishedProjectBySlug(slug)` guard calling `notFound()` preserves build-time static prerendering for all 6 published slugs **while guaranteeing**:
    1. Unknown slugs (`/work/non-existent-project`) and unpublished slugs render the Pure White branded `src/app/work/[slug]/not-found.tsx` UI with crisp Charcoal header contrast.
    2. True **HTTP `404 Not Found`** status code is returned (verified via `curl -I` and Chrome DevTools Network).
    3. Zero unpublished project metadata leaks in `<head>` (`generateMetadata` returns generic `"Project Not Found"` with `robots: { index: false, follow: false }`).

---

## 3. Route Loading Strategy (`loading.tsx` Decision)

- **Decision**: Omit route-level `loading.tsx` (and removed the unused Prompt 01 root `src/app/loading.tsx` starter stub).
- **Rationale**:
  1. All project records live synchronously in the local TypeScript registry (`src/content/projects/`), so static/SSG case studies require zero client fetching and zero server suspense waterfalls.
  2. In Next.js 16 App Router, any active `loading.tsx` boundary starts streaming an **HTTP `200 OK`** response _before_ `page.tsx` executes `notFound()`, turning missing `/work/[slug]` routes into streamed soft-404s (`HTTP 200` with `<meta name="next-error" content="not-found" />`). Removing `loading.tsx` restores true **HTTP `404 Not Found`** status codes across unknown and unpublished slugs.
  3. Eliminates any risk of flashing a duplicate loading screen alongside the global cinematic Preloader (Prompt 06) and `TransitionProvider` (Prompt 08/10).

---

## 4. Next-Project Circular Navigation

`getNextProject(currentSlug)` and `getPreviousProject(currentSlug)` (`src/lib/projects/getNextProject.ts`) operate strictly on ordered published projects:

`StaffSphere → Relay → Property25 → AI Voice Calling Agent → Portmic → Oops We Did It → StaffSphere`

- Excludes unpublished projects completely.
- Respects an explicit `nextProjectSlug` override only when targeting another published project (never self-referencing).
- Returns `null` for `0` or `1` published projects, unknown slugs, or unpublished slugs, causing `ProjectNavigation` to omit the next-case link cleanly.
