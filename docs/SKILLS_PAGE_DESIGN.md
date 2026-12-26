# Skills Page Design & Architecture (Prompt 26)

## Overview

The `/skills` experience presents Sumit Thakur's technical stack, engineering disciplines, and technology-to-project relationships in an editorial, monochrome-first layout inspired by Dennis Snellenberg's restraint, Vercel's hairline grid discipline, Stripe's typographic clarity, and Simple Icons' normalized vector mark presentation.

**Strict anti-dashboard principle:** Zero percentage bars, zero fake skill ratings, zero fabricated years of experience, zero unverified skill claims, and zero glassmorphism or neon glows.

---

## Page Architecture & Server/Client Boundaries

- **Route**: `src/app/skills/page.tsx` (Server Component)
  - Loads verified data via server-only `getPublishedSkillsData()` (`src/lib/technologies/server.ts`).
  - Emits canonical metadata and `@graph` JSON-LD (`BreadcrumbList` + single canonical `Person` entity with owner-approved `knowsAbout` entries) via `src/lib/seo/skills.ts`.
  - Passes only serializable public `PublishedSkillsPageData` to `<SkillsPage />`.
- **Page Shell**: `src/components/skills/SkillsPage.tsx`
  - **Published state** (`technologies.length > 0`):
    1. `SkillsHero` (light `#FFFFFF`, single `<h1>`, eyebrow `"Skills & Technologies"`, display headline `"The tools behind the things I build."`, approved supporting intro, optional live count).
    2. `FeaturedTechnologyStack` (curated primary stack up to 8 items, subtle magnetic tile hover, grouped `StaggerReveal`).
    3. `TechnologyExplorer` (interactive category filters, alias-aware search + clear button, conditional qualitative usage filter, Grid/List GSAP `Flip` view switcher, URL query state sync, debounced `aria-live="polite"` count, empty state with Reset filters, and shared native `<dialog>` `TechnologyDetailsDrawer`).
    4. Optional `TechnologyLogoMarquee` (disabled by default via `skillsConfig.marquee.enabled: false`; reuses global GSAP `Marquee`, pauses offscreen/hidden, exposes Pause/Resume button, renders static wrapped list under reduced motion).
    5. `TechnologyEcosystemSection` (`id="ecosystem"`, dark `#1C1D20` interactive orbital constellation, category clusters, accessible List mode, single-SVG Bézier connections + one-shot beams, and editorial information panel — omitted cleanly when `< 2` approved technologies exist; see [TECHNOLOGY_ECOSYSTEM.md](./TECHNOLOGY_ECOSYSTEM.md)).
    6. `EngineeringCapabilitiesSection` (dark `#1C1D20` contrast block with numbered editorial capability rows, technology chips, and verified project links).
    7. `CurrentlyExploringSection` (quiet light editorial section for `"exploring"` technologies — zero progress percentages or dates).
    8. `SkillsConclusion` (dark `#1C1D20` closing band with shared `AboutConclusionCurve`, cobalt `#455CE9` magnetic `"Explore my work"` CTA -> `/work`, and verified related route links).
  - **Unpublished state** (`technologies.length === 0`, current truthful state while owner confirmations are pending):
    1. `SkillsHero`
    2. `SkillsUnpublishedOverview` — 4 verified core engineering disciplines derived strictly from `siteConfig` positioning and GGSIPU B.Tech AI & ML degree, linking to `/work` and `/about#education`. Zero empty explorer shells or fake skill lists.
    3. `SkillsConclusion`

---

## Technology Explorer, Search & Views

Component: `src/components/skills/TechnologyExplorer.tsx`

