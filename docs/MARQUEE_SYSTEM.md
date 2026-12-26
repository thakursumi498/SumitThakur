# Seamless Marquee System Architecture (Prompt 12)

This document specifies the production GSAP-driven horizontal marquee engine (`src/components/animations/Marquee.tsx`), its measurement/velocity/visibility hooks, centralized configuration tokens, accessibility guarantees, and practical usage patterns.

---

## 1. Architecture Overview

The portfolio maintains **one authoritative marquee engine** driven exclusively by GSAP's unified ticker (`addTrackedTickerCallback` — zero competing `requestAnimationFrame` loops, zero per-frame React state updates, and zero layout measurements inside animation frames):

| Module                          | Path                                    | Role                                                                                                                                                                                |
| ------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pure Math & Damping**         | `src/lib/animations/marquee.ts`         | `computeMarqueeCloneCount`, `wrapMarqueeOffset`, `preserveRelativeMarqueeOffset`, `computeDampedFactor`, `computeTargetVelocityMultiplier`.                                         |
| **Responsive Measurement**      | `src/hooks/useMarqueeMeasurement.ts`    | Measures actual rendered `viewportWidth` and single-unit `unitWidth` via `ResizeObserver`, `document.fonts.ready`, and `orientationchange`, preserving loop phase across resizes.   |
| **Scroll Direction & Velocity** | `src/hooks/useMarqueeVelocity.ts`       | Subscribes to the external scroll store (`subscribeScrollSnapshot`) and smoothly damps direction reversals and clamped velocity multipliers (`1.0×` → `2.5×`).                      |
| **Offscreen & Tab Guard**       | `src/hooks/useHeroVisibility.ts`        | Combines `IntersectionObserver` (`rootMargin: "120px 0px"`) and `document.visibilitychange` (`!document.hidden`) so invisible or backgrounded marquees perform zero per-frame work. |
| **Core Component**              | `src/components/animations/Marquee.tsx` | Renders 1 primary unit + `N` dynamically computed `aria-hidden="true"` + `inert` clones; translates `.marquee-track` strictly via `gsap.set(track, { x })`.                         |
| **Stylesheet**                  | `src/styles/marquee.css`                | Shared `.marquee-shell`, `.marquee-viewport`, `.marquee-track`, `.marquee-unit`, and monumental `.hero-marquee-text` fluid scale.                                                   |

---

## 2. Dynamic Repetition & Zero-Seam Loop Math

- **Dynamic Clone Count (`computeMarqueeCloneCount`)**:
  - Computes `Math.max(2, Math.min(10, Math.ceil(viewportWidth / unitWidth) + 1))`.
  - Guarantees the rendered track always covers `>= viewportWidth + unitWidth` past the wrap seam from `320px` through `2560px+` ultrawide monitors (verified live in Section 30: `compact` `563px` unit dynamically scales to `4` inert clones; `editorial` `890px` uses `3` clones).
- **Relative Phase Preservation (`preserveRelativeMarqueeOffset`)**:
  - Whenever `unitWidth` changes due to viewport resizing, browser zoom, orientation flips, or `DM Sans` webfont load completion (`document.fonts.ready`), the engine computes `normalizedPhase = wrap(offset, prevWidth) / prevWidth` and maps `nextOffset = normalizedPhase * nextWidth`.
  - Result: **zero visible jump or restart** across live resizes (`1440px → 768px → 1920px → 1440px`).

---

## 3. Base Speed, Direction Reversal & Velocity Damping

Configured centrally in `src/lib/animations/config.ts` (`MOTION_TOKENS.marquee`) and `src/config/homepage.ts` (`homepageHeroConfig.marquee`):

| Parameter                                 | Value     | Behavior                                                                                                                                                           |
| ----------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `baseSpeedPxPerSec` (Desktop)             | `48 px/s` | Calm, deliberate Dennis-inspired cinematic resting drift.                                                                                                          |
| `mobileSpeedPxPerSec` (Simplified/Mobile) | `34 px/s` | Comfortable readable mobile motion; velocity modulation disabled (`0`).                                                                                            |
| `maxSpeedMultiplier`                      | `2.5×`    | Clamped upper bound (`1.0×` idle → `~1.25–1.8×` normal scroll → `2.5×` fast scroll).                                                                               |
| `velocitySensitivity`                     | `1.5`     | Maps clamped `normalizedVelocity [0, 1]` smoothly into `[1.0, 2.5]`.                                                                                               |
| `directionLerpSec`                        | `0.42 s`  | Frame-rate-independent exponential smoothing (`1 - Math.exp(-dt / tau)`) for smooth downward (`-1`) / upward (`+1`) reversal and return to resting base direction. |
| `velocityLerpSec`                         | `0.36 s`  | Smooth acceleration & deceleration without creating per-scroll GSAP tweens or oscillation.                                                                         |

---

## 4. Accessibility, Pause Preservation & Reduced Motion

- **Single Heading Hierarchy**: `HomeHero` renders one authoritative `<h1 className="sr-only">Sumit Thakur — Software Engineer & Creative Developer</h1>`; `HeroNameMarquee` marks its visual marquee `aria-hidden="true"` and applies both `aria-hidden="true"` and native `inert` to all decorative clone units (`0` duplicate a11y nodes).
- **WCAG 2.1 SC 2.2.2 Pause/Resume (`HeroMotionControl`)**: Clicking or pressing `Enter`/`Space` on `button "Pause name marquee"` toggles `aria-pressed` and pauses the ticker callback **without resetting `offsetRef.current`**, freezing pixels at their exact coordinate and resuming cleanly from that exact point.
- **Live `prefers-reduced-motion` Transition**: Switching `prefers-reduced-motion: reduce` updates immediately without a page reload — stopping the ticker, clearing transforms, hiding `HeroMotionControl`, and displaying static centered `Sumit Thakur`.

---

## 5. Practical Configuration Example

```tsx
import { Marquee } from "@/components/animations/Marquee";
import { homepageHeroConfig } from "@/config/homepage";

export function CustomEditorialMarquee() {
  const { marquee } = homepageHeroConfig;

  return (
    <Marquee
      direction="left"
      speed={marquee.baseSpeedPxPerSec}
      scrollDirectionAware={marquee.scrollDirectionAware}
      returnToBaseDirection={marquee.returnToBaseDirection}
      maxSpeedMultiplier={marquee.maxSpeedMultiplier}
      velocitySensitivity={marquee.velocitySensitivity}
      directionLerpSec={marquee.directionLerpSec}
      velocityLerpSec={marquee.velocityLerpSec}
      pauseOnHover={false}
    >
      <div className="flex items-baseline">
        <span className="hero-marquee-text pr-12">{marquee.displayText}</span>
        <span className="hero-marquee-text pr-12 opacity-90">{marquee.separator}</span>
      </div>
    </Marquee>
  );
}
```
