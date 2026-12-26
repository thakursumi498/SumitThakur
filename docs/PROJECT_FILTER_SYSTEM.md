# Project Filter System, URL Query State & View Persistence (Prompt 16)

This document defines the multi-category taxonomy, dynamic count calculation, shareable URL synchronization, and view preference persistence on `/work`.

---

## 1. Overlapping Category Taxonomy & Dynamic Counts

Projects declare stable internal `filterCategories` in `src/data/projects.ts`, separate from their primary editorial display `category` (`Enterprise SaaS`, `Marketplace`, etc.):

| Category ID        | Display Label      | Current Published Count | Matched Projects                            |
| ------------------ | ------------------ | ----------------------- | ------------------------------------------- |
| `all`              | `All`              | **6**                   | All published projects                      |
| `full-stack`       | `Full-Stack`       | **3**                   | StaffSphere, Relay, Property25              |
| `ai-automation`    | `AI & Automation`  | **2**                   | Relay, AI Voice Calling Agent               |
| `web-development`  | `Web Development`  | **3**                   | Property25, Portmic, Oops We Did It         |
| `digital-products` | `Digital Products` | **4**                   | StaffSphere, Relay, Portmic, Oops We Did It |

- **Overlapping Counts Note**: Because multi-disciplinary products (such as `Relay` or `StaffSphere`) belong truthfully to multiple categories, the sum of individual category counts (`3 + 2 + 3 + 4 = 12`) intentionally exceeds the total unique published count (`6`).
- **Dynamic Filtering**: `getWorkCategoriesWithCounts()` filters strictly on `project.published === true` and omits empty categories automatically from the filter bar unless explicitly enabled (e.g. dev empty-state demo).

---

## 2. Shareable URL Query State & History Policy

Managed by `src/hooks/useWorkQueryState.ts`:

- **Supported Shareable URLs**: `/work`, `/work?category=full-stack`, `/work?category=ai-automation`, `/work?category=full-stack&view=grid`.
- **History Strategy**:
  - **Category selections** use `window.history.pushState(window.history.state, "", nextUrl)` so Browser `Back` and `Forward` step cleanly across filtered states (and trigger polite screen-reader status announcements!).
  - **View switches (`List <-> Grid`)** use `window.history.replaceState` (omitting `?view=list` when returning to desktop default `"list"`) so toggling layout never pollutes Back navigation.
  - Preserving `window.history.state` keeps Next.js App Router's `__NA` navigation metadata intact so navigating into `/work/[slug]` and pressing `Back` restores the exact filtered `/work?category=...` state without page transitions or scroll jumps.
- **Safety & Parameter Preservation**: Unrelated query parameters (e.g. `?utm_source=audit`) are preserved verbatim via `URLSearchParams`. Invalid `?category=` or `?view=` values safely fall back to `"all"` and the default view.

---

## 3. View Preference Persistence Priority

Managed by `src/hooks/useWorkView.ts` (client-side only, zero SSR hydration mismatch):

1. Valid URL `?view=list|grid` query parameter
2. Valid saved `localStorage` entry (`st-work-view-preference`)
3. Device-appropriate default: `"list"` on fine-pointer desktop (`>= 1024px`, `(hover: hover) and (pointer: fine)`), `"grid"` on mobile/tablet/coarse-pointer devices. On narrow mobile (`< 768px`), single-column visible thumbnail gallery is always enforced and the view switcher is hidden.

---

## 4. Empty Filter State

If a category ever resolves to `0` projects, `WorkEmptyState` renders restrained editorial typography (`"No projects in <Category> yet."`) and a magnetic `"View all work"` reset button restoring `All`.
