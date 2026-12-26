# Pointer Interaction, Custom Cursor & Magnetic Architecture

> Status: **Implemented & Verified (Prompt 09)**.
> Primary creative reference: `https://dennissnellenberg.com/` (tactile magnetic circular CTAs, subtle magnetic navigation links, editorial `"© Code by Sumit"` hover swap, contextual `"View"` cursor, and seamless cursor-following vertical project preview reel).
> **Governance Rule**: All future pages and interactive modules (Prompts 10–50) MUST reuse this centralized pointer architecture, `CursorProvider`, `Magnetic`, `HoverFill`, `FloatingPreview`, and `PointerParallax`. Never spawn competing pointer RAF loops, apply global `cursor: none`, or duplicate magnetic physics in individual routes.

---

## 1. Architecture Overview

```text
src/
  types/interactions.ts                            # CursorMode, MagneticPresetName, PointerSnapshot, FloatingPreviewItem
  config/interactions.ts                           # Centralized cursor modes, magnetic presets, hover fill & preview tokens
  styles/interactions.css                          # Custom cursor, brand swap mask, directional underlines, floating preview
  lib/animations/
    pointer.ts                                     # Ref-counted single-listener global pointer store + viewport edge clamping
    magnetic.ts                                    # Stable-hit-box GSAP quickTo magnetic attachment engine
    hover.ts                                       # Pointer quadrant detection, fill wave offsets & 6 image hover presets
  hooks/
    usePointerPosition.ts                          # Zero-render ref-first pointer position/velocity subscription
    useCursor.ts                                   # Access CursorProvider state, push/pop stack, and tuning overrides
    useMagnetic.ts                                 # Imperative magnetic attachment hook
    usePointerParallax.ts                          # Imperative pointer parallax hook
    useHoverIntent.ts                              # Debounced hover intent hook preventing rapid sweep flicker
  components/interactions/
    CursorProvider.tsx                             # Root contextual cursor stack, delegated [data-cursor], preloader/transition/input/touch sync
    CustomCursor.tsx                               # GSAP quickTo floating cursor (z-cursor: 60, pointer-events: none)
    CursorTarget.tsx                               # Declarative nested push/pop cursor wrapper with live prop sync
    Magnetic.tsx                                   # Reusable GSAP quickTo magnetic wrapper (stationary outer hit box)
    MagneticButton.tsx                             # Production magnetic CTA wrapper (re-exported by ui/Button.tsx)
    HoverFill.tsx                                  # GSAP bottom/top/direction-aware background fill sweep
    DirectionAwareHover.tsx                        # Opaque quadrant-entry editorial reveal panel
    PointerParallax.tsx                            # Opposing-layer subtle pointer depth parallax (isolated from ScrollTrigger)
    FloatingPreview.tsx                            # Dennis Snellenberg vertical reel cursor-following preview engine
  app/design-system/InteractionPlayground.tsx      # Dev-only Sections 26–28 playground & live tuning controls (404 in production)
```

### Root Provider Integration (`src/components/providers/AppProviders.tsx`)

```text
AnimationProvider (GSAP + capabilities + Lenis)
 └── PreloaderProvider (Cinematic preloader + handoff)
      └── TransitionProvider (Curved page transition boundary)
           └── CursorProvider (Contextual cursor stack + CustomCursor)
```

- **Preloader Coordination**: While `PreloaderProvider` is active, `CursorProvider` suppresses all enhanced cursor visuals (`isSuppressed = true`).
- **Page Transition Coordination**: Whenever `TransitionProvider` `phase !== "idle"` or `pathname` changes, `CursorProvider` immediately resets stale cursor stack entries.
- **Scroll-Settle Protection**: When scrolling stops (`subscribeScrollSelector(s => s.isScrolling)`), verifies `document.elementFromPoint(x, y)` so targets that scrolled out from beneath a stationary pointer cleanly dismiss stale cursors or previews.

---

## 2. Contextual Cursor Modes (`src/config/interactions.ts`)

Native pointer behaviour is preserved everywhere for ordinary reading, form entry, and text selection — **no global `cursor: none`**.

| Mode       | Size   | Fill / Ink                       | Default Label / Icon                              | Typical Usage                                          |
| ---------- | ------ | -------------------------------- | ------------------------------------------------- | ------------------------------------------------------ |
| `default`  | `10px` | Charcoal `#1C1D20`               | None _(hidden by default; opt-in via dev toggle)_ | Ordinary reading surface                               |
| `link`     | `38px` | Translucent `#455CE9` ring       | None                                              | Highlighted interactive link zones                     |
| `project`  | `84px` | Electric Blue `#455CE9` / `#FFF` | `"View"`                                          | `ProjectRow`, `ProjectCard`, showcase visuals          |
| `drag`     | `76px` | Charcoal `#1C1D20` / `#FFF`      | `"Drag"`                                          | Horizontal galleries & interactive carousels           |
| `media`    | `76px` | Charcoal `#1C1D20` / `#FFF`      | `"Play"` / `"Pause"`                              | Interactive video & walkthrough frames                 |
| `external` | `44px` | Electric Blue `#455CE9` / `#FFF` | `ArrowUpRight`                                    | External outbound links (`TextLink`, `ArrowLink`)      |
| `contact`  | `16px` | Electric Blue `#455CE9`          | None                                              | Magnetic contact emphasis zones                        |
| `hidden`   | `0px`  | Transparent                      | None                                              | Native pointer strictly preserved (text inputs, forms) |

