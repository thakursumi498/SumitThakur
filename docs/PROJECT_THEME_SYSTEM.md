# Project Theme System (Prompt 17)

> Enables bespoke per-project visual identity inside `/work/[slug]` while maintaining global typography, layout rhythm, WCAG contrast compliance, and seamless global navigation integration.

---

## 1. `ProjectTheme` Token Contract (`src/types/case-study.ts`)

| Property           | CSS Variable / Attribute         | Purpose                                                                              | Default Light Fallback | Dark Preset       |
| ------------------ | -------------------------------- | ------------------------------------------------------------------------------------ | ---------------------- | ----------------- |
| `background`       | `--cs-bg`                        | Primary page canvas                                                                  | `#FFFFFF`              | `#1C1D20`         |
| `foreground`       | `--cs-fg`                        | Primary ink color                                                                    | `#1C1D20`              | `#FFFFFF`         |
| `accent`           | `--cs-accent`                    | Strategic interactive highlight                                                      | `#455CE9`              | `#455CE9`         |
| `coverBackground`  | `--cs-cover-bg`                  | Cover matte & floating preview backdrop                                              | `#1C1D20`              | `#141517`         |
| `mediaBackground`  | `--cs-media-bg`                  | Secondary media showcase backdrop                                                    | `#F1F1F1`              | `#25262A`         |
| `navigationTheme`  | `setAppearanceOverride(...)`     | Controls global header ink (`"light"` = dark ink, `"dark"` = white ink)              | `"light"`              | `"dark"`          |
| `buttonTheme`      | `CircularMagneticButton` variant | Primary circular external link appearance (`"blue" \| "charcoal" \| "white"`)        | `"blue"`               | `"blue"`          |
| `textContrastMode` | `data-project-contrast`          | Drives derived `--cs-muted`, `--cs-border`, `--cs-border-subtle`, `--cs-surface-alt` | `"dark-on-light"`      | `"light-on-dark"` |

---

## 2. Neutral Restraint Rule

- Following Dennis Snellenberg's multi-case-study pattern (verified live across `/work/twice`, `/fabric`, `/future-goals`, `/graphichunters`, `/the-damai`, `/aanstekelijk`), all 6 currently published projects default to the crisp **Pure White `#FFFFFF` hero + Charcoal `#1C1D20` navigation ink** paired with their existing subtle curated dark matte `coverBackground` tones (`#22242A`, `#1D222A`, `#272624`, `#1C2026`, `#262328`, `#1F2024`).
- Arbitrary brand colors are **never** invented when authentic visual branding assets are absent.
- Dark-surface case studies (`background: "#1C1D20"`, `navigationTheme: "dark"`, `textContrastMode: "light-on-dark"`) are fully supported and verified live via Fixture 2 in Dev Section 35 (`/design-system#case-study-playground`).

---

## 3. Contextual Global Navigation Synchronization

- `resolveRouteNavigationAppearance("/work/[slug]")` defaults immediately to `"light"` on SSR/frame-0 (zero dark-on-dark flash on light case studies and `/work/[slug]/not-found`).
- `ProjectCaseStudyController` invokes `setAppearanceOverride(navigationTheme)` on mount/project switch and resets to `null` on unmount, guaranteeing dark-themed case studies smoothly render white header ink while `Work` stays active (`resolveActiveRouteId` maps `/work/*` → `"work"`).

---

## 4. Per-Section Surface Alternation

Individual `CaseStudySection` entries support `theme?: "inherit" | "light" | "off-white" | "dark"`, allowing alternating Pure White (`#FFFFFF`), Off-White (`#F1F1F1`), and Charcoal (`#1C1D20`) editorial chapters inside a single case study while preserving exact WCAG AA/AAA text and hairline contrast tokens.
