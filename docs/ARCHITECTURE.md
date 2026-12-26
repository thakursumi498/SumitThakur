# System Architecture

> Scope: Prompt 01 architectural foundation for `sumit-thakur-portfolio` (Next.js App Router, Vercel-compatible).

## 1. Core Stack & Architectural Decisions

- **Framework**: Next.js (App Router) with React Server Components by default.
- **Language**: TypeScript in strict mode (`strict`, `noUncheckedIndexedAccess`, `noFallthroughCasesInSwitch`).
- **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`) paired with semantic CSS custom properties (`src/styles/tokens.css`, `typography.css`, `animations.css`).
- **Primary Animation Engine**: GSAP + `@gsap/react` + `ScrollTrigger` + `SplitText`, synchronized with `Lenis` smooth scrolling.
- **Secondary Motion Engine**: `motion/react` wrapped in `<MotionConfig reducedMotion="user">` for selective UI transitions where declarative layout/presence orchestration offers clear advantages.
- **Forms & Validation**: `react-hook-form`, `@hookform/resolvers`, and `zod` (shared client/server schemas in `src/lib/validation/`).
- **Server Boundaries**: Next.js Route Handlers (`src/app/api/contact/route.ts`) with lazy `resend` SDK integration. No database, ORM, or separate backend server is introduced at this stage.

---

## 2. Directory Structure

```text
src/
  app/                      # Next.js App Router pages, metadata, API routes, error/loading boundaries
    about/
    work/
      [slug]/
    experience/
    services/
    contact/
    resume/
    api/
      contact/
    layout.tsx              # Server Component root layout + font loading + global metadata
    page.tsx                # Homepage structural scaffold
    globals.css             # Tailwind v4 + token/typography/animation CSS imports
    not-found.tsx           # Custom 404 boundary
    loading.tsx             # Global suspense loading boundary
    error.tsx               # Client error boundary
    sitemap.ts              # Dynamic sitemap (static routes + all project case studies)
    robots.ts               # Robots policy
    opengraph-image.tsx     # Dynamic editorial Open Graph image
  components/
    layout/                 # Container, Section, EditorialGrid, GridColumn, SplitSection, FullBleed, Stack, Inline, SectionPatterns
    navigation/             # BrandSignature, NavigationLink, MenuTrigger, SocialNavigation, FooterNavigation
    typography/             # DisplayHeading, SectionHeading, EditorialText, Eyebrow, AnimatedHeading, SplitTextReveal, MarqueeText
    media/                  # MediaFrame, PortraitFrame, ProjectImage, VideoFrame, DeviceMockup, ImageReveal
    projects/               # ProjectRow, ProjectCard, ProjectPreview, ProjectMetadata, ProjectCategory, ProjectNavigation
    forms/                  # NumberedFormField, FormField, TextInput, TextArea, SelectField, FormError, FormSuccess
    feedback/               # LoadingIndicator, Skeleton, EmptyState, ErrorState
    home/                   # Reserved boundary for homepage sections
    about/                  # Reserved boundary for About page sections
    work/                   # Reserved boundary for Work index & case study sections
    experience/             # Reserved boundary for Experience timeline modules
    services/               # Reserved boundary for Services modules
    contact/                # Reserved boundary for Contact layout & form modules
    animations/             # Typed architectural contracts for GSAP primitives
    transitions/            # Typed architectural contracts for SVG transitions & preloader
    providers/              # Isolated client providers (AppProviders, SmoothScroll, Transition, Motion)
    shared/                 # LocationIndicator, LocalTime, TechnologyDisplay, DraftNotice & compatibility re-exports
    ui/                     # Button, OutlineButton, MagneticButton, FilterButton, CircularButton, ContactButton, TextLink, ArrowLink, SocialLink, IconButton, SectionDivider, Eyebrow, StatusIndicator, Icons
  proxy.ts                  # Next.js 16 Proxy blocking dev-only /design-system in production (true HTTP 404)
  config/
    site.ts                 # Single source of truth for Sumit Thakur's personal & SEO metadata
    navigation.ts           # Single source of truth for application routes and menu placement
  data/
    projects.ts             # Strongly typed local project catalog + lookup helpers
    experience.ts           # Typed experience timeline (draft placeholders, zero fabricated dates)
    skills.ts               # Qualitative capability groups (zero progress bars)
    education.ts            # Verified B.Tech AIML @ GGSIPU Batch of 2027 record
    services.ts             # Structured service offerings
  hooks/
    useMediaQuery.ts        # Hydration-safe useSyncExternalStore media query hook
    useReducedMotion.ts     # Hydration-safe reduced-motion hook
  lib/
    animations/
      config.ts             # Shared durations, easings, Lenis settings, media queries
      gsap.ts               # Idempotent client-only GSAP plugin registration (ScrollTrigger, SplitText, useGSAP)
    validation/
      contact.ts            # Shared Zod schema for contact inquiries
    utils.ts                # cn(), getBaseUrl(), absoluteUrl()
  styles/
    tokens.css              # Design system CSS variables & alternating [data-surface] tones
    typography.css          # Fluid clamp() editorial typographic utility classes
    animations.css          # Lenis CSS integration & reduced-motion guards
  types/
    site.ts                 # Config, navigation, and DraftableField<T> types
    project.ts              # Complete case study & media preview types
    experience.ts           # Experience, education, skill, and service types
    animation.ts            # Surface, smooth-scroll, and transition state contracts

