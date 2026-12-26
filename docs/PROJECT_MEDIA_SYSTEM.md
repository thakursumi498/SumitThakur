# Project Media System (Prompt 18)

> Transforms the Prompt 17 case study template into a cinematic, data-driven media presentation system. Components are **ready**; project **assets are not** (see [Media Inventory](#6-actual-project-media-inventory)).

## 1. Architecture

```
src/
  config/project-media.ts            ← single source of durations/offsets/flags (no magic numbers)
  types/project-media.ts             ← media section discriminated-union variants
  types/case-study.ts                ← asset models, MediaBehaviorOptions, ProjectCoverConfig, section union
  lib/animations/
    mediaReveal.ts                   ← scale / clip-path reveal (GSAP)
    parallaxBounds.ts                ← PURE overscan maths (unit tested)
    mediaParallax.ts                 ← scoped ScrollTrigger parallax + ResizeObserver
    gallery.ts                       ← scrollLeft tween for the gallery track
    lightbox.ts                      ← lightbox in/out timelines
    caseStudy.ts                     ← hero entrance timeline (refined)
  hooks/
    useMediaReveal.ts  useMediaParallax.ts  useProjectGallery.ts  useVideoVisibility.ts
  components/projects/
    case-study/  ProjectHero · ProjectCover (7 variants) · ProjectMedia (media dispatcher) · ProjectSectionRenderer
    devices/     LaptopMockup · BrowserMockup · PhoneMockup · TabletMockup · PhoneShowcase · MultiDeviceShowcase
    media/       MediaReveal · ParallaxMedia · ProjectMediaFrame · ProjectMediaImage · FullWidthMedia ·
                 ProjectImageGrid · AsymmetricMedia · FeatureMedia · ProjectGallery · GalleryControls ·
                 ProjectLightbox · ProjectVideo · MediaCaption
  styles/ project-media.css · device-mockups.css · project-gallery.css · project-lightbox.css
```

No new animation engine, scroll listener, cursor provider or scroll-lock system was introduced: everything reuses the global GSAP ticker/ScrollTrigger/Lenis, `useAnimationContext` motion profile, `CursorProvider` (`media` mode) and token-based `lockScroll`.

## 2. Three-transform separation

| Layer    | Element                                         | Owner                 | Property                                |
| -------- | ----------------------------------------------- | --------------------- | --------------------------------------- |
| Reveal   | `[data-media-reveal]` root + `.pm-reveal-inner` | `createMediaReveal`   | `clip-path`, `scale`                    |
| Parallax | `.pm-parallax-layer`                            | `createMediaParallax` | `y`                                     |
| Hover    | `<img>`                                         | CSS                   | `scale(1.025)` on expand-capable images |

## 3. Data model (`CaseStudySection` union)

Media variants: `single-image`, `image-grid`, `gallery`, `laptop`, `browser`, `phone`, `tablet`, `multi-device`, `full-width-media`, `feature-media`, `asymmetric-media`, `video` (plus all Prompt 17 narrative variants). Legacy `image-gallery` / `device-showcase` were replaced by `gallery` and the device variants (no project used them).

Shared options (`MediaBehaviorOptions`): `enableReveal` (default `true`), `enableParallax` (`false`), `enableLightbox` (`false`). Presentation fields: `background`, `mediaNumber`, `mediaLabel`. Assets: `id`, `src`, `alt`, `width`, `height`, `caption`, `background`, `objectFit`, `objectPosition`, `priority`, `loading`.

Cover composition lives on the project (`cover?: ProjectCoverConfig` → `Project.coverConfig`): `variant`, `aspectRatio`, `background`, `frameColour`, `enableReveal/Parallax/Lightbox`.

## 4. Renderer

`ProjectSectionRenderer` → `ProjectMediaSection` (exhaustive `never` switch). Empty or incomplete optional sections are skipped by `isSectionContentEmpty` (e.g. a `multi-device` without its phone, an empty `gallery`). No broken placeholders are ever rendered in production; in development `ProjectMediaImage` shows the failing `src`.

## 5. Adding a media section (no core animation changes)

1. Add verified files under `public/images/projects/<slug>/` (and `public/videos/projects/<slug>/`).
2. Reference them in `src/content/projects/<slug>.ts` → `assets` (cover, `mobileScreenshots`, …) and/or `sections: [...]`, e.g.
   ```ts
   { id: "desktop", type: "laptop", screenshot: { src, alt, width, height }, enableLightbox: true, mediaNumber: "01", mediaLabel: "Desktop interface" }
   ```
3. Optionally choose a cover: `cover: { variant: "laptop", frameColour: "silver" }`.
4. Run `npm run test:projects` (validation catches desktop captures in phone frames, duplicate phone screens, missing alt/dimensions, silent-video descriptions, decorative-audio, …) then verify `/work/<slug>`.

## 6. Actual project media inventory

Verified by listing `public/` — every project folder currently contains **only `.gitkeep`**:

| Project                | Logo | Cover | Desktop | Mobile | Tablet | Gallery | Video | Brand colours | Approval      |
| ---------------------- | ---- | ----- | ------- | ------ | ------ | ------- | ----- | ------------- | ------------- |
| StaffSphere            | —    | —     | —       | —      | —      | —       | —     | not verified  | pending owner |
| Relay                  | —    | —     | —       | —      | —      | —       | —     | not verified  | pending owner |
| Property25             | —    | —     | —       | —      | —      | —       | —     | not verified  | pending owner |
| AI Voice Calling Agent | —    | —     | —       | —      | —      | —       | —     | not verified  | pending owner |
| Portmic                | —    | —     | —       | —      | —      | —       | —     | not verified  | pending owner |
| Oops We Did It         | —    | —     | —       | —      | —      | —       | —     | not verified  | pending owner |

Consequently all six case studies correctly render the truthful **text-led cover** and no media sections. No project is assumed to be a website or to have a mobile UI.

## 7. Known limitations

- Component readiness ≠ asset completeness: no real screenshots/videos exist yet.
- Parallax is intentionally disabled for images displayed at their natural ratio (no overscan).
- The lightbox uses native `<dialog>`; very old browsers without `showModal()` are unsupported.

## 8. Next case-study preview

`getNextProjectMedia()` uses the destination thumbnail first, then the cover, with positive dimensions and usable alt text. The shared `ProjectMediaFrame` lazy loads the asset into a reserved 16:10 stage. The expansion wrapper owns the scroll-linked scale. Reveal, bounded parallax and hover retain separate transform layers. An approved caption stays outside the primary link. The six public endings have no registered image, so the layout collapses the preview area. The development specimen uses a labeled local SVG and exercises the motion paths. [Next Project experience](./NEXT_PROJECT_SYSTEM.md)

The scroll reveal disposes of its trigger after the timeline finishes. This keeps GSAP's trigger list intact while it measures sibling media on deep-linked entry.
