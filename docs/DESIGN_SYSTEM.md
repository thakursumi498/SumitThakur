# Design System — Production Implementation Reference

> Status: **Implemented & Verified (Prompt 03; extended through Prompts 04–07 & 09)**.
> **Mandatory Rule**: All future prompts must consume these CSS custom properties, typography classes, layout primitives, buttons, icons, `MediaFrame`, `MOTION_TOKENS`, and `INTERACTION_CONFIG` (`docs/INTERACTION_ARCHITECTURE.md`). Never introduce arbitrary colours, font sizes, spacing values, z-index magic numbers, or competing animation timings without documenting a deliberate design rationale.

---

## 1. Final Font Selection & Rationale

Evaluated four legally available modern sans-serif typefaces (`Inter`, `Manrope`, `Geist`, `DM Sans`) against the editorial neo-grotesque proportions of `dennissnellenberg.com`:

| Candidate                     | Evaluation Summary                                                                                                                                                                                                                                                                                                      | Decision                               |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| **Inter**                     | Crisp UI legibility, but tall x-height and ubiquitous SaaS-dashboard personality lack bespoke European editorial character at `140px+` display scale.                                                                                                                                                                   | Not selected                           |
| **Geist**                     | Clean technical precision suited to developer documentation, but slightly rigid geometric bowls read more dev-tool than creative flagship.                                                                                                                                                                              | Not selected                           |
| **Manrope**                   | Warm semi-condensed geometry, but subtle terminal quirks feel slightly busier at oversized marquee scale.                                                                                                                                                                                                               | Not selected                           |
| **DM Sans (Variable `opsz`)** | Neo-grotesque Swiss proportions (inspired by classic low-contrast grotesques like Neue Montreal) with **native optical sizing (`opsz: 9–40`)** and continuous weight axis (`100–1000`, supporting `450` editorial display weight) in **one single variable WOFF2 file** via `next/font/google` (SIL Open Font License). | **Selected (Single Primary Typeface)** |

- **Loading Configuration** (`src/app/layout.tsx`): `DM_Sans({ subsets: ["latin"], axes: ["opsz"], variable: "--font-dm-sans", display: "swap" })`.
- **Restrained Weights**: `400` (body & statements), `450` (display headings, buttons, nav links), `500` (eyebrows & compact subheadings). Bold (`700+`) is avoided to maintain editorial sophistication.

---

## 2. Final Colour & Semantic Surface System

Defined in `src/styles/tokens.css` and bridged into Tailwind CSS v4 (`@theme inline`) in `src/app/globals.css`.

### 2.1 Core Primitive Palette

| Name                | Hex       | Token                         |
| ------------------- | --------- | ----------------------------- |
| Charcoal Black      | `#1C1D20` | `--color-charcoal`            |
| Deep Black          | `#101113` | `--color-deep-black`          |
| Pure White          | `#FFFFFF` | `--color-white`               |
| Off White           | `#F1F1F1` | `--color-off-white`           |
| Neutral Grey        | `#999D9E` | `--color-neutral-grey`        |
| Electric Blue       | `#455CE9` | `--color-electric-blue`       |
| Electric Blue Hover | `#334BD3` | `--color-electric-blue-hover` |
| Light Border        | `#D8D8D8` | `--color-border-light-raw`    |
| Dark Border         | `#38393C` | `--color-border-dark-raw`     |
| Muted Dark Text     | `#66686B` | `--color-muted-dark-text`     |
| Muted Light Text    | `#B5B7BA` | `--color-muted-light-text`    |

### 2.2 Semantic Variables & Contextual Surfaces (WCAG AA Verified — 100/100 Lighthouse)

All 16+ semantic tokens (`--color-background`, `--color-foreground`, `--color-background-dark`, `--color-background-light`, `--color-surface`, `--color-accent`, `--color-accent-hover`, `--color-accent-text`, `--color-text-primary`, `--color-text-secondary`, `--color-text-muted`, `--color-border`, `--color-border-subtle`, `--color-success`, `--color-error`, `--color-selection`, `--color-overlay`) adapt automatically across 5 contextual surfaces via `[data-surface]` — **no user-controlled theme toggle**:

- `dark` (`#1C1D20` bg, `#FFFFFF` primary, `#B5B7BA` secondary, `#38393C` border, `#8496FF` accessible accent text)
- `deep-dark` (`#101113` bg, `#FFFFFF` primary, `#B5B7BA` secondary, `#38393C` border, `#8496FF` accessible accent text)
- `light` (`#FFFFFF` bg, `#1C1D20` primary, `#66686B` secondary, `#D8D8D8` border, `#334BD3` accessible accent text, `#146C33` success, `#B91C1C` error)
- `off-white` (`#F1F1F1` bg, `#1C1D20` primary, `#66686B` secondary, `#D8D8D8` border, `#334BD3` accessible accent text, `#146C33` success, `#B91C1C` error)
- `neutral` (`#999D9E` hero bg, `#1C1D20` primary >= 6.2:1 contrast, `#101113` accent text, `#062B12` success, `#4C0B0B` error)