public/
  images/
    portraits/
    projects/
    backgrounds/
  icons/
  documents/
  videos/
```

---

## 3. Server vs. Client Boundary Strategy

- `src/app/layout.tsx` and all route `page.tsx` files remain **React Server Components** by default.
- Client runtime concerns (`MotionConfig`, `SmoothScrollProvider`, `TransitionProvider`) are isolated inside `src/components/providers/AppProviders.tsx`.
- Future interactive islands (magnetic triggers, text reveals, curved menu drawer, contact form) will opt into `"use client"` strictly at the leaf or section boundary, never forcing entire pages onto the client.

---

## 4. Animation & Smooth-Scroll Integration Invariants

1. **Single RAF Loop**: `SmoothScrollProvider` initializes `Lenis` with `autoRaf: false` and advances it exclusively through `gsap.ticker` (`gsap.ticker.lagSmoothing(0)`). No secondary `requestAnimationFrame` loops may compete with Lenis/GSAP.
2. **ScrollTrigger Sync**: Every Lenis `scroll` event calls `ScrollTrigger.update()`. On App Router `pathname` navigation, scroll resets cleanly and `ScrollTrigger.refresh()` runs on the next frame.
3. **Singleton Plugin Registration**: `ensureGsapRegistered()` registers `ScrollTrigger`, `SplitText`, and `useGSAP` exactly once per client session, guarded against SSR execution.
4. **Reduced Motion**: When `prefers-reduced-motion: reduce` is active, Lenis is never instantiated (or is destroyed immediately if toggled), native scrolling is preserved, CSS transitions collapse, and `MotionConfig` enforces `reducedMotion="user"`.
5. **Cleanup Discipline**: All future component-level GSAP animations must use `useGSAP()` (from `@gsap/react`) or `gsap.context()` inside client components so timelines and ScrollTriggers revert cleanly on unmount and React Strict Mode double-invocation.

---

## 5. Data & Content Integrity Architecture

- All personal brand information lives in `src/config/site.ts`. Components must import from `siteConfig` instead of hardcoding personal details.
- Every unverified field uses `DraftableField<T>` or `contentStatus: "draft"` so editorial copy, URLs, timelines, and case study metrics can be audited and verified before production launch.
- Project routes (`/work/[slug]`) pre-render statically via `generateStaticParams()` and validate unknown slugs with Next.js `notFound()`.
