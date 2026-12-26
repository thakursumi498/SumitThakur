# Component Library Reference

> Status: **Implemented & Verified (Prompt 04)**.
> **Governance Rule**: Future prompts (05–50) must compose pages from these reusable primitives rather than inventing duplicate buttons, cards, typography wrappers, or form inputs.
> **Server-First Discipline**: All components are React Server Components by default. Only interactive islands (`NavigationLink`, `LocalTime`, `TechnologyMarquee`, `VideoFrame`) opt into `"use client"`.

---

## 1. UI Primitives (`src/components/ui/`)

| Component             | File                                    | Purpose                                                                                                                                      | Key Props                                                                       | Design Ref                                          | Animation Readiness                                                              | Responsive & A11y                                                      | Dependencies                         |
| --------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------------------------ |
| **`Button`**          | `src/components/ui/Button.tsx`          | Primary editorial pill button / Next.js link (`charcoal`, `blue`, `white`, `outline`, `ghost`)                                               | `variant`, `size` (`sm`/`md`/`lg`), `href`, `external`, `loading`, `disabled`   | Dennis Snellenberg pill CTA                         | `data-magnetic-target`, `data-button-fill`, `data-button-label`, CSS hover sweep | `>= 44px` min height, `:focus-visible`, `aria-busy`                    | `next/link`, `lucide-react`          |
| **`OutlineButton`**   | `src/components/ui/Button.tsx`          | Preset outlined pill button (`"More work"`, email pills)                                                                                     | All `ButtonProps` except `variant`                                              | Dennis Snellenberg                                  | Same magnetic + fill hooks                                                       | `>= 44px` touch target, hairline hover                                 | `Button`                             |
| **`MagneticButton`**  | `src/components/ui/Button.tsx`          | Outer magnetic wrapper prepared for Prompt 09 pointer physics                                                                                | `children`, `strength` (`0.35`), `className`                                    | Dennis Snellenberg + 21st.dev Fluid Magnetic Cursor | `data-magnetic="ready"`, `data-magnetic-strength`                                | Disabled cleanly on touch/reduced motion in Prompt 09                  | None                                 |
| **`FilterButton`**    | `src/components/ui/Button.tsx`          | Category toggle pill with superscript count                                                                                                  | `label`, `count`, `active`, `disabled`, `onClick`                               | Dennis Snellenberg `/work`                          | `data-magnetic-target`, `data-button-fill`                                       | Semantic `<button aria-pressed>`, `>= 48px` height                     | `clsx`/`tailwind-merge`              |
| **`CircularButton`**  | `src/components/ui/CircularButton.tsx`  | Signature circular CTA (`sm`, `md`, `lg`, `xl`/`cta`)                                                                                        | `variant`, `size`, `icon`, `iconPosition`, `href`, `loading`, `disabled`, `ref` | Dennis Snellenberg `/contact`                       | `data-magnetic-target`, `data-magnetic-inner`, `data-circle-fill`                | Responsive `64px`–`200px` proportions, reduced-motion safe             | `next/link`, `lucide-react`          |
| **`ContactButton`**   | `src/components/ui/CircularButton.tsx`  | Preset XL Electric Blue circular CTA (`"Get in touch"` / `"Send it!"`)                                                                       | `CircularButtonProps`                                                           | Dennis Snellenberg                                  | Same circular magnetic hooks                                                     | `144px` mobile -> `200px` desktop                                      | `CircularButton`                     |
| **`TextLink`**        | `src/components/ui/TextLink.tsx`        | Editorial inline link (`underline`, `dot`, `plain`)                                                                                          | `href`, `variant`, `active`, `external`, `showExternalIcon`                     | Dennis Snellenberg                                  | `data-magnetic-target`, `data-magnetic-inner`, CSS underline/dot                 | `aria-current="page"`, safe external `rel`                             | `next/link`, `lucide-react`          |
| **`ArrowLink`**       | `src/components/ui/ArrowLink.tsx`       | Directional editorial link (`right`, `up-right`, `down-right`, `left`)                                                                       | `href`, `direction`, `external`, `underline`, `ref`                             | Dennis Snellenberg + Dries Bos                      | CSS directional arrow glide + `data-magnetic-target`                             | Keyboard focusable, decorative icon `aria-hidden`                      | `next/link`, `lucide-react`          |
| **`SocialLink`**      | `src/components/ui/SocialLink.tsx`      | Verified external social anchor driven by `SocialProfile`                                                                                    | `profile`, `showIcon`, `showArrow`, `showUnverifiedDraft`                       | Dennis Snellenberg footer                           | `data-magnetic-target`, CSS underline                                            | Omits `null` URLs cleanly; safe `rel="noopener noreferrer"`            | `Icons`                              |
| **`IconButton`**      | `src/components/ui/IconButton.tsx`      | Accessible circular icon control                                                                                                             | **`aria-label` (required)**, `variant`, `size`, `pressed`, `disabled`           | Dennis Snellenberg `/work` controls                 | `data-magnetic-target`, `data-button-fill`                                       | Enforces `aria-label` via TypeScript; fixes reference `<div>` a11y gap | `clsx`/`tailwind-merge`              |
| **`SectionDivider`**  | `src/components/ui/SectionDivider.tsx`  | Crisp `1px` editorial hairline with optional intersecting right slot                                                                         | `tone` (`default`/`subtle`), `accentSlot`                                       | Dennis Snellenberg About/Contact                    | Continuous background hairline behind circular slot                              | `role="separator"`, `aria-orientation="horizontal"`                    | `clsx`/`tailwind-merge`              |
| **`StatusIndicator`** | `src/components/ui/StatusIndicator.tsx` | Config-driven availability indicator (`4` states + unconfigured)                                                                             | `status`, `label`, `pulse`                                                      | DEV/STATION (Mike Bigcas)                           | Optional reduced-motion-safe `.ds-status-pulse`                                  | `role="status"`, `aria-live="polite"`, never auto-claims availability  | `siteConfig`                         |
| **`Icons`**           | `src/components/ui/Icons.tsx`           | Functional Lucide `1.5px` stroke icons + custom SVGs (`TwoLineMenuIcon`, `WireframeGlobeIcon`, `ListViewIcon`, `GridViewIcon`, social marks) | `size`, `label`                                                                 | Primary reference minimal linework                  | Clean CSS/GSAP transformable SVGs                                                | `aria-hidden="true"` unless explicit `label` given                     | `lucide-react` (ISC) + original SVGs |

---

## 2. Typography Primitives (`src/components/typography/`)

