# Project Hero Design (Prompt 18)

Reference: five inspected Dennis Snellenberg case studies (`/work/twice`, `/fabric`, `/future-goals`, `/graphichunters`, `/the-damai`) — white header + 3-column hairline metadata + circular blue external action straddling the cover.

## Composition

`global nav → eyebrow (All work / category) → oversized <h1> → optional subtitle → hairline metadata columns → circular external action → cover`.

## Typography (`src/styles/case-study.css`)

| Viewport       | `font-size`                    | line-height | letter-spacing |
| -------------- | ------------------------------ | ----------- | -------------- |
| mobile         | `clamp(2.75rem, 11vw, 5.5rem)` | 1.04        | -0.04em        |
| tablet ≥48rem  | `clamp(3.75rem, 8.5vw, 7rem)`  | 1.02        | -0.045em       |
| desktop ≥64rem | `clamp(4.5rem, 9.5vw, 12rem)`  | 0.98        | -0.05em        |

Weight 450, existing DM Sans, no gradients/glow. Long names wrap naturally (`overflow-wrap`, `max-width: 14–15ch`); `display: flow-root` prevents SplitText mask margin-collapse CLS.

## Spacing

Top padding 104–148px mobile / 160–240px desktop; title→metadata 36–56px mobile / 60–100px desktop; metadata→cover 40–64px mobile / 72–120px desktop.

## Entrance (`createCaseStudyEntranceTimeline`, config `projectMediaConfig.projectHero`)

eyebrow (0.5s) → masked SplitText lines (1.05s, 0.08 stagger, `power4.out`) → subtitle (0.6s) → metadata columns (0.7s, 0.08 stagger) → circular action (0.6s scale 0.9→1). Gated on preloader + route-transition readiness + fonts; simplified profile ×0.65; instant under reduced motion; fails open. The cover is **not** in this timeline.

## Circular external action

`ProjectExternalLinks` + `CircularMagneticButton external` (native `<a target="_blank" rel="noopener noreferrer">`). Desktop: straddles the cover's top edge (right side); secondary links sit on the left above the cover (never under the orb). Mobile: in normal flow. Rendered only for validated public `http(s)` URLs — no URL, no button, no placeholder.
