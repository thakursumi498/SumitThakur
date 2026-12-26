# Experience Timeline System (`docs/EXPERIENCE_TIMELINE_SYSTEM.md`)

> Prompt 23 of 50 — Vertical Track, GPU Scroll Progress, Milestone States & Sticky Career Navigation

---

## 1. Visual Architecture & Consistent Reading Direction

The vertical timeline uses a clean, single-direction editorial layout (never alternating left/right zigzag cards) so recruiters scan chronology effortlessly:

- **Desktop (`>= 1200px`, `>= 3` published roles)**:
  - Left `18%`: Sticky `CAREER INDEX` (`<nav aria-label="Career navigation">`) showing employment years, company name, and role title with an Electric Blue (`#455CE9`) active left rule (`aria-current="location"`).
  - Middle `23%`: Sticky `.experience-metadata` (`position: sticky; top: 3rem` when viewport height `>= 35rem`) holding tabular `<time>` dates, optional `• CURRENT ROLE` indicator, duration, and employment type.
  - Center rail (`--rail: 26%`): `2px` neutral vertical track (`#D8D8D8`), GPU `scaleY` Electric Blue progress beam (`.experience-progress`), and `14px` circular milestone nodes (`.experience-marker`).
  - Right column: Company identity, oversized `TextReveal` `<h3>` role title, work arrangement/location, summary, responsibilities, and optional expandable details.
- **Tablet & Narrow Desktop (`768px–1199px`)**: Sticky Career Index hides so metadata (`23%`) + timeline track + narrative column retain comfortable `65ch` readability.
- **Mobile (`320px–767px`)**: Left `2px` vertical track (`--rail: 0.75rem`) with each milestone node anchored cleanly beside its entry's date eyebrow—avoiding the detached sticky-dot overlap observed on Aceternity UI's mobile timeline.

---

## 2. Single-ScrollTrigger Progress Beam & Milestone States

Implemented in [`src/components/experience/TimelineMotion.tsx`](../src/components/experience/TimelineMotion.tsx):

- **Zero Per-Frame React State Updates**: One GSAP `ScrollTrigger` spans from the center of the first `.experience-marker` (`start: "center 40%"`) to the center of the last `.experience-marker` (`end: "clamp(center 40%)"`), scrubbing `gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none" })` with `transform-origin: center top` (`scrub: MOTION_TOKENS.scrollTrigger.scrubSmooth`).
- **Dynamic Track Geometry**: `onRefresh` measures exact rendered marker center Y offsets (`lastCenterY - firstCenterY`) and writes `.experience-progress` height directly—never hardcoding track height and automatically stopping at the final milestone.
- **Milestone States** (indicates reading position, NOT whether a role is current):
  - `upcoming`: `14px` White circle with `2px` Muted Dark border (`#66686B`).
  - `active`: `14px` Electric Blue fill + `28px` outer Electric Blue halo ring (`::after`).
  - `passed`: `14px` Electric Blue fill without outer ring.
- **Active Role Detection**: Compares live `trigger.scroll() + window.innerHeight * 0.4` against measured marker Y coordinates; mutates `marker.dataset.state` and `aria-current="location"` strictly when the active index changes, working identically while scrolling downward, upward, or jumping via hash.

---

## 3. Dynamic Recalculation & Sticky Career Navigation

- **Dynamic Height Changes**: `TimelineMotion` attaches a `ResizeObserver` on every `.experience-entry`, `toggle` + `transitionend` (`block-size`) listeners (+ `520ms` settle guard), `load` capture, `window.resize`, and `document.fonts.ready` to batch `refreshScrollTrigger()` cleanly whenever disclosures expand/collapse or fonts load.
- **Smooth Anchor Jumps**: Clicking any link in `.experience-navigation a[href^='#']` invokes the single global `scrollToAnchor(hash, { updateHash: true, immediate: simple, focusTarget: isKeyboard })` through Lenis without triggering the curved SVG route curtain, preserving modifier clicks and Browser Back/Forward history.
- **Reduced Motion & No-JS**: Under `prefers-reduced-motion: reduce` (including live OS toggles without reload) or `reduced={true}`, `TimelineMotion` sets `data-static="true"`, disables scrubbing/transitions, and displays every entry immediately at 100% opacity. Without JS, CSS `::before` segments connect milestones cleanly across every entry.