| Component             | File                                            | Purpose                                                                                 | Key Props                                                                                | Animation Readiness                                                             | Accessibility                                                          |
| --------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **`DisplayHeading`**  | `src/components/typography/DisplayHeading.tsx`  | Fluid display headings (`cinematic`, `page`, `statement`, `project`, `marquee`)         | `as`, `variant`, `align`, `maxWidth`, `ref`                                              | `data-display-heading`, stable React 19 `ref`                                   | Semantic `h1`/`h2`/`h3`, `overflow-wrap: break-word`                   |
| **`SectionHeading`**  | `src/components/typography/SectionHeading.tsx`  | Paired `Eyebrow` (optional index) + semantic heading + lead copy                        | `title`, `eyebrow`, `index`, `description`, `as`, `align`, `id`, `ref`                   | `data-section-heading`                                                          | `id` links directly to parent `<Section aria-labelledby>`              |
| **`EditorialText`**   | `src/components/typography/EditorialText.tsx`   | Controlled-measure body/statement prose (`statement`, `lg`, `regular`, `sm`, `caption`) | `as`, `size`, `tone`, `measure`, `align`, `ref`                                          | Stable `ref`                                                                    | Capped reading width (`40rem`–`48rem`), `text-pretty`                  |
| **`Eyebrow`**         | `src/components/typography/Eyebrow.tsx`         | Uppercase tracked metadata with optional tabular index                                  | `index`, `as`                                                                            | Minimal inline semantic element                                                 | WCAG AA `--color-accent-text` for index                                |
| **`AnimatedHeading`** | `src/components/typography/AnimatedHeading.tsx` | SplitText-ready semantic heading (`lines`, `words`, `chars`, `mask`)                    | `as`, `size`, `revealMode`, `trigger`, `delay`, `ref`                                    | `data-animate-heading="ready"`, `data-reveal-mode`, `data-reveal-trigger`       | Text remains 100% readable without JS; zero SR duplication             |
| **`SplitTextReveal`** | `src/components/typography/SplitTextReveal.tsx` | Structural GSAP SplitText wrapper                                                       | `as`, `splitBy`, `masked`, `trigger`, `delay`, `ref`                                     | `data-split-reveal="ready"`, `data-split-by`, `data-split-mask`                 | Single accessible text DOM node preserved                              |
| **`MarqueeText`**     | `src/components/typography/MarqueeText.tsx`     | Clipped horizontal editorial text loop (`hero`, `editorial`)                            | `text`, `separator`, `variant`, `direction`, `durationSeconds`, `pauseOnHover`, `paused` | Pure CSS loop + `data-marquee-track` for Prompt 05+ ScrollTrigger velocity sync | Clone spans `aria-hidden="true"`; freezes cleanly under reduced motion |

---

## 3. Layout & Section Pattern Primitives (`src/components/layout/`)

- **Core Primitives**: `Container` (`default`/`content`/`editorial`/`wide`), `Section` (`dark`/`deep-dark`/`light`/`off-white`/`neutral` + `sm`/`md`/`lg`/`xl`), `EditorialGrid` (`4` mobile / `8` tablet / `12` desktop), `GridColumn`, `SplitSection` (`7-5`/`6-6`/`5-7`/`8-4`, `reverseOnDesktop`), `FullBleed` (`clipOverflow` strictly for marquees), `Stack`, `Inline`, `SectionDivider`.
- **Reusable Section Patterns (`src/components/layout/SectionPatterns.tsx`)**:
  - `EditorialIntroSection`: Asymmetric statement + supporting description + optional circular CTA.
  - `SplitContentSection`: Reversible text + media split.
  - `FullBleedMediaSection`: Full-bleed image/video + caption/controls bar.
  - `ProjectShowcaseSection`: Section header + `"View all"` ArrowLink + project rows/cards slot.
  - `DarkContactCtaSection`: Charcoal `#1C1D20` oversized CTA + intersecting circular `ContactButton` + optional contact info.
  - `TimelineSection`: Chronological hairline timeline (`<ol>`) with responsive 4/8 column split.

---

## 4. Media Presentation (`src/components/media/`)

- **`MediaFrame`** (`src/components/media/MediaFrame.tsx`): `next/image` wrapper supporting `1:1`, `4:5`, `3:2`, `4:3`, `16:9`, `21:9`, sharp `--radius-none` default, lazy/priority loading, `data-parallax-media` & `data-reveal-media` hooks, and honest development placeholder when `src={null}`.
- **`PortraitFrame`** (`src/components/media/PortraitFrame.tsx`): Specialized `"hero" | "editorial" | "avatar"` framing (`objectPosition="50% 18%"`); renders a crisp centered `"ST"` monogram inside circular avatars when photography is pending.
- **`ProjectImage`** (`src/components/media/ProjectImage.tsx`): Consumes typed `ProjectMedia | null` with optional neutral matte padding and `group-hover/project:scale-[1.03]`.
- **`VideoFrame`** (`src/components/media/VideoFrame.tsx`, `"use client"`): Accessible Play/Pause + Mute/Unmute controls, `preload="metadata"`, **never autoplays with sound**, pauses muted previews under `prefers-reduced-motion: reduce`.
- **`DeviceMockup`** (`src/components/media/DeviceMockup.tsx`): Minimal architectural frames for `"desktop" | "laptop" | "tablet" | "mobile"` maximizing actual screenshot visibility.
- **`ImageReveal`** (`src/components/media/ImageReveal.tsx`): `data-image-reveal="ready"`, `data-reveal-direction`, `data-parallax-speed` wrapper keeping images visible without JS.

---

## 5. Project Components (`src/components/projects/`)

- **`ProjectCategory`**: Restrained typographic label (zero noisy badges).
- **`ProjectRow`**: Desktop (`>= 1024px`) Dennis Snellenberg row with `-12px`/`+12px` outward hover shift, subtle opacity softening, and `data-project-preview-trigger={slug}`; Mobile (`< 1024px`) renders static `4:3` matte cover preview + title + hairline + category/year.
- **`ProjectCard`**: Editorial grid card with zero-radius `ProjectImage` inside `ImageReveal`, crisp title + hairline + category + optional year/description.
- **`ProjectPreview`**: Matte-framed floating preview shell (`data-project-preview`) prepared for future cursor-following Work preview engine.
- **`ProjectMetadata`**: 2- or 3-column editorial `<dl>` ledger that **automatically hides unavailable or unverified optional fields** (never renders empty labels or invented data).
- **`ProjectNavigation`**: Dark Charcoal `"Next Case"` closing transition section with oversized title, hairline, rising preview hook, and `"All work"` pill link.

---

## 6. Forms, Navigation, Location/Time, Technology & Feedback

