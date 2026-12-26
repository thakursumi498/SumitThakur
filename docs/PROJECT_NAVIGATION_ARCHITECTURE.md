# Project navigation architecture

| Layer                                            | Responsibility                                                                                                                                     |
| ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/content/projects/` and `src/lib/projects/`  | Canonical records, published order, validated neighbours, 1-based position and approved asset lookup.                                              |
| `src/app/work/[slug]/page.tsx`                   | Resolve the published project and its navigation context on the server. Direct unknown or draft URLs use the existing 404 path.                    |
| `ProjectCaseStudy` and `ProjectNavigation`       | Render the ending inside the case-study template. The composition is also directly available to the development playground.                        |
| `NextProjectSection` and `ProjectNavigationBar`  | Render headings, responsive link layout, preview, and native destinations. Only the primary next link enables Next's production viewport prefetch. |
| `NextProjectMotion` and shared motion primitives | Enhance an existing DOM subtree with contained scale, one-time line/divider motion, frame reveal and pointer treatments.                           |
| `TransitionLink` and `TransitionProvider`        | Delegate ordinary internal activation through `onNavigate`, coordinate the single curtain and preserve native browser link actions.                |
| `SmoothScrollProvider` and `scroll.ts`           | Capture the source, resolve the destination scroll and signal route readiness. The existing history map remains responsible for Back and Forward.  |

## Archive context

Clicking a project from `/work` records the validated archive URL and source position before the lock is acquired. `getWorkArchiveHref()` keeps recognized `category` and `view` values and drops unrelated query parameters. The archive already handles both direct queries and the user's local grid/list preference. Case-to-case links carry the same tab's archive origin in the persistent route provider. Both All work links use it. A directly opened project without a browsing origin links to `/work` and starts the archive at the top. The scroll provider waits for the archive category and view to commit before applying the offset. Ordinary browser history uses the established saved route position for each path and query. Archive state stays in this tab's application session.

An internal link remains usable with JavaScript disabled. Modified clicks, open-in-new-tab actions and downloads keep native behavior. Neither a scroll event nor a hover dispatches a route. Next's own `Link` prefetch handles eligible viewport and hover activity in production. Previous and All work disable prefetch for the ending. [Next.js Link API](https://nextjs.org/docs/app/api-reference/components/link), [App Router prefetch guide](https://nextjs.org/docs/app/guides/prefetching)

See [Published case-study order](./PROJECT_ORDERING.md), [Next Project experience](./NEXT_PROJECT_SYSTEM.md) and [Project transitions](./PROJECT_TRANSITION_SYSTEM.md).
