# Microinteractions, Keyboard Shortcuts & Feature Flags (`MICROINTERACTIONS.md`)

Phase 8.4 establishes a cohesive, restrained microinteraction layer across Sumit Thakur's personal portfolio — combining responsive tactile feedback, centralized toast notifications, a `Cmd/Ctrl+K` quick-navigation command palette, a user motion preference toggle, and tasteful optional Easter eggs without compromising speed or professionalism.

---

## 1. Implemented Microinteractions & Shared Utilities

### Configuration & Feature Flags (`src/lib/interactions/`)

- `src/lib/interactions/feature-flags.ts` — Centralized master toggles (`playgroundEnabled`, `commandPaletteEnabled`, `easterEggsEnabled`, `customCursorEnabled`, `microinteractionsEnabled`, `webglEnabled`, `soundEnabled: false`).
- `src/lib/interactions/interaction-config.ts` — Unified timing, press scale (`0.975`), focus outline, magnetic caps, underline speeds, and reduced-motion policies extending `src/config/interactions.ts`.
- `src/lib/interactions/clipboard.ts` — Resilient `copyTextToClipboard` utility (Clipboard API + safe fallback; resolves `true` only on genuine copy success).
- `src/lib/interactions/toast-store.ts` — Deduplicating external notification store (`success`, `error`, `info`, `warning`), capped at 3 visible notifications with manual dismiss & auto-timeout.
- `src/lib/interactions/motion-preference.ts` — Hydration-safe `"system" | "reduced"` user motion preference store (`localStorage` key `"st-motion-preference"`). Wired directly into `src/hooks/useReducedMotion.ts` so opting into Reduced Motion disables magnetic attraction, 3D idle animations, scroll choreography, liquid shaders, custom cursor, and Easter eggs across the entire site — while NEVER overriding OS `prefers-reduced-motion: reduce` into stronger motion.
- `src/lib/interactions/keyboard-shortcuts.ts` — `isCommandPaletteShortcut`, `isEditableElement`, `buildCommandPaletteItems`, and `filterCommandPaletteItems`.

### Interaction Components (`src/components/interactions/`)

- `AnimatedArrow.tsx` — Directional icon microinteractions (`"diagonal-swap"`, `"slide"`, `"rotate-accordion"`, `"down-intent"`) using Lucide icons (`aria-hidden="true"`).
- `AnimatedLink.tsx` — Editorial underline link variants (`"left-to-right"`, `"center-expand"`, `"active-bar"`) with optional persistent baseline and keyboard focus states.
- `CopyButton.tsx` — Reusable accessible clipboard trigger with truthful `"Copied"` confirmation and toast feedback.
- `ToastViewport.tsx` — Minimal high-contrast bottom-left editorial notification stack mounted once in `AppProviders`.
- `CommandPalette.tsx` — Accessible `Cmd/Ctrl+K` dialog + visible `<CommandPaletteTrigger>` buttons mounted in the Global Footer and Navigation Drawer.
- `MotionPreference.tsx` — Compact pill toggle mounted in the Global Footer, Navigation Drawer, and `/playground` hero.
- `SignatureInteraction.tsx` — Tasteful brand wordmark Easter egg (3 rapid clicks on `© Code by Sumit` while on `/` triggers a brief SVG calligraphic flourish + toast linking to `/playground`) and a single once-per-session clean developer console note.

---

## 2. Keyboard Shortcuts & Command Palette Behavior

| Shortcut                   | Scope                                       | Action                                                                             |
| :------------------------- | :------------------------------------------ | :--------------------------------------------------------------------------------- |
| `Cmd+K` / `Ctrl+K`         | Global (when no other modal dialog is open) | Opens or closes the Quick Navigation Command Palette                               |
| `↑` / `↓` / `Home` / `End` | Inside Command Palette                      | Navigates available routes and actions                                             |
| `Enter`                    | Inside Command Palette                      | Navigates via `TransitionProvider` or executes the selected action                 |
| `Escape`                   | Inside Command Palette                      | Closes dialog and restores focus cleanly to the triggering control                 |
| `Arrow Keys` / `Enter`     | Inside `/playground` Experiment 05          | Nudges focused artifact `16px` (`32px` with Shift) inside bounds / brings to front |

Available actions inside the Command Palette strictly respect verified configuration:

- Existing routes (`Home`, `Work`, `About`, `Experience`, `Skills`, `Services`, `Contact`, `Resume`, and `Playground` when enabled).
- **Download Draft CV (PDF)**, **Copy resume link**, and **Toggle motion preference**.
- **Copy professional email**, **Visit GitHub**, and **Visit LinkedIn** are rendered ONLY when verified public values exist in `src/config/site.ts` (hidden honestly while in draft state).

---

## 3. Existing Components Enhanced

- `src/hooks/useReducedMotion.ts` — Combines OS `prefers-reduced-motion` with user `MotionPreference`.
- `src/components/interactions/CursorProvider.tsx` — Respects `featureFlags.customCursorEnabled`.
- `src/components/providers/AppProviders.tsx` — Mounts `<CommandPalette />`, `<ToastViewport />`, and `<ConsoleSignature />`.
- `src/components/navigation/BrandSignature.tsx` — Wires optional 3-click signature flourish Easter egg.
- `src/components/navigation/NavigationPanel.tsx` & `src/components/footer/GlobalFooterClient.tsx` — Surfaces visible `Quick jump (⌘K)` and `Motion` controls cleanly without cluttering the minimal desktop header.
- `src/components/contact/ContactDetails.tsx`, `src/components/contact/ContactForm.tsx`, and `src/components/resume/ResumeControlsBar.tsx` — Unified clipboard helper + accessible toast confirmations on copy and confirmed inquiry delivery.
- `src/lib/three/scene-config.ts` & `src/lib/effects/effect-config.ts` — Connected to `featureFlags.webglEnabled`.

---

## 4. Accessibility, Silence & Disabling Optional Features

- **Audio Policy**: Silent by default (`soundEnabled: false`); zero audio contexts or autoplay sound effects exist.
- **Accessibility**: Every shortcut has a visible click trigger; modal focus is trapped and restored; toasts use `role="status"` / `role="alert"` with polite announcements and explicit dismiss buttons; zero essential content is hidden behind Easter eggs.
- **How to Disable Any Feature**: Edit booleans in `src/lib/interactions/feature-flags.ts`:
  - `commandPaletteEnabled: false` — removes `Cmd/Ctrl+K` listener, dialog, and visible trigger buttons.
  - `easterEggsEnabled: false` — disables both the 3-click brand flourish and the developer console signature.
  - `playgroundEnabled: false` — returns HTTP 404 on `/playground` and omits Playground from navigation & command palette.
  - `customCursorEnabled: false` — disables the floating custom cursor globally.
  - `webglEnabled: false` — disables all Three.js & GLSL shader layers across Phases 8.1, 8.2, and 8.4.

---

## 5. Attribution

All microinteractions, command palette logic, toast store, SVG flourish, and styles are original implementations built over MIT-licensed `next`, `react`, `lucide-react`, `gsap`, and `three`.