- **Forms (`src/components/forms/`)**: `NumberedFormField` (`01`–`06` Dennis Snellenberg contact pattern), `FormField`, `TextInput`, `TextArea`, `SelectField`, `FormError` (`role="alert"`), `FormSuccess` (`role="status"`). All inputs accept React 19 `ref` for seamless React Hook Form + Zod `register()` integration, `min-h-12` touch height, transparent backgrounds, and animated Electric Blue `:focus-within` underlines.
- **Global Navigation System (`src/components/navigation/` & `src/components/transitions/`)**:
  - `NavigationProvider` (`useNavigation`, `useNavigationVisibility`, `useActiveRoute`, `useNavigationAppearance`) coordinating the 6-state navigation machine, hysteresis-stabilized floating trigger (`140px`/`95px`), `"navigation-menu"` scroll lock, `popstate` cleanup, and transition handoff.
  - `GlobalNavigation`, `DesktopHeader` (`© Code by Sumit` + `Work`, `About`, `Contact`), `MobileHeader`, `FloatingMenuButton` (`56px`–`92px` magnetic circular button), `HamburgerIcon`, `ActiveRouteIndicator`, `BrandSignature` (masked swap to `© Sumit Thakur` via `TransitionLink`), `NavigationLink`, `NavigationOverlay`, `NavigationPanel` (`role="dialog"`, `aria-modal="true"`), `NavigationBackdrop`, `NavigationCurve` (seam-free normalized left SVG curve), `NavigationSocials` (verified-only links + `Location`/`Focus` metadata), plus `TransitionLink`, `MenuTrigger`, `SocialNavigation`, and `FooterNavigation`. See [NAVIGATION_ARCHITECTURE.md](./NAVIGATION_ARCHITECTURE.md) and [PAGE_TRANSITIONS.md](./PAGE_TRANSITIONS.md).
- **Shared Utilities (`src/components/shared/`)**:
  - `AnimatedGlobe` & `GlobeWireframe`: Reusable orthographic 3D-projected SVG rotating wireframe sphere (`useGlobeAnimation` on single GSAP ticker, zero Three.js/WebGL, automatic offscreen/hidden-tab pause, static reduced-motion fallback). See [GLOBE_ANIMATION.md](./GLOBE_ANIMATION.md).
  - `LocationBadge` & `LocationIndicator`: Config-driven Dennis-inspired flush left `"hanger"`, `"compact"`, and `"inline"` location badges reusing `AnimatedGlobe` (never requests browser geolocation).
  - `StatusIndicator`: Extended 5-state editorial availability component (`available` `#36B37E`, `selective`, `collaboration`, `unavailable`, `hidden` returning `null`) with optional pause-aware CSS ring pulse.
  - `LocalTime` (`"use client"`): `Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ... })` via `useSyncExternalStore`, zero hydration mismatch, minute-boundary timer with full unmount cleanup.
  - `TechnologyDisplay` (`"use client"`): `TechnologyList`, `TechnologyGroupGrid`, and `TechnologyMarquee` (inspired by Magic UI `Marquee` [MIT] & 21st.dev `Toolchain Marquee` [MIT]) with WCAG 2.1 SC 2.2.2 Pause/Play toggle and editable candidate stack (`src/data/skills.ts`) — zero skill bars, zero spinning clouds.
- **Feedback (`src/components/feedback/`)**: `LoadingIndicator` (minimal horizontal sweep bar, no dashboard spinner), `Skeleton`, `EmptyState`, `ErrorState` (plus `FormError`/`FormSuccess` re-exports).
- **Animation Primitives & Providers (`src/components/animations/`)**: `AnimationProvider`, `SmoothScrollProvider`, `MotionProvider`, `Reveal` (supports 8 standardized `SCROLL_REVEAL_PRESETS`), `FadeIn`, `SlideReveal`, `StaggerReveal` (supports `preset`), `SplitTextReveal`, `TextReveal`, `ImageReveal`, `Parallax` (`subtle`/`standard`/`cinematic` + vertical/horizontal + `background`/`foreground` depth layers), `Marquee` (smooth direction reversal + velocity boost), `ScrollProgress`, `StickyEditorialSection` (native CSS sticky desktop split), `SectionTransition` (zero-render atomic `[data-surface]` scroll transitions), and `FooterReveal` (normal-flow scrubbed dark footer emergence with optional curved convex lip). Full API documented in [ANIMATION_ARCHITECTURE.md](./ANIMATION_ARCHITECTURE.md) and [SCROLL_ARCHITECTURE.md](./SCROLL_ARCHITECTURE.md).
- **Cinematic Preloader & Reusable Curved Curtain (`src/components/animations/preloader/`)**:
  - `CurvedOverlay`: Isolated, seam-free single-path fullscreen SVG curtain (`edge="bottom" | "top"`, normalized `viewBox`, `100dvh` overflow-hidden shell) engineered for both the preloader and Prompt 08 global curved page transitions.
  - `GreetingSequence`: Centered overlapping CSS Grid optical lockup (`• Greeting`) supporting Latin, Devanagari, Gurmukhi, and Japanese without layout shifts or React frame re-renders.
  - `Preloader` & `PreloaderProvider` (`usePreloader()`): Single coordinated GSAP timeline, predictable 7-state machine, session-gated playback, `"preloader"` scroll lock, `inert` focus safety, `Escape`/keyboard skip, and `onPreloaderComplete` handoff. See [PRELOADER.md](./PRELOADER.md).
- **Pointer, Cursor & Magnetic Interactions (`src/components/interactions/`)**: `CursorProvider`, `CustomCursor` (8 contextual modes via GSAP `quickTo`, never global `cursor: none`), `CursorTarget` (nested push/pop + live label sync), `Magnetic` & `MagneticButton` (`subtle`/`standard`/`strong` presets with stationary hit boxes), `HoverFill` (GSAP bottom/top/direction-aware wave), `DirectionAwareHover`, `PointerParallax`, and `FloatingPreview` (vertical reel cursor-following project preview). Extended `CircularButton`, `BrandSignature`, `NavigationLink`, `TextLink`, `ArrowLink`, `ProjectRow`, and `ProjectCard`. See [INTERACTION_ARCHITECTURE.md](./INTERACTION_ARCHITECTURE.md).

---

## 7. Quick Usage Example

## Homepage Introduction & Circular Magnetic CTA (Prompt 14)

- **`CircularMagneticButton` (`src/components/shared/CircularMagneticButton.tsx`)**: Reusable Dennis Snellenberg-inspired circular CTA (`charcoal`, `blue`, `white`; sizes `about`, `md`, `lg`) uniting `Magnetic` (`quickTo` outer + inner text parallax), `attachCurvedCircleFill` (oversized `150% × 150%` dome sweep `yPercent: 106 -> 0 -> -106`), `TransitionLink`, and `CursorTarget` (`mode="hidden"` by default) with semantic `@layer components` reduced-motion solid color hover fallbacks.
- **`HomeIntroduction`, `IntroductionStatement`, `IntroductionDescription`, `IntroductionActions`, `AboutMeButton` (`src/components/home/`)**: Asymmetric white editorial section immediately beneath `HomeHero` with isolated ScrollTrigger parallax wrapper, unified GSAP `SplitText` masked line reveal (`useIntroductionAnimation`), and dev-only **Section 32 (`IntroductionPlayground`)** on `/design-system`.