**Strategic Electric Blue Rule**: Use `#455CE9` (`--color-accent`) selectively for solid circular buttons (`#FFFFFF` ink = `5.35:1` AA), hover fill sweeps, active indicators, custom cursor pills, contact actions, and focus outlines (`2px solid #455CE9`, `3px` offset). For small text links/indices on dark backgrounds, use `--color-accent-text` (`#8496FF` -> `> 6.8:1` AA/AAA).

---

## 3. Complete Fluid Typography Scale (14 Categories)

Implemented inside `@layer components` in `src/styles/typography.css` so Tailwind utility classes always override cleanly:

| #   | Category            | Utility Class                  | Token / Fluid Size                                                        | Weight & Leading |
| --- | ------------------- | ------------------------------ | ------------------------------------------------------------------------- | ---------------- |
| 01  | Cinematic Display   | `.type-cinematic`              | `clamp(3rem, 9.5vw, 10.5rem)`                                             | `450` / `1.02`   |
| 02  | Hero Name Marquee   | `.type-hero-marquee`           | `clamp(4.75rem, 16vw, 19rem)` _(clipped inside `FullBleed clipOverflow`)_ | `450` / `0.94`   |
| 03  | Page Title          | `.type-page-title`             | `clamp(2.5rem, 7.6vw, 8.5rem)`                                            | `450` / `1.02`   |
| 04  | Section Heading     | `.type-section-heading`        | `clamp(2rem, 4.8vw, 5.25rem)`                                             | `450` / `1.08`   |
| 05  | Editorial Statement | `.type-editorial-statement`    | `clamp(1.5rem, 3.2vw, 3.5rem)`                                            | `400` / `1.26`   |
| 06  | Project Title       | `.type-project-title`          | `clamp(1.625rem, 3.8vw, 4.25rem)`                                         | `450` / `1.06`   |
| 07  | Body Large          | `.type-body-lg`                | `clamp(1.125rem, 1.45vw, 1.4375rem)`                                      | `400` / `1.56`   |
| 08  | Body Regular        | `.type-body`                   | `clamp(1rem, 1.05vw, 1.125rem)`                                           | `400` / `1.62`   |
| 09  | Small Descriptive   | `.type-body-sm`                | `0.875rem`                                                                | `400` / `1.55`   |
| 10  | Navigation Text     | `.type-nav`                    | `clamp(0.9375rem, 1vw, 1.0625rem)`                                        | `450` / `1.2`    |
| 11  | Metadata / Eyebrow  | `.type-meta` / `.type-eyebrow` | `0.75rem` uppercase `0.1em` tracking, `tabular-nums`                      | `500` / `1.35`   |
| 12  | Form Labels         | `.type-form-label`             | `clamp(1.0625rem, 1.35vw, 1.375rem)`                                      | `450` / `1.35`   |
| 13  | Button Labels       | `.type-button`                 | `clamp(0.9375rem, 1vw, 1.0625rem)`                                        | `450` / `1.1`    |
| 14  | Captions            | `.type-caption`                | `0.8125rem`, `tabular-nums`                                               | `400` / `1.45`   |

---

## 4. Responsive Spacing, Containers & Editorial Grid

- **Spacing Scale**: `--space-2xs (4px)`, `--space-xs (8px)`, `--space-sm (12px)`, `--space-md (20px)`, `--space-lg (32px)`, `--space-xl (48px)`, `--space-2xl (72px)`, `--space-3xl (112px)`, `--space-4xl (160px)`.
- **Section Padding**: `--section-padding-sm` (`clamp(3.5rem, 6vw, 6rem)`), `-md` (`clamp(4.5rem, 8.5vw, 8.5rem)`), `-lg` (`clamp(5.25rem, 10.5vw, 10.5rem)`), `-xl` (`clamp(6.25rem, 12vw, 12rem)`).
- **Responsive Container Padding**: `20–24px` mobile -> `32–48px` tablet (`>= 768px`) -> `64–100px` desktop (`>= 1024px`) -> `100–140px` large desktop (`>= 1600px`).
- **Inner Content Preservation Rule**: Containers compute `max-width: calc(var(--container-width) + var(--container-padding) * 2)` so inner content stays at full `1440px` (`--container-width`), `1216px` (`--content-width`), or `768px` (`--editorial-width`) without shrinking on `1920px`/`2560px` monitors.
- **Editorial Grid** (`src/styles/layout.css`): `4` columns mobile -> `8` columns tablet (`>= 768px`) -> `12` columns desktop (`>= 1024px`).

