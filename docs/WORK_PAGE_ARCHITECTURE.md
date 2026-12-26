# Work Page Architecture (Prompt 16)

This document outlines the Server/Client component boundaries, module responsibilities, and global system integrations powering `/work`.

---

## 1. Server / Client Boundary & SEO

- **Route Server Component** (`src/app/work/page.tsx`): Statically prerendered (`○ /work`), exports canonical `Metadata` (`title: "Work"` -> `"Work — Sumit Thakur"`, `alternates: { canonical: "/work" }`, OpenGraph tags), fetches published projects via `getAllProjects()`, and passes them to `<WorkPage projects={publishedProjects} />` so search crawlers receive all 6 semantic project links in initial SSR HTML without creating duplicate indexable pages per filter combination.
- **Client Coordinator** (`src/components/work/WorkPage.tsx`): Composes `ProjectPreviewProvider`, `WorkHero`, `WorkToolbar`, `ProjectArchive`, `WorkEmptyState`, URL query sync (`useWorkQueryState`), filter derivation (`useWorkFilters`), view preference (`useWorkView`), GSAP `Flip` layout transitions (`useProjectLayoutTransition`), and the Work entrance timeline (`createWorkEntranceTimeline` gated on `!isPreloaderActive && routeTransitionPhase === "idle"`).

---

## 2. Module Map

| Layer          | File(s)                                                                                                                                                    | Responsibility                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Types**      | `src/types/work.ts`, `src/types/project.ts`                                                                                                                | `WorkCategoryId`, `WorkViewMode`, `WorkConfig`, `filterCategories`, `published`         |
| **Config**     | `src/config/work.ts`, `src/config/projects.ts`                                                                                                             | Heading copy, category taxonomy, dynamic counts, deterministic filter helpers           |
| **GSAP Lib**   | `src/lib/animations/work.ts`, `projectFiltering.ts`, `projectLayout.ts`, `gsap.ts`                                                                         | Registered GSAP `Flip`, masked `<h1>` entrance, Flip filter & List/Grid helpers         |
| **Hooks**      | `useWorkQueryState.ts`, `useWorkFilters.ts`, `useWorkView.ts`, `useProjectLayoutTransition.ts`                                                             | Shareable URL state, derived filtering, `localStorage` view persistence, Flip lifecycle |
| **Components** | `src/components/work/{WorkPage,WorkHero,WorkHeading,WorkToolbar,ProjectFilters,ProjectFilterButton,ProjectViewSwitcher,ProjectArchive,WorkEmptyState}.tsx` | Editorial presentation, semantic controls, single-link List/Grid archive                |
| **Styles**     | `src/styles/work.css`, `project-filters.css`, `project-grid.css`                                                                                           | Fluid typography, pill/circle controls, List <-> Grid responsive rules                  |
| **Playground** | `src/app/design-system/WorkArchivePlayground.tsx`                                                                                                          | Dev-only Section 34 verification specimen (HTTP `404` in production)                    |

---

## 3. Global Integration Guarantees

- **Single Animation & Scroll Engine**: Shares global `AnimationProvider`, `gsap.ticker`, `Lenis` (`Lenis: 1`), `ScrollTrigger`, and `Flip` — zero duplicate providers or tickers.
- **Single Global Cursor & Portal Preview**: Reuses `CursorProvider` (with `[data-project-cursor-zone]` scroll preservation) and `ProjectPreviewProvider` (active strictly in fine-pointer List View; closed synchronously before filter/view transitions and case study route changes).