## Selected Work Showcase & Floating Project Preview (Prompt 15)

- **`SelectedWork`, `SelectedWorkHeader`, `FeaturedProjectList`, `FeaturedProjectGallery`, `MoreWorkButton` (`src/components/home/`)**: Configuration-driven editorial showcase rendering strictly 1 `<TransitionLink>` per featured project, adapting cleanly between desktop fine-pointer horizontal rows and mobile/tablet/touch/reduced-motion `4:3` galleries, paired with a magnetic curved-fill `More work ⁶` outline pill CTA (`getPublishedProjectCount()`).
- **`ProjectPreviewProvider`, `ProjectPreviewImage`, `ProjectThumbnail` (`src/components/projects/`) & `MagneticButton` (`src/components/shared/`)**: Single shared portal-mounted floating preview (`document.body`, `z-preview: 20`) with GSAP `quickTo` weighted pointer follow (`0.45s`), fresh-entrance snap without killing tweens, smooth vertical reel switching (`power3.inOut`, `overwrite: "auto"`), lazy `IntersectionObserver` preview preloading, `onError` matte recovery, and dev-only **Section 33 (`ProjectShowcasePlayground`)** on `/design-system`.

## Dedicated Work Archive Page (Prompt 16)

- **`WorkPage`, `WorkHero`, `WorkHeading`, `WorkToolbar`, `ProjectFilters`, `ProjectFilterButton`, `ProjectViewSwitcher`, `ProjectArchive`, `WorkEmptyState` (`src/components/work/`)**: Complete `/work` editorial archive built on one unified GSAP `Flip` DOM tree (`data-flip-id`) supporting overlapping multi-category filtering (`All ⁶`, `Full-Stack ³`, `AI & Automation ²`, `Web Development ³`, `Digital Products ⁴`), circular List/Grid toggling (`>= 768px`), shareable `?category=...&view=...` URL synchronization, `localStorage` view preference persistence, floating List previews + Grid `"View"` cursor, editorial empty state, and dev-only **Section 34 (`WorkArchivePlayground`)** on `/design-system`.

```tsx
import { EditorialIntroSection, ProjectShowcaseSection } from "@/components/layout";
import { ProjectRow } from "@/components/projects";
import { CircularButton } from "@/components/ui";
import { getFeaturedProjects } from "@/data/projects";

export function ExampleComposition() {
  const featured = getFeaturedProjects();

  return (
    <>
      <EditorialIntroSection
        eyebrow="Positioning"
        statement="I build digital products, intelligent systems, and meaningful experiences."
        cta={
          <CircularButton href="/about" size="lg" variant="charcoal">
            About me
          </CircularButton>
        }
      />

      <ProjectShowcaseSection title="Selected Systems" moreHref="/work">
        <ul>
          {featured.map((project, index) => (
            <ProjectRow key={project.id} project={project} index={index} />
          ))}
        </ul>
      </ProjectShowcaseSection>
    </>
  );
}
```

---

## Dynamic Project Case Study Library (Prompt 17)

Reusable case study foundation under `src/components/projects/case-study/` (styled by `src/styles/case-study.css`):

- **`ProjectCaseStudy`**: Complete reusable `/work/[slug]` template composing hero, metadata, validated external links, cover, overview, dynamic sections, and next-project navigation with per-project CSS theme variables (`--cs-bg`, `--cs-fg`, `--cs-accent`, `--cs-cover-bg`, `--cs-media-bg`).
- **`ProjectCaseStudyController`**: Scoped Client lifecycle coordinator syncing `navigationTheme` (`setAppearanceOverride`), resetting custom cursor on dynamic route changes, and running `createCaseStudyEntranceTimeline` (`src/lib/animations/caseStudy.ts`) with clean unmount/slug-change disposal.
- **`ProjectHero`**: Oversized fluid project title (`clamp(2.35rem, 10vw, 4.75rem)` mobile → `clamp(4rem, 9vw, 10.5rem)` desktop), back link to `/work`, primary category eyebrow, and `display: flow-root` for zero-CLS `SplitText` masking.
- **`ProjectMetadata` (`CaseStudyMetadata`)**: Adaptive 2–4 column semantic `<dl>` rendering strictly verified fields with hairline dividers (omitting missing/unverified fields completely).
- **`ProjectExternalLinks`**: Protocol-validated public external links; renders circular magnetic `Live site` CTA (`CircularMagneticButton` with native `external` `<a target="_blank" rel="noopener noreferrer">` bypassing internal page transitions) on the top-right cover edge when present, with secondary links aligned cleanly above on the left.
- **`ProjectCover`**: Full-width or contained cover image/video foundation (`priority` LCP, `refreshScrollTrigger()` on load, graceful `onError` recovery, optional `omitWhenMissing`, honest neutral editorial fallback).
- **`ProjectOverview`**: Asymmetric 7/5 verified summary & domain classification band.
- **`ProjectSectionRenderer` + `ProjectContentSection` + `ProjectMedia`**: Exhaustive discriminated-union dispatcher rendering all 16 typed section variants safely with zero raw HTML injection and automatic empty/hidden section skipping.
- **`ProjectNavigation` (`CaseStudyNavigation`)** composes the editorial next cue and the secondary case-study navigation from the published sequence.
- **`CaseStudyPlayground` (Dev-Only Section 35)**: Mounted at `/design-system#case-study-playground` demonstrating all 13 Prompt 17 Section 50 states using unpublished fixture projects.

## Project storytelling

`CaseStudySectionHeader` and `CaseStudyEditorialSection` provide typography, spacing and semantic headings. Their narrative sections cover the overview, challenge, solution, contribution, engineering challenges, decisions, technical details, code, results and reflections. `ProjectFeatureShowcase` uses the existing media frames and devices, and `ProjectFeatureExplorer` adds keyboard-operable selection. `ProjectArchitecture` supports a server-rendered overview and optional node selection. The development timeline and product workflow are ordered lists. Visit [the storytelling system](./PROJECT_STORYTELLING_SYSTEM.md) for authoring and composition.

## Project endings

`NextProjectSection` shows the verified destination with an optional approved image. `NextProjectMotion` enhances the existing markup with scrubbed preview expansion and a one-time divider reveal. `ProjectNavigationBar` renders the previous link and `BackToWorkLink` restores the current browsing session's archive context. `ProjectRouteCurtain` uses the established `CurvedOverlay` inside the single transition provider. The development playground exercises the long-title, text-led, still and single-project variants. [Next Project system](./NEXT_PROJECT_SYSTEM.md)

---

## Cinematic Project Media Library (Prompt 18)

