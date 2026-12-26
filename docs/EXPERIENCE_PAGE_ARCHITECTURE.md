# Experience Page Architecture (`docs/EXPERIENCE_PAGE_ARCHITECTURE.md`)

> Prompt 23 of 50 — Route Structure, Server/Client Boundaries, SEO, JSON-LD & Transitions

---

## 1. App Router Entry & Revalidation

- **Route**: [`src/app/experience/page.tsx`](../src/app/experience/page.tsx) (Server Component, `export const revalidate = 86400`).
- **Why `revalidate = 86400`**: Computes the explicit server UTC reference month (`new Date().toISOString().slice(0, 7)`) entirely on the server once per day so ongoing role durations stay accurate with **zero client/server hydration mismatch**.
- **Shell Reuse**: Mounts inside the single global `RootLayout`, reusing `GlobalNavigation`, `TransitionProvider`, single `Lenis` instance, `CursorProvider`, and existing footer scaffold—zero duplicate shells or overlays.

---

## 2. Server vs Client Component Boundaries

| Component / Module | File                                                     | Boundary                                 | Responsibility                                                                                                                                                                                                                            |
| ------------------ | -------------------------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route & Metadata   | `src/app/experience/page.tsx`                            | **Server Component**                     | Calls `getProfessionalHistory()` & `getPublicResume()`, renders `buildExperienceMetadata()`, injects `experience-person-jsonld`, mounts `<ExperiencePage />`.                                                                             |
| Server Data Layer  | `src/data/experience.ts`, `src/lib/experience/server.ts` | **Server-Only (`import "server-only"`)** | Holds raw organizations/roles, enforces `fs.statSync` existence checks on logos & resume PDFs, strips `devSpecimen` logos, never exposes drafts or `evidenceId` to client bundles.                                                        |
| Page Composition   | `src/components/experience/ExperiencePage.tsx`           | **Server Component**                     | Composes `ExperienceHero`, `ProfessionalExperienceTimeline` (or `SelectedProjects` fallback when empty), and `ExperienceConclusion` (`Get in touch` + optional verified resume).                                                          |
| Hero Markup        | `src/components/experience/ExperienceHero.tsx`           | **Server Component**                     | Renders `PROFESSIONAL EXPERIENCE` eyebrow, `<h1>`, static SVG `ExperienceMark`, concise intro, optional `ExperienceOverview` `<dl>`, and horizontal rule.                                                                                 |
| Timeline Markup    | `src/components/experience/ExperienceTimeline.tsx`       | **Server Component**                     | Renders sticky `CAREER INDEX` `<nav>`, vertical `.experience-track`, `<article>` entries, `<time>` periods, `• Current role` badge, `CompanyIdentity` / monogram, `Responsibilities`, and native `<details>` `RoleDetails`.               |
| Project Link       | `src/components/experience/ProjectReference.tsx`         | **Server Component**                     | Wraps `TransitionLink` + `CursorTarget mode="project"` for verified published case studies.                                                                                                                                               |
| Hero Entrance      | `src/components/experience/HeroEntrance.tsx`             | **Client Island**                        | Scoped GSAP hero entrance waiting for preloader & curved transition readiness.                                                                                                                                                            |
| Timeline Motion    | `src/components/experience/TimelineMotion.tsx`           | **Client Island**                        | Single `ScrollTrigger` driving GPU `scaleY` progress beam, marker states (`upcoming`/`active`/`passed`), `aria-current="location"`, Lenis smooth anchor jumps, `ResizeObserver` + `transitionend` refresh, and history panel restoration. |
| About Preview      | `src/components/about/AboutExperiencePreview.tsx`        | **Server Component**                     | Mounted on `/about` beneath `<BiographySection />`; consumes the exact same `getProfessionalHistory().roles` array via `getFeaturedExperiences()`.                                                                                        |

---

## 3. Navigation, Route Transitions & Custom Cursor Integration

- **Navigation Registry (`src/config/navigation.ts`)**: `experience` has `showInHeader: false`, `showInMenu: true`, `showInFooter: true`, preserving Dennis Snellenberg's minimal 3-item desktop header (`Work`, `About`, `Contact`) while keeping `/experience` discoverable from the navigation overlay, footer, and `/about`.
- **Curved SVG Route Curtain**: `resolveRouteTransitionTitle("/experience")` and deep links (`/experience#experience-<slug>`) resolve cleanly to `"Experience"` via the single `TransitionProvider` (`ProjectRouteCurtain`). Same-page Career Index anchor jumps (`#experience-<slug>`) scroll via `scrollToAnchor` without invoking the route curtain.
- **Custom Cursor**: Reuses `CursorProvider` (`CursorTarget mode="external"` on company websites, `mode="project" label="View"` on published project links, magnetic buttons on CTA/resume); zero View cursor over informational company logos or passive timeline copy.

---

## 4. SEO & Canonical `Person` JSON-LD

Implemented in [`src/lib/seo/experience.ts`](../src/lib/seo/experience.ts) and shared with [`src/lib/seo/about.ts`](../src/lib/seo/about.ts):

- **Indexing Gate (Section 82)**: `buildExperienceMetadata(history)` sets `robots: { index: hasRoles, follow: true }`, and [`src/app/sitemap.ts`](../src/app/sitemap.ts) omits `/experience` until `roles.length > 0`—preventing search engines from indexing an empty placeholder career page.
- **Single Canonical `Person` Entity (Section 83)**: `buildExperiencePersonJsonLd(history)` delegates directly to `buildPersonJsonLd(personalProfile, history.roles)` so `/about` and `/experience` never emit conflicting `Person` graphs.
  - `worksFor` is populated **strictly** for verified published roles with `period.isCurrent === true` (never former employers).
  - `hasOccupation` lists verified published roles (`@type: "Role"`, `roleName`, `startDate`, optional `endDate`).
  - `JobPosting` schema is **never** emitted.
  - While `0` roles are published, both `worksFor` and `hasOccupation` are omitted cleanly.
