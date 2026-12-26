# About Page Architecture (Prompt 21)

This document maps the server/client boundaries, module layout, animation ownership, route transition integration, and Prompt 22–25 extensibility seams of the `/about` experience.

---

## 1. Route & Server/Client Component Boundaries

| Layer               | File                                                                                                                                     | Execution         | Responsibility                                                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route Entry         | `src/app/about/page.tsx`                                                                                                                 | Server Component  | Exports static `Metadata` via `buildAboutMetadata()`, serializes truthful `Person` JSON-LD (`serializeJsonLd(buildPersonJsonLd())`), mounts `<AboutPage />`.   |
| Page Composition    | `src/components/about/AboutPage.tsx`                                                                                                     | Server-compatible | Composes Sections 01–06 on `data-surface="light"` without duplicating global shell, layout, or navigation.                                                     |
| Hero Island         | `src/components/about/AboutHero.tsx`                                                                                                     | Client Island     | Coordinates `useAboutHeroAnimation` (`SplitText` heading, `scaleX` divider, globe entrance & subtle desktop scroll drift).                                     |
| Static Hero Text    | `src/components/about/AboutHeroHeading.tsx`                                                                                              | Server-compatible | Single page `<h1>` (`display: flow-root`), optional eyebrow, zero hardcoded `<br>` line breaks.                                                                |
| Divider + Globe     | `AboutHeroDivider.tsx`, `AboutGlobeBadge.tsx`                                                                                            | Client Island     | Reuses the single `AnimatedGlobe` component (`src/components/shared/AnimatedGlobe.tsx`) inside isolated entrance & scroll wrappers.                            |
| Profile Spread      | `AboutPortraitSection.tsx`, `AboutPortrait.tsx`                                                                                          | Client Island     | Coordinates `useAboutIntroAnimation` & `useAboutPortraitAnimation`; switches cleanly between 35/65 portrait-split and 62/32 honest text-led production layout. |
| Static Presentation | `AboutIntroduction.tsx`, `PersonalIdentityDetails.tsx`, `PersonalWordmark.tsx`, `AboutPortraitCaption.tsx`, `AboutSectionTransition.tsx` | Server-compatible | All text, metadata, wordmark, and links render cleanly in initial SSR HTML (100% readable with JavaScript disabled).                                           |
| Signature & Action  | `PersonalSignature.tsx`, `AboutResumeAction.tsx`                                                                                         | Client Island     | One-shot GSAP stroke draw / masked reveal; magnetic outlined pill wired to `TransitionLink` or native download.                                                |

---

## 2. Transform Ownership Contract (Section 42)

Every animated layer owns strictly one transform property so GSAP timelines, ScrollTriggers, and pointer handlers never collide:

### Portrait Wrapper Hierarchy

```text
PortraitLayout (<figure>)
  └─ PortraitRevealMask (MediaReveal — clip-path & initial scale 1.08 -> 1)
       └─ PortraitParallaxLayer (useAboutPortraitAnimation — overscan-clamped ScrollTrigger y)
            └─ PortraitPointerLayer (PointerParallax subtle 5px — fine-pointer x/y only)
                 └─ PortraitImage (next/image fill with configurable objectPosition)
```

### Globe Badge Wrapper Hierarchy

```text
GlobePosition (absolute anchor straddling hero divider midpoint)
  └─ GlobeEntrance (AboutHero entrance timeline — scale 0.85 -> 1, opacity 0 -> 1)
       └─ GlobeParallax (ScrollTrigger subtle 26px desktop vertical drift — y only)
            └─ AnimatedGlobe (single GSAP ticker projecting SVG path d attributes)
```

---

## 3. Global Navigation & Curved SVG Route Transitions