- **Devices** (`src/components/projects/devices/`): `LaptopMockup`, `BrowserMockup`, `PhoneMockup`, `TabletMockup`, `PhoneShowcase`, `MultiDeviceShowcase` — CSS-only frames, container-query scaling, server-renderable.
- **Media** (`src/components/projects/media/`): `MediaReveal`, `ParallaxMedia`, `ProjectMediaFrame`, `ProjectMediaImage`, `FullWidthMedia`, `ProjectImageGrid`, `AsymmetricMedia`, `FeatureMedia`, `ProjectGallery` (+ `GalleryControls/Counter/Thumbnails`), `ProjectLightboxProvider` / `useProjectLightbox`, `ProjectVideo`, `MediaCaption`.
- **Case study**: `ProjectCover` (7 variants), refined `ProjectHero`, `ProjectMediaSection` dispatcher inside `ProjectSectionRenderer`.
- **Hooks**: `useMediaReveal`, `useMediaParallax`, `useProjectGallery`, `useVideoVisibility`. **Config**: `src/config/project-media.ts`. **Dev**: Section 36 `ProjectMediaPlayground`.

---

## About & Personal Branding Library (Prompt 21)

Reusable components under `src/components/about/` (styled by `src/styles/about.css`, configured via `src/config/profile.ts` & `src/config/about.ts`):

- **`AboutPage`**: Server-compatible composition for `/about` (`data-surface="light"`) unifying hero, hairline divider, globe badge, personal introduction/portrait spread, and clean closing seam for Prompts 22–25.
- **`AboutHero` / `AboutHeroHeading` / `AboutHeroDivider` / `AboutGlobeBadge`**: Oversized editorial headline (`display: flow-root`), `scaleX` horizontal hairline, and solid Electric Blue `#455CE9` circular identity badge reusing the single global `AnimatedGlobe` engine (`aria-hidden="true"`).
- **`AboutPortraitSection` / `AboutPortrait` / `AboutPortraitCaption`**: Asymmetrical 35/65 editorial portrait composition (`MediaReveal` + overscan-safe `useAboutPortraitAnimation` + subtle `5px` fine-pointer `PointerParallax`) with automatic production text-led fallback (62/32 spread) when no approved portrait is available.
- **`AboutIntroduction` / `PersonalIdentityDetails`**: Verified role label, masked-line lead statement, body paragraphs, and semantic `<dl>` exposing strictly verified public identity details (`Location`, `Focus`).
- **`PersonalSignature` / `PersonalWordmark`**: Supports approved `stroke-svg` GSAP `stroke-dashoffset` drawing, `filled-svg`/`raster` masked reveal, or crisp DM Sans typographic wordmark fallback (`— Sumit Thakur •`).
- **`AboutResumeAction` / `AboutSectionTransition`**: Restrained magnetic outlined pill (`Explore my work ↗`, upgrading automatically to `View resume` or `Download resume` once verified) and calm closing boundary.
- **Hooks & Animation Modules**: `useAboutHeroAnimation`, `useAboutPortraitAnimation` (`useAboutIntroAnimation`), `useSignatureAnimation`; `src/lib/animations/{aboutHero,aboutPortrait,personalSignature}.ts`; `src/lib/seo/about.ts`.
- **Dev Playground**: Section 39 `AboutPlayground` (`/design-system#about-playground`).

---

## Personal Biography & Editorial Storytelling Library (Prompt 22)

Reusable editorial & narrative components under `src/components/about/biography/` and `src/components/about/editorial/` (styled by `src/styles/biography.css`, configured via `src/config/biography.ts`, fed exclusively by server-sanitized data from `src/lib/biography/server.ts`):

- **Biography Core (`src/components/about/biography/`)**:
  - `BiographySection`: Orchestrates header, optional sticky chapter sidebar (`>= 3` chapters), ordered light chapter stream, optional full-bleed Charcoal `EditorialStatementSection`, and `BiographyConclusion`; returns `null` when zero chapters are published.
  - `BiographyHeader`: Hairline entry, `MY STORY` eyebrow, oversized editorial `<h2>`, optional supporting copy, and dynamic reading-time pill (`225 WPM`, suppressed under `220` words).
  - `BiographyChapter`: Renders any of the 6 layout variants (`text-led`, `text-left-image-right`, `image-left-text-right`, `full-width-image`, `statement`, `image-pair`) with semantic `<article id={slug}>` and `aria-labelledby`.
  - `BiographyChapterNumber` & `BiographyChapterHeading`: Tabular numeral (`01`, `02`, …), optional eyebrow/period label, and responsive `<h3>` (`tabIndex={-1}` for keyboard anchor jumps).
  - `BiographyParagraph`, `BiographyStatement`, `BiographyContentRenderer`: `65ch` prose blocks, discriminated-union content block renderer, and oversized personal statement with WCAG-safe `SplitText` scroll illumination.
  - `BiographyChapterNavigation`, `BiographyChapterLink`, `BiographyReadingProgress`: Single sticky desktop `<nav aria-label="Biography chapters">`, native `<a href="#slug">` with `aria-current="location"`, GPU `scaleY` `1.5px` Electric Blue progress bar (hidden under reduced motion), and native mobile `<details>` jump index (`180deg` rotating chevron).
  - `BiographyRelatedProject` & `BiographyConclusion`: Understated canonical `TransitionLink` project references (`Related work`) and calm closing CTA (`/work`).
- **Editorial Layouts & Photography (`src/components/about/editorial/`)**:
  - `EditorialTextLayout`, `EditorialSplitLayout` (`55/45` asymmetric split), `EditorialStatementSection` (full-bleed `#1C1D20` band with `data-header-theme="dark"`).
  - `EditorialImage`, `EditorialFullWidthImage`, `EditorialImagePair` (`60:40` / `65:35`), `EditorialImageCaption` (`<figure>` / `<figcaption>` with isolated reveal-mask & overscan-parallax layers).
- **Hooks & Libraries**: `useActiveChapter`, `useBiographyProgress`, `useBiographyNavigation`, `useBiographyAnimation`, `useEditorialMediaAnimation`; `src/lib/biography/{validateBiography,getBiographyReadingTime,getPublishedChapters,server}.ts`; `src/lib/animations/{biography,editorialMedia,personalStatement}.ts`.
- **Dev Playground**: Section 40 `BiographyPlayground` (`/design-system#biography-playground` and standalone `/design-system?section=biography&view=...`).

---

## Professional Experience & Career Timeline Library (Prompt 23)

Reusable components under `src/components/experience/` and `src/components/about/` (styled by `src/styles/experience.css`, configured via `src/config/experience.ts`, fed exclusively by server-sanitized data from `src/lib/experience/server.ts`):