---

## 5. Reusable Primitives & Usage Examples

### Layout Primitives (`src/components/layout/`)

`Container`, `Section`, `EditorialGrid`, `GridColumn`, `FullBleed`, `Stack`, `Inline`

```tsx
<Section surface="off-white" spacing="lg">
  <Container>
    <EditorialGrid>
      <GridColumn span={4} mdSpan={5} lgSpan={7}>
        <DisplayHeading variant="statement">Editorial narrative...</DisplayHeading>
      </GridColumn>
      <GridColumn span={4} mdSpan={3} lgSpan={4} lgStart={9}>
        <ContactButton href="/contact">Get in touch</ContactButton>
      </GridColumn>
    </EditorialGrid>
  </Container>
</Section>
```

### UI & Button Primitives (`src/components/ui/`)

`Button`, `OutlineButton`, `MagneticButton`, `FilterButton`, `CircularButton` (`sm` 64–80px, `md` 100–120px, `lg` 140–180px, `cta` up to 200px), `ContactButton`, `TextLink` (`underline` / `dot` / `plain`), `IconButton` (mandatory `aria-label`, optional `pressed`), `SectionDivider` (with continuous hairline `accentSlot`), `Eyebrow`, `StatusIndicator`, and unified `Icons` (Lucide `strokeWidth={1.5}` + original custom SVGs `TwoLineMenuIcon`, `WireframeGlobeIcon`, `ListViewIcon`, `GridViewIcon`, `GithubSocialIcon`, `LinkedinSocialIcon`, `InstagramSocialIcon`, `XSocialIcon`).

### Shared Media, Heading & Domain Libraries

- **Typography (`src/components/typography/`)**: `DisplayHeading`, `SectionHeading`, `EditorialText`, `Eyebrow`, `AnimatedHeading`, `SplitTextReveal`, `MarqueeText`.
- **Media (`src/components/media/`)**: `MediaFrame`, `PortraitFrame`, `ProjectImage`, `VideoFrame`, `DeviceMockup`, `ImageReveal`.
- **Projects (`src/components/projects/`)**: `ProjectRow`, `ProjectCard`, `ProjectPreview`, `ProjectMetadata`, `ProjectCategory`, `ProjectNavigation`.
- **Forms, Navigation, Feedback & Shared**: `NumberedFormField`, `FormField`, `TextInput`, `TextArea`, `SelectField`, `FormError`, `FormSuccess`, `BrandSignature`, `NavigationLink`, `MenuTrigger`, `SocialNavigation`, `FooterNavigation`, `LocationIndicator`, `LocalTime`, `TechnologyDisplay`, `LoadingIndicator`, `Skeleton`, `EmptyState`, `ErrorState`. See full prop & usage matrix in [COMPONENT_LIBRARY.md](./COMPONENT_LIBRARY.md).

---

## 6. Motion Tokens & Standardized Z-Index Ladder

- **Motion Tokens & Runtime Engine** (`src/lib/animations/` & `src/components/animations/`):
  - Durations: `instant (100ms)`, `fast (180ms)`, `normal (300ms)`, `medium (450ms)`, `slow (700ms)`, `cinematic (1000ms)`, `pageTransition (1150ms)`.
  - GSAP / CSS Easings: `standard`, `entrance`, `editorial`, `exit`, `cinematic`, `smoothInOut`, `magnetic`, `pageTransition`.
  - Standardized staggers, hover scales, parallax intensities (`6%`/`10%`/`15%`), Lenis interpolation (`lerp: 0.1`, `autoRaf: false`), token-based scroll locks, and 10 reusable GSAP primitives documented in [ANIMATION_ARCHITECTURE.md](./ANIMATION_ARCHITECTURE.md).
- **Z-Index Ladder**: `base (0)` -> `decorative (10)` -> `preview (20)` -> `sticky (30)` -> `header (40)` -> `floating-nav (50)` -> `cursor (60)` -> `nav-overlay (70)` -> `modal (80)` -> `transition (90)` -> `preloader (100)`.
- **Cascade Discipline**: All custom component CSS in `typography.css`, `layout.css`, and `animations.css` lives inside `@layer components` so Tailwind v4 utility classes remain cleanly composable.

---

## 7. Development Specimen Route

- Available in development only at `/design-system` (`src/app/design-system/page.tsx`).
- Explicitly returns true HTTP `404` in production via `src/proxy.ts` (`matcher: ["/design-system", "/design-system/:path*"]`) plus defense-in-depth `notFound()` inside the route, excluded from `sitemap.ts`, disallowed in `robots.ts`, and annotated with `robots: { index: false, follow: false, nocache: true }`.