- **Navigation Surface**: `ROUTE_NAVIGATION_APPEARANCE["/about"]` in `src/config/navigation.ts` is `"light"` (Charcoal `#1C1D20` text on Pure White `#FFFFFF`).
- **Destination Title Resolver**: `resolveRouteTransitionTitle(href)` in `src/lib/animations/navigation.ts` resolves `/about` → `"About"` (alongside `/work` → `"Work"`, `/` → `"Home"`, etc.) using canonical `navigationItems`.
- **Wired Entry Points**:
  - Homepage `AboutMeButton` → `CircularMagneticButton` → `TransitionLink` (`transitionTitle="About"`)
  - `DesktopHeader` → `NavigationLink` (`transitionTitle={item.label}`)
  - `NavigationProvider.navigateTo()` unlocks `"navigation-menu"` scroll lock before calling `navigateWithTransition(href, { title: resolveRouteTransitionTitle(href) })` so the curved SVG route curtain activates cleanly without lock contention.
- **Entrance Readiness Gate**: Both `useAboutHeroAnimation` and `useAboutIntroAnimation` wait for `!isPreloaderActive && transitionPhase === "idle"` and `waitForFontsReady()`, ensuring hero animations never play hidden behind the preloader or transition curtain.

---

## 4. Biography & Experience Integration on `/about` (Prompt 22+)

[`src/app/about/page.tsx`](../src/app/about/page.tsx) remains a **Server Component** that loads sanitized server-only data and passes composed editorial sections into `<AboutPage />`:

```tsx
const biography = getPublishedBiography();
const experience = getProfessionalHistory();

<AboutPage
  afterProfile={
    <>
      <BiographySection biography={biography} />
      <AboutExperiencePreview roles={experience.roles} />
    </>
  }
  showClosingTransition={biography.chapters.length === 0}
/>;
```

### Server / Client Boundaries for Biography (Prompt 22)

- **Server-Only Data & Validation**: `src/data/biography.ts` (`import "server-only"`) → `src/lib/biography/server.ts` (`getPublishedBiography()` with `fs.statSync` asset check against `public/`). Draft chapters and `internalVerificationNote` are stripped on the server and never enter client payloads.
- **Zero Duplicate Closing Bands**: When `biography.chapters.length > 0`, `BiographyConclusion` provides the closing `"Explore my work → /work"` handoff and `AboutPage` suppresses `AboutSectionTransition` (`showClosingTransition={false}`). When `0` chapters are published (current honest production state), `<BiographySection />` returns `null` and `AboutSectionTransition` remains active.
- **Client Enhancement Islands Only**: `BiographySection` (chapter motion/navigation orchestration), `BiographyChapterNavigation` (sticky rail + mobile `<details>`), `BiographyReadingProgress` (GPU `scaleY` ScrollTrigger), `EditorialImage` (`clip-path` reveal + overscan parallax), and `BiographyStatement` / `EditorialStatementSection` (`SplitText` line emphasis). All narrative headings, paragraphs, images, anchors, and links remain present in initial SSR HTML without JavaScript.
- **Upcoming Phase 5 Seams (Prompts 24–25)**: Verified education timeline, certifications/achievements, and personal philosophy/interests mount sequentially after `<AboutExperiencePreview />` without modifying existing Prompt 21–22 components.

---

## Prompt 25 Architecture Extension — Coordinator, Chapter Navigation & Dark Surface Contrast

- `src/app/about/page.tsx` remains a Server Component loading `getPublishedPersonalContent()` alongside biography, experience, education, credentials, awards, milestones, and learning loaders, deriving rendered chapters dynamically via `deriveAboutPageChapters()`.
- `AboutPageCoordinator` (`src/components/about/AboutPageCoordinator.tsx`) encapsulates strictly client concerns: sticky desktop chapter navigation bar with `headerOffsetPx: 92` + `scroll-margin-top: 6rem`, GPU `scaleX` reading progress, bottom-of-page scrollspy sync (`useActiveChapter`), and zero-rerender contextual dark-surface detection (`html[data-nav-surface="dark" | "light"]`) enhancing `FloatingMenuButton` border contrast over `#1C1D20` bands.
- All Prompt 25 personal content lives behind `import "server-only"` in `src/data/personal.ts` and `src/lib/personal/server.ts`. See `docs/PERSONAL_IDENTITY_ARCHITECTURE.md` and `docs/PHASE_5_AUDIT.md`.