- **Experience Page & Hero**:
  - `ExperiencePage`: Server composition (`data-surface="light"`) orchestrating hero, vertical career timeline (or honest `SelectedProjects` empty fallback), and `ExperienceConclusion` (`Get in touch` + optional verified resume).
  - `ExperienceHero` & `HeroEntrance`: `PROFESSIONAL EXPERIENCE` eyebrow, oversized `Experience.` `<h1>`, static parametric SVG `ExperienceMark`, concise verified intro, optional `ExperienceOverview` `<dl>` metrics strip, and `scaleX` horizontal rule.
- **Career Timeline & Interactive Disclosure**:
  - `ProfessionalExperienceTimeline` & `TimelineMotion`: Sticky `CAREER INDEX` (`>= 3` roles, year/company/role, `aria-current="location"`, smooth Lenis `scrollToAnchor` jumps), sticky desktop `.experience-metadata` (`ExperiencePeriod` `<time>`, optional `• Current role` dot, duration, employment type), single-`ScrollTrigger` GPU `scaleY` Electric Blue progress beam, `upcoming`/`active`/`passed` milestone markers, `CompanyIdentity` (verified `next/image` logo or neutral typographic monogram fallback + safe external link), `Responsibilities`, and native fragment-safe `<details suppressHydrationWarning>` `RoleDetails` (numbered `Technical contributions`, `Verified achievements` with optional quantitative measurements, outlined `Technologies` chips, single-hairline `Selected contributions` `ProjectReference` links).
- **About Preview & SEO**:
  - `AboutExperiencePreview`: Compact `35% / 65%` `/about` preview consuming `getFeaturedExperiences()` with `EXPERIENCE` eyebrow, `Selected roles.` heading, role summaries, and cross-route `#experience-<slug>` links.
  - `src/lib/experience/{dates,registry,server}.ts` & `src/lib/seo/experience.ts`: Timezone-free inclusive month duration & concurrent-role merging, 4-state validation, server `fs.statSync` logo/resume verification, and unified `Person` JSON-LD.
- **Dev Playground**: Section 41 `ExperiencePlayground` (`/design-system#professional-experience` and standalone `/design-system?section=experience&view=...` across `timeline`, `single`, `total`, `reduced`, `empty`, `preview`).

---

## Education, Credentials, Awards & Milestones Library (Prompt 24)

Reusable editorial components under `src/components/education/`, `src/components/credentials/`, and `src/components/achievements/` (styled by `src/styles/credentials.css`, configured via `src/config/credentials.ts`):

- **Education (`src/components/education/`)**: `EducationSection` (auto-adapting single-qualification editorial spread vs. vertical timeline, verified institution logo or clean typography, status dot, original-scale grade, coursework chips, highlights, academic recognition, canonical project links) and `EducationTimelineMotion` (single-`ScrollTrigger` GPU `scaleY` progress beam).
- **Credentials & Viewer (`src/components/credentials/`)**:
  - `CertificationsSection` & `CertificationGalleryClient`: Responsive 3/2/1-col gallery, dynamic category filters (`>= 5` credentials & `>= 2` categories) with GSAP `Flip` layout transitions, `View all credentials` disclosure (`> 6`), landscape/portrait `object-contain` frames + missing-image text fallbacks, honest verification/validity displays, and non-nested external verification links.
  - `CredentialViewer`: Keyed React 19 native `<dialog>.showModal()` fullscreen viewer reusing `lockScroll("credential-viewer")`, `animateLightboxIn/Out`, and `CursorProvider` (`hideCursor`/`showCursor`) with FLIP-delta opening, keyboard-accessible zoom (`100%–300%`), bounded pointer panning, Prev/Next + `ArrowLeft`/`ArrowRight`/`Escape`, loading/error states, copyable public ID, and mobile safe-area layout.
- **Achievements (`src/components/achievements/`)**: `AwardsSection` (`35% / 65%` editorial recognition rows), `MilestoneShowcase` (source-linked chronological year list), `LearningSection` (currently-learning vs. completed study).
- **Data & Validation Libraries**: `src/lib/{education,credentials,achievements}/*` + server-only `src/data/{institutions,education,credentials,achievements}.ts`.
- **Dev Playground**: Section 42 `CredentialsPlayground` (`/design-system#education-credentials` and standalone `/design-system?section=credentials&view=...`).

---

## Prompt 25 Additions — Personal Identity, Philosophy, Values, Lifestyle & Conclusion Components

- `PersonalPhilosophySection` (`src/components/about/PersonalPhilosophySection.tsx`): Dark Charcoal `#1C1D20` philosophy hero, optional WCAG scroll emphasis, numbered `PersonalManifesto`, and Engineering/Creative/Problem-Solving pillars.
- `CoreValuesSection` & `WorkingPrinciples` (`src/components/about/CoreValuesSection.tsx`): Adaptive expandable (`aria-expanded`, `inert` collapsed panels, SSR no-JS readable, GSAP height disclosure) or static value rows + 3-column numbered working principles.
- `BeyondCodingSection` & `PersonalInterestsMarquee` (`src/components/about/BeyondCodingSection.tsx`): Editorial personal interest rows reusing `FloatingPreview` on desktop fine pointers, static mobile thumbnails, and optional global `Marquee` with pause control.
- `LifestyleGallery` (`src/components/about/LifestyleGallery.tsx`): Adaptive 1-photo / 12-col asymmetric gallery reusing `MediaReveal`, `ParallaxMedia`, and shared `ProjectLightboxProvider` (upgraded with `credit`, backdrop click dismissal, and StrictMode `<dialog>` safety).
- `FutureDirectionSection` & `SignatureStatement` (`src/components/about/FutureDirectionSection.tsx`): Quiet Off-White `#F1F1F1` ambitions block + closing statement reusing Prompt 21 `PersonalSignature`.
- `AboutConclusion`, `AboutConclusionCurve` & `AboutContactButton` (`src/components/about/AboutConclusion.tsx`): Curved SVG light-to-dark transition, oversized closing CTA, isolated scroll parallax around `CircularMagneticButton`, centralized `StatusIndicator`, and verified `AboutRelatedNavigation`.
- `AboutPageCoordinator` (`src/components/about/AboutPageCoordinator.tsx`): Dynamic rendered-section chapter bar, GPU `scaleX` reading progress, and contextual `data-nav-surface` dark-band floating menu contrast.

---

## Prompt 26 Additions — Skills, Canonical Technology Explorer & Details Drawer

Reusable components under `src/components/skills/` and `src/components/home/` (styled by `src/styles/skills.css`, configured via `src/config/skills.ts` & `src/config/technologies.ts`, fed exclusively by server-sanitized data from `src/lib/technologies/server.ts`):