```tsx
// Declarative nested target usage (restores previous mode on leave & syncs dynamic labels live)
<CursorTarget mode="project" label="View">
  <ProjectCard project={project} />
</CursorTarget>

// Or lightweight data attribute anywhere in Server Components
<Link href={`/work/${project.slug}`} data-cursor="project" data-cursor-label="View">
  ...
</Link>
```

---

## 3. Magnetic Movement Presets (`MAGNETIC_PRESETS`)

Outer hit containers remain **100% stationary** while GSAP `quickTo` animates only the inner visual layer and `[data-magnetic-inner]` text span independently — guaranteeing zero boundary oscillation, zero missed clicks, and zero layout shift. Bounds are cached lazily on `pointerenter` (invalidated on scroll/resize).

| Preset     | Outer Strength | Inner Strength | Max Offset | Follow  | Return Duration & Easing       | Target Elements                                                                            |
| ---------- | -------------- | -------------- | ---------- | ------- | ------------------------------ | ------------------------------------------------------------------------------------------ |
| `subtle`   | `0.22`         | `0.14`         | `7px`      | `0.35s` | `0.55s` `power3.out`           | `NavigationLink`, `BrandSignature`, small icon triggers                                    |
| `standard` | `0.32`         | `0.18`         | `14px`     | `0.42s` | `0.65s` `power3.out`           | Pill `Button`, `OutlineButton`, `sm`/`md` `CircularButton`                                 |
| `strong`   | `0.40`         | `0.22`         | `24px`     | `0.45s` | `0.72s` `elastic.out(1, 0.45)` | `lg`/`xl`/`cta` `CircularButton`, `ContactButton` ("About me", "Get in touch", "Send it!") |

```tsx
<MagneticButton preset="strong">
  <ContactButton href="/contact">Get in touch</ContactButton>
</MagneticButton>

<CircularButton magnetic="strong" size="lg" variant="charcoal" href="/about">
  About me
</CircularButton>

<NavigationLink href="/work">Work</NavigationLink> // subtle magnetic built-in
```

---

## 4. Hover Fills, Brand Signature, Project Preview Reel & Pointer Parallax

- **`HoverFill`**: Supports `direction="bottom"` (Dennis bottom-in -> top-out wave), `"top"`, and `"direction-aware"` (quadrant entry/exit). Scoped via `[data-gsap-fill="active"]` so CSS `:hover` rules never collide with GSAP's `yPercent` transform, and includes `focusin`/`focusout` parity for keyboard users.
- **`BrandSignature`**: Masks `"© Code by Sumit"` smoothly upward to `"© Sumit Thakur"` on fine-pointer hover/focus using a fixed-height inline CSS Grid track (`.ds-brand-swap-mask`) with zero layout shift to adjacent links and `aria-hidden="true"` on the decorative duplicate span.
- **`FloatingPreview` + `ProjectRow`**: Stacks all project frames into a single vertical clipped reel (`yPercent: -activeIndex * 100`, `overwrite: "auto"`), tracking the pointer via `gsap.quickTo` (`0.22s`, `power3.out`) and clamping safely inside viewport edges (`clampPreviewToViewport`, `topSafeOffsetPx: 88`). Sibling rows soften gently (`dimmed`) while hovering.
- **`PointerParallax`**: Displaces inner depth layers (`subtle: 5px`, `standard: 10px`, `strong: 18px`) with opposing `background` (`-1`) / `foreground` (`+1`) signs inside an isolated transform wrapper that never conflicts with ScrollTrigger `<Parallax>`.
- **6 Restrained Image Hover Presets (`IMAGE_HOVER_PRESETS`)**: `scale`, `scale-directional`, `masked-reveal`, `arrow-entrance`, `view-cursor`, and `video-preview` — zero 3D distortion, zero heavy blur, zero neon glows.

---

## 5. Mobile, Touch, Accessibility & Performance Invariants

- **Touch & Hybrid Devices**: Uses `useDeviceCapabilities()` (`(hover: hover) and (pointer: fine)`) PLUS live `event.pointerType === "touch"` monitoring so tablets and touchscreens disable custom cursors, magnetic pulling, floating previews, and pointer parallax immediately while displaying static 4:3 project imagery directly.
- **Reduced Motion (`prefers-reduced-motion: reduce`)**: Responds live without reload — disables custom cursor, magnetic tracking, floating previews, pointer parallax, and brand swap motion while preserving crisp colour/underline states and full click/keyboard usability.
- **Native Inputs & Keyboard Focus**: Automatically suppresses custom cursor over `input`, `textarea`, `select`, `[contenteditable='true']`, and `[data-cursor="hidden"]`; preserves text selection, `>= 44px` hit areas, and high-contrast `2px solid #455CE9` `:focus-visible` outlines (with white text parity across focused circular & outline buttons).
- **Performance**: Single ref-counted `window` `pointermove` listener; zero React state updates during pointer movement; `CustomCursor` tracks `lastVisible` so scale/opacity tweens fire strictly on visibility transitions (never per pointer move); bounds cached lazily on `pointerenter`.

