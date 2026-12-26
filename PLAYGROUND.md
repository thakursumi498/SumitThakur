# Creative Playground Architecture (`PLAYGROUND.md`)

The `/playground` route is an optional personal creative coding laboratory designed to showcase interactive physics, variable typography, real-time 3D materials, GLSL shaders, and bounded spatial UI — explicitly labeled as personal experiments and kept distinct from production case studies under `/work`.

---

## 1. Route & Navigation Integration

- **Route**: `src/app/playground/page.tsx` (statically prerendered when `featureFlags.playgroundEnabled === true`; calls `notFound()` when disabled).
- **Navigation Placement**: Listed as a secondary link beside `Resume` inside the global Navigation Drawer (`src/config/navigation.ts`) and indexed inside the `Cmd/Ctrl+K` Command Palette so the primary header (`Work / About / Contact`) and core 7-link footer stay uncluttered.
- **Hero**: Compact editorial introduction (`"An ongoing experiment."`) with inline link to `/work`, `<MotionPreference tone="light" />`, and `<CommandPaletteTrigger tone="light" />`.

---

## 2. Typed Experiment Registry (`src/data/experiments.ts`)

All experiments are registered in `PLAYGROUND_EXPERIMENTS` using the strict `PlaygroundExperiment` interface (`id`, `slug`, `number`, `title`, `description`, `category`, `technologies`, `previewAsset`, `interactionType`, `qualityRequirements`, `usesWebGL`, `enabled`, `isPersonalDemo: true`, `accessibilityNotes`):

1. **01 — Magnetic Field (`MagneticField.tsx`)**: 24-node geometric lattice responding to pointer proximity with Attract/Repel polarity, bounded radius slider (`70px–180px`), keyboard `"Pulse wave"` button, automatic `IntersectionObserver` offscreen pause, and static lattice fallback under reduced motion.
2. **02 — Interactive Typography (`TypographyExperiment.tsx`)**: Live variable `DM Sans` weight (`250–850`), optical size, and letter-spacing (`-0.045em` to `+0.03em`) specimen controlled via pointer coordinates, manual range slider, or typographic presets (`Editorial`, `Airy`, `Sculpted`). Preserves selectable semantic text.
3. **03 — Interactive Material Studio (`MaterialExperiment.tsx` + `MaterialStudioCanvas.tsx`)**: Lazy-loaded (`next/dynamic({ ssr: false })`) Three.js PBR studio exploring Metalness, Roughness, Rotation speed, and Accent color on an original procedural torus-knot + accent ring sculpture. Never mounts until explicitly launched by the user; falls back to a crisp vector studio preview when WebGL is unsupported or reduced motion is active.
4. **04 — Liquid Shader Lab (`DistortionExperiment.tsx`)**: Controlled sandbox over Phase 8.2's `<DistortionImage>` using approved visuals resolved on the server from `src/config/assets.ts` (`staffsphere-cover`, `relay-cover`). Exposes Variant selector, strictly clamped Intensity (`6`–`30`), Image swap, and instant WebGL/Fallback toggle.
5. **05 — Draggable Editorial Canvas (`DraggableComposition.tsx`)**: Four tactile studio cards bounded inside a dot-grid spatial frame using Pointer Events (`setPointerCapture` + `touch-action: none` strictly on draggable cards so vertical page scrolling is never trapped). Includes full keyboard arrow-key nudging (`16px` / `32px` with Shift), `Enter` to bring to front, and `"Reset layout"`.

---

## 3. Performance & GPU Resource Discipline

- **Mutual Exclusion (`<= 1` Active WebGL Context)**: `PlaygroundGrid` coordinates `activeWebglId` so launching Experiment 03 (3D Material Studio) automatically stops Experiment 04's WebGL shader (and vice versa). At rest on initial load of `/playground`, **`0` WebGL contexts** are active.
- **Offscreen & Hidden-Tab Pause**: `MagneticField` pauses via `IntersectionObserver` and `document.hidden`; `MaterialStudioCanvas` pauses rendering when hidden or paused and runs explicit `disposeThreeResources` + `renderer.dispose()` + `WEBGL_lose_context` on deactivate/unmount.
- **No Unbounded Parameters**: All shader intensities, radii, weights, and PBR values are clamped within tested visual and performance bounds.

---

## 4. Adding or Disabling Future Experiments

- **Disable a single experiment**: Set `enabled: false` on its entry in `src/data/experiments.ts`.
- **Disable the entire Playground**: Set `playgroundEnabled: false` in `src/lib/interactions/feature-flags.ts` (automatically hides route links and returns 404 on `/playground`).
- **Add a new experiment**:
  1. Register a typed entry in `src/data/experiments.ts` with honest `accessibilityNotes` and `usesWebGL` flag.
  2. Create a focused component inside `src/components/playground/` (lazy-load via `next/dynamic({ ssr: false })` if it uses WebGL or heavy rendering).
  3. Wire it into `PlaygroundGrid.tsx` (sharing `activeWebglId` if it allocates a WebGL context).

---

## 5. Attribution

- Variable font: **DM Sans** (loaded via `next/font/google`, SIL Open Font License).
- Graphics & UI primitives: MIT-licensed `three`, `lucide-react`, `next`, and `react`.
- Preview imagery in Experiment 04 comes from the centralized demo project visuals in `public/images/demo/projects/`.