- **`SkillsPage`** (`src/components/skills/SkillsPage.tsx`): Composes hero, featured stack, interactive explorer, optional marquee, dark engineering capabilities, currently exploring, and dark conclusion — or honest `SkillsUnpublishedOverview` when `0` owner-approved technologies exist.
- **`SkillsHero`** (`src/components/skills/SkillsHero.tsx`): Light editorial hero with single semantic `<h1>`, `SplitText` entrance, hairline divider, and optional live technology count.
- **`TechnologyIcon`** (`src/components/skills/TechnologyIcon.tsx`): Monochrome-default SVG vector (`paths` fill + `strokePaths` hollow stroke), approved local SVG with fallback, or crisp typographic monogram (`aria-hidden="true"`).
- **`FeaturedTechnologyStack`** (`src/components/skills/FeaturedTechnologyStack.tsx`): Curated primary stack tiles (up to 8) with subtle magnetic wrapper, grouped `StaggerReveal`, and drawer trigger.
- **`TechnologyExplorer`** (`src/components/skills/TechnologyExplorer.tsx`): Category filter pills, alias-aware search + clear button, conditional qualitative usage filter, reused `ProjectViewSwitcher`, GSAP `Flip` Grid/List transitions, URL query sync, debounced `aria-live="polite"` count, empty state with Reset filters, and shared drawer state.
- **`TechnologyDetailsDrawer`** (`src/components/skills/TechnologyDetailsDrawer.tsx`): Keyed React 19 native `<dialog>.showModal()` drawer reusing `lockScroll("technology-details")` and `CursorProvider`, displaying projects, experience, credentials, peer-technology jump chips, and safe external links.
- **`EngineeringCapabilitiesSection`, `CurrentlyExploringSection`, `TechnologyLogoMarquee`, `SkillsUnpublishedOverview`, `SkillsConclusion`** (`src/components/skills/SkillsSections.tsx`): Dark `#1C1D20` capability rows, quiet exploring cards, reused global GSAP `Marquee`, honest unpublished overview, and curved dark conclusion reusing `AboutConclusionCurve` & `AboutContactButton`.
- **`HomeSkillsPreview`** (`src/components/home/HomeSkillsPreview.tsx`): Subordinate 2-column homepage stack preview returning `null` when `0` featured technologies are approved.
- **Dev Playground**: Section 87 `SkillsPlayground` (`/design-system?section=skills&view=...`).

---

## Prompt 27 Additions — Interactive Technology Ecosystem & Orbital Constellation

Reusable components under `src/components/skills/ecosystem/` (styled by `src/styles/technology-ecosystem.css`, configured via `src/config/ecosystem.ts`, pure geometry in `src/lib/visualization/*`):

- **`TechnologyEcosystemSection`** (`TechnologyEcosystemSection.tsx`): Dark Charcoal `#1C1D20` section (`id="ecosystem"`) with reused `AboutConclusionCurve`, `TextReveal` headline, responsive default view (`orbit` desktop / `list` mobile), `?technology=<slug>#ecosystem` deep link resolution, and clean omission when `< 2` approved technologies exist.
- **`TechnologySpatialCanvas`** (`TechnologySpatialCanvas.tsx`): Unified HTML `<button>` nodes + single `<svg>` connection layer (`Orbit` adaptive 1/2/3-ring constellation + `Connections` deterministic category clusters + one-shot Electric Blue `AnimatedTechnologyBeam` + compact `TechnologyGraphLegend`) driven by a single callback on the global GSAP ticker (`addTrackedTickerCallback`) with zero per-frame React re-renders and multi-reason pause architecture.
- **`EcosystemCenterNode`** (`EcosystemCenterNode.tsx`): Interactive native `<button>` (`"Sumit Thakur"` / focused Project or Capability title) resetting ecosystem focus.
- **`EcosystemToolbar`** (`EcosystemToolbar.tsx`): Mode switcher (`Orbit` | `Connections` | `List`), compact `"Find a technology..."` node jumper, WCAG 2.2.2 `"Pause motion"` / `"Resume motion"`, `"Reset view"`, category pills, and conditional Project & Capability focus selectors.
- **`EcosystemInformationPanel`** (`EcosystemInformationPanel.tsx`): Default summary counts, selected technology panel with explicit `"Verified in portfolio work"` vs `"General technical relationship"` explanations, clickable peer navigation, project `TransitionLink`s, and optional reused `TechnologyDetailsDrawer` trigger.
- **`TechnologyRelationshipList`** (`TechnologyRelationshipList.tsx`): Accessible structured List mode grouped by canonical category with relationship copy, peer buttons, and project pills.
- **Dev Playground**: Section 90 `EcosystemPlayground` (`/design-system?section=ecosystem&view=...`).

---

## Prompt 28 — Editorial Services Page & WAI-ARIA Accordion Components

| Component / Module                                                                                                                    | Path                                                | Role                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ServicesPage`                                                                                                                        | `src/components/services/ServicesPage.tsx`          | Orchestrates `/services` hero, introduction, WAI-ARIA accordion (or honest `ServicesUnpublishedOverview`), dark `FeaturedServiceSpotlight`, `ServicesRelatedWork`, and dark `ServicesContactTransition`.                                                          |
| `ServicesHero`                                                                                                                        | `src/components/services/ServicesHero.tsx`          | Pure White `#FFFFFF` editorial hero with `TextReveal` `<h1>`, optional tabular discipline count, positioning paragraph, and smooth-scroll anchor arrow (`#services-index`).                                                                                       |
| `ServicesAccordion`                                                                                                                   | `src/components/services/ServicesAccordion.tsx`     | Numbered `ServiceIndex` quick-jump directory + W3C WAI-ARIA Accordion APG single-open/collapse-all list with GSAP height expansion, `inert` collapsed focus safety, `+`/`−` `ServiceExpansionIndicator`, row hover displacement, and reused `FloatingPreview`.    |
| `ServiceVisualShowcase`                                                                                                               | `src/components/services/ServiceVisualShowcase.tsx` | Renders `device-mockup`, `screenshot`, explicitly labeled illustrative `workflow-diagram` / `architecture-diagram`, or typography-led fallback compositions without broken images.                                                                                |
| `ServicesIntroduction`, `FeaturedServiceSpotlight`, `ServicesRelatedWork`, `ServicesUnpublishedOverview`, `ServicesContactTransition` | `src/components/services/ServicesSections.tsx`      | 30/70 editorial intro, dark `#1C1D20` featured band, published project evidence grid, truthful `0`-approved-services focus overview, and canonical curved dark contact transition reusing `.pi-conclusion-body` / `.pi-conclusion-rule-row` / `.pi-related-grid`. |
| `HomeServicesPreview`                                                                                                                 | `src/components/home/HomeServicesPreview.tsx`       | Optional editorial homepage preview below `HomeSkillsPreview` linking to `/services#service-<slug>`; returns `null` when `0` commercial services are approved.                                                                                                    |
| `ServicesPlayground`                                                                                                                  | `src/app/design-system/ServicesPlayground.tsx`      | Dev-only Section 96 specimen playground (`/design-system?section=services`, supporting `?view=reduced                                                                                                                                                             | single | no-media | empty`); unreachable (`404`) in production. |