---

## 6. External Component Inspiration & Licensing

All components in `src/components/interactions/` are **original in-house TypeScript + GSAP 3.15 implementations** — zero proprietary source code or third-party cursor libraries were installed or copied:

- **Primary Design Inspiration**: `https://dennissnellenberg.com/` (`/work`, `/about`, `/contact`) — strictly studied for visual proportions, magnetic pull feel, vertical preview reel ergonomics, and circular CTA waves (proprietary site; zero code or assets copied).
- **Secondary Interaction References** (shortlisted in Prompt 02, `docs/COMPONENT_REFERENCES.md`):
  - Magic UI `Smooth Cursor` (MIT License) — referenced for contextual pointer ergonomics; built natively with GSAP `quickTo` instead of extra spring libraries.
  - Aceternity UI `Following Pointer` (Aceternity Free License) — referenced for viewport-bounded hover labels; built natively with GSAP `quickTo` + `FloatingPreview` vertical reel.
  - 21st.dev `Magnetic Cursor` — referenced for magnetic target concepts; built natively with GSAP `quickTo` without installing `vecteur`.

---

## 7. Live Verification Results & Known Limitations

- **Verified Live (`http://localhost:3002/design-system` Sections 26–28 + `/work/staffsphere` + `/`)**:
  - All 8 cursor modes (`default`, `link`, `project`, `drag`, `media` live `Play` -> `Pause` while stationary, `external`, `contact`, `hidden`), nested `CursorTarget` push/pop, native `<input>` suppression & typing, live tuning sliders + Reset.
  - Magnetic circular CTAs (`Get in touch`, `About me`, `More work`, `CV`), `BrandSignature` vertical swap without layout shift, `HoverFill` (`Bottom-to-Top`, `Top-to-Bottom`, `Direction-Aware` clean enter/exit with zero stuck fills), `ProjectRow` + `FloatingPreview` vertical reel rapid sweep (`01` -> `02` -> `03` -> `04`) with sibling dimming & clean unmount on leave/route change, `PointerParallax`, solid `#1C1D20` `DirectionAwareHover`, and `ProjectCard` presets.
  - Live `prefers-reduced-motion: reduce` toggle (no reload), mobile touch emulation (`Touch / Coarse (Disabled) · simplified` + visible static 4:3 mobile cards), keyboard Tab contrast, and all 9 responsive viewports (`320px`–`2560px`) with **0 console errors** and **0 hydration errors**.
  - **Lighthouse (`/`, Desktop & Mobile)**: **100** Accessibility, **100** Best Practices, **100** SEO, **100** Agentic Browsing.
- **Known Limitations**:
  - `TransitionProvider` is currently the Prompt 01 state contract (Prompt 08 full curved SVG page transitions remain queued); `CursorProvider` is already wired to suppress/reset whenever `phase !== "idle"` or `pathname` changes.
  - Dev-mode trace on the 28-section `/design-system` specimen measured `CLS: 0.00` and `INP: 204ms` (including React DevTools & Grammarly extensions on a single large dev page); production routes exclude `/design-system` (HTTP `404`) and keep pages lightweight.

---

## 10. Prompt 10 Global Navigation Integration

- **BrandSignature & Desktop Header Links**: `DesktopHeader` wraps `BrandSignature` and every `NavigationLink` (`Work`, `About`, `Contact`) with `Magnetic preset="subtle"` (`0.22` pull) and routes clicks through `TransitionLink`.
- **Floating Circular Menu Trigger**: `FloatingMenuButton` integrates `Magnetic preset="subtle"` with the circular Electric Blue fill (`ds-fill-trigger`) and morphing `HamburgerIcon`, disabling pointer events and applying `inert` after blurring when hidden above `95px`.
- **Cursor Reset on Drawer Open**: Opening `NavigationOverlay` calls `resetCursor()` so any active `"project"`, `"media"`, or `"link"` cursor badge clears immediately behind the modal drawer (`z-nav-overlay: 70` > `z-cursor: 60`).
- **Touch & Reduced Motion Parity**: Verified live on mobile touch emulation (`390×844` — `Enhanced Cursor Active: Disabled`, `Pointer Capability: Touch / Coarse (Disabled) · simplified`) and `prefers-reduced-motion: reduce` (`instant fade`, zero magnetic displacement).
- **Verified Live Metrics (Prompt 10)**: Interactive scroll + curved drawer open/close trace on `/` measured **LCP `274ms`**, **INP `90ms`**, and **CLS `0.00`**.