- **Category Filtering**: Dynamically derived from published technologies; empty categories are omitted. Multi-category technologies appear in each relevant category while `"All"` renders each technology exactly once.
- **Local Search & Aliases**: Case-insensitive, whitespace-normalized substring matching across `name`, `shortName`, `aliases` (e.g., `ts` -> TypeScript, `postgres`/`psql`/`sql` -> PostgreSQL, `next` -> Next.js), `description`, `experienceContext`, and category titles. Never searches `privateNotes`.
- **Combined Filtering**: Category + Usage + Search intersect deterministically. Invalid URL params (`?category=`, `?view=`, `?usage=`) fall back cleanly to `"all"` / `"grid"`.
- **URL State Sync**: Enabled on `/skills` (`syncUrl={true}`), writing clean query parameters via `history.replaceState` and restoring state on `popstate` (browser Back/Forward). Disabled in the dev playground (`syncUrl={false}`) so `?section=skills` is preserved.
- **Grid & List Views**: Reuses `ProjectViewSwitcher` and global GSAP `Flip` (`simple: true`, `scale: false`, `nested: true`) for smooth layout and filter transitions; disabled immediately under `prefers-reduced-motion`.
  - **Grid cards**: Monochrome icon default (`#1C1D20`) transitioning to official brand color on hover with dark card inversion and contextual `"Details"` custom cursor (`CursorTarget`).
  - **List rows**: Hairline horizontal editorial rows showing icon, name, primary category, qualitative usage label, verified project count, and `ArrowUpRight`.
- **Dynamic Result Count & Empty State**: Renders live `Showing X of Y technologies` with debounced `aria-live="polite"` announcements and a minimal `No matching technologies.` fallback with one-click `Reset filters`.

---

## Native `<dialog>` Technology Details Drawer

Component: `src/components/skills/TechnologyDetailsDrawer.tsx`

- Uses native HTML `<dialog>.showModal()` (zero third-party modal manager) keyed per open session (`key={technology.id}`) for React 19 StrictMode safety.
- Locks smooth scrolling via `lockScroll("technology-details")`, hides custom cursor while open, animates slide-in/slide-out via GSAP (instant under reduced motion), closes cleanly on backdrop click, Close button, Escape key, or route navigation (`usePathname()`).
- Restores keyboard focus to the originating card/row trigger (or `fallbackFocusRef` search input if the trigger was filtered out).
- Displays canonical icon, name, qualitative usage badge, category tags, approved description, verified usage context, clickable related published projects (`TransitionLink`), related experience roles (`/experience#<anchor>`), verified credentials, peer technology chips (in-drawer navigation), and safe `https://` official website & documentation links.

---

## Homepage, About & Case Study Integrations

- **Homepage (`HomeSkillsPreview`)**: `src/components/home/HomeSkillsPreview.tsx` mounted in `src/app/page.tsx` below Selected Work. Renders a subordinate 2-column preview (`Tools of the Craft` / `"Built with curiosity. Powered by technology."`) with up to 8 featured technologies and magnetic `"Explore my skills"` CTA -> `/skills`. Returns `null` when `0` featured technologies are owner-approved.
- **About Page**: `VERIFIED_ABOUT_RELATED_ROUTES` in `src/config/personal.ts` includes `"Skills & technologies"` (`/skills`) in the About conclusion's `"Continue exploring"` band without repeating the explorer or altering chapter navigation.
- **Case Studies (`ProjectTechnologyStack`)**: `src/components/projects/storytelling/ProjectTechnologyStack.tsx` renders canonical `TechnologyIcon`, canonical names, project-specific usage descriptions (never overwriting canonical technology descriptions), and safe `target="_blank" rel="noopener noreferrer"` official links.

---

## No-JavaScript Fallback & Configuration

- All essential content (hero, featured technologies, explorer items, capabilities, exploring entries, conclusion, and unpublished overview) is server-rendered in initial HTML — never hidden behind hydration gates.
- Centralized configuration lives in `src/config/skills.ts` (`skillsConfig`, `skillsMotionConfig`, `TECHNOLOGY_USAGE_LABELS`, `SKILLS_CONCLUSION_RELATED_LINKS`) and styles in `src/styles/skills.css`.
- Development-only Section 87 showcase lives at `/design-system?section=skills` (`src/app/design-system/SkillsPlayground.tsx`, supporting `?view=reduced` and `?view=empty`), strictly returning HTTP `404` in production.