---

## Prompt 28 — Editorial Services Page & WAI-ARIA Accordion Components

| Component / Module                                                                                                                    | Path                                                | Role                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ServicesPage`                                                                                                                        | `src/components/services/ServicesPage.tsx`          | Orchestrates `/services` hero, introduction, WAI-ARIA accordion (or honest `ServicesUnpublishedOverview`), dark `FeaturedServiceSpotlight`, `ServicesRelatedWork`, and dark `ServicesContactTransition`.                                                          |
| `ServicesHero`                                                                                                                        | `src/components/services/ServicesHero.tsx`          | Pure White `#FFFFFF` editorial hero with `TextReveal` `<h1>`, optional tabular discipline count, positioning paragraph, and smooth-scroll anchor arrow (`#services-index`).                                                                                       |
| `ServicesAccordion`                                                                                                                   | `src/components/services/ServicesAccordion.tsx`     | Numbered `ServiceIndex` quick-jump directory + W3C WAI-ARIA Accordion APG single-open/collapse-all list with GSAP height expansion, `inert` collapsed focus safety, `+`/`−` `ServiceExpansionIndicator`, row hover displacement, and reused `FloatingPreview`.    |
| `ServiceVisualShowcase`                                                                                                               | `src/components/services/ServiceVisualShowcase.tsx` | Renders `device-mockup`, `screenshot`, explicitly labeled illustrative `workflow-diagram` / `architecture-diagram`, or typography-led fallback compositions without broken images.                                                                                |
| `ServicesIntroduction`, `FeaturedServiceSpotlight`, `ServicesRelatedWork`, `ServicesUnpublishedOverview`, `ServicesContactTransition` | `src/components/services/ServicesSections.tsx`      | 30/70 editorial intro, dark `#1C1D20` featured band, published project evidence grid, truthful `0`-approved-services focus overview, and canonical curved dark contact transition reusing `.pi-conclusion-body` / `.pi-conclusion-rule-row` / `.pi-related-grid`. |
| `HomeServicesPreview`                                                                                                                 | `src/components/home/HomeServicesPreview.tsx`       | Optional editorial homepage preview below `HomeSkillsPreview` linking to `/services#service-<slug>`; returns `null` when `0` commercial services are approved.                                                                                                    |
| `ServicesPlayground`                                                                                                                  | `src/app/design-system/ServicesPlayground.tsx`      | Dev-only Section 96 specimen playground (`/design-system?section=services`, supporting `?view=reduced                                                                                                                                                             | single | no-media | empty`); unreachable (`404`) in production. |

---

## Prompts 29–30 — Service Delivery Process, Editorial FAQ & Collaboration Components

| Component / Module                                                            | Path                                                             | Role                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ProcessSection`, `ProcessIntroduction`, `ProcessExperience`                  | `src/components/services/process/`                               | Editorial `HOW I WORK` intro, Charcoal 35:65 native CSS sticky timeline, directional tabular `ProcessStageCounter`, single-`ScrollTrigger` GPU `scaleY` progress track, service context selector, mobile `<details>` directory, and semantic chapters. |
| `ProcessVisualRenderer`, `ProcessConnectionPath`, `ProcessIterationDiagram`   | `src/components/services/process/visuals/ProcessVisuals.tsx`     | Exhaustive 10-variant discriminated visual renderer covering Discovery, Planning, Design, Architecture, Refinement, Delivery, Approved Image/Video, Typography fallback, and iterative feedback cycle.                                                 |
| `EngineeringMethodology`, `CollaborationPrinciples`, `ProcessProjectEvidence` | `src/components/services/process/ProcessMethodologySections.tsx` | 40:60 Off-White engineering principles, 30:70 Pure White collaboration principles, and verified project evidence cards.                                                                                                                                |
| `ServiceFAQSection`                                                           | `src/components/services/faq/ServiceFAQSection.tsx`              | 35:65 editorial FAQ with single/multiple WAI-ARIA accordion, focus restoration on collapse, `inert` safety, category filters (`>= 6`), local search (`>= 12`), deep links (`#faq-<slug>`), and structured non-HTML answer blocks.                      |
| `CollaborationSection`                                                        | `src/components/services/collaboration/CollaborationSection.tsx` | 4-column numbered collaboration opportunities, optional engagement models, and project suitability rows linking to validated `/contact?...` inquiry routes.                                                                                            |
| `ProcessPlayground` & `FAQCollaborationPlayground`                            | `src/app/design-system/`                                         | Dev-only Section 93 (`?section=process`) and Section 92 (`?section=faq`) specimens; unreachable (`404`) in production.                                                                                                                                 |

---

## Prompts 29–30 — Service Delivery Process, Editorial FAQ & Collaboration Components

| Component / Module                                                            | Path                                                             | Role                                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ProcessSection`, `ProcessIntroduction`, `ProcessExperience`                  | `src/components/services/process/`                               | Editorial `HOW I WORK` intro, Charcoal 35:65 native CSS sticky timeline, directional tabular `ProcessStageCounter`, single-`ScrollTrigger` GPU `scaleY` progress track, service context selector, mobile `<details>` directory, and semantic chapters. |
| `ProcessVisualRenderer`, `ProcessConnectionPath`, `ProcessIterationDiagram`   | `src/components/services/process/visuals/ProcessVisuals.tsx`     | Exhaustive 10-variant discriminated visual renderer covering Discovery, Planning, Design, Architecture, Refinement, Delivery, Approved Image/Video, Typography fallback, and iterative feedback cycle.                                                 |
| `EngineeringMethodology`, `CollaborationPrinciples`, `ProcessProjectEvidence` | `src/components/services/process/ProcessMethodologySections.tsx` | 40:60 Off-White engineering principles, 30:70 Pure White collaboration principles, and verified project evidence cards.                                                                                                                                |
| `ServiceFAQSection`                                                           | `src/components/services/faq/ServiceFAQSection.tsx`              | 35:65 editorial FAQ with single/multiple WAI-ARIA accordion, focus restoration on collapse, `inert` safety, category filters (`>= 6`), local search (`>= 12`), deep links (`#faq-<slug>`), and structured non-HTML answer blocks.                      |
| `CollaborationSection`                                                        | `src/components/services/collaboration/CollaborationSection.tsx` | 4-column numbered collaboration opportunities, optional engagement models, and project suitability rows linking to validated `/contact?...` inquiry routes.                                                                                            |
| `ProcessPlayground` & `FAQCollaborationPlayground`                            | `src/app/design-system/`                                         | Dev-only Section 93 (`?section=process`) and Section 92 (`?section=faq`) specimens; unreachable (`404`) in production.                                                                                                                                 |
