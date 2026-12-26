# Experience Disclosure System (`docs/EXPERIENCE_DISCLOSURE_SYSTEM.md`)

> Prompt 23 of 50 — Accessible Native `<details>` Disclosures, Smooth Progressive Expansion & Timeline Recalculation

---

## 1. Progressive Disclosure Strategy

To keep the `/experience` timeline immediately scannable for recruiters without hiding essential credentials:

- **Always Visible at Rest**: Employment period, `• Current role` indicator (if ongoing), duration, employment type, company identity, role title, location/work arrangement, concise role summary, and primary responsibilities.
- **Expandable Secondary Details (`RoleDetails`)**: Technical contributions (`01`, `02`, … with optional `technicalContext` / `verifiedOutcome`), verified achievements (qualitative & optional quantitative measurements), technology chips, and associated published projects (`Selected contributions`).
- **Automatic Inline Threshold**: If a role has only `1` detail section (e.g., technologies only), `RoleDetails` renders it directly inline without forcing an unnecessary toggle. When `>= 2` detail groups exist, `RoleDetails` wraps them inside a native `<details class="experience-disclosure">`.

---

## 2. Native Semantics & No-JavaScript Accessibility

- Built on native HTML `<details>` and `<summary>` rather than custom clickable `<div>` elements:
  - Full keyboard support (`Tab`, `Enter`, `Space`) and visible Electric Blue focus outline (`:focus-visible`).
  - Native accessible state (`expandable` / `expanded`) and unique DOM IDs (`disclosure-experience-<slug>` and `details-experience-<slug>`).
  - Descriptive screen-reader context inside `<summary>`:
    `View role details for <Role Title> at <Company Name>` / `Show less for <Role Title> at <Company Name>`.
  - Collapsed content is natively inert (zero focusable elements trapped inside closed panels).
  - Works 100% natively without JavaScript.
- **Multi-Expand Policy (Section 47)**: Multiple roles may remain expanded simultaneously so visitors can compare roles side by side without unexpected auto-collapsing.

---

## 3. Smooth Animation, Fragment Deep-Linking & Hydration Safety

- **Progressive CSS Animation**: When JavaScript enhancement is active (`data-enhanced`) and motion is allowed (`prefers-reduced-motion: no-preference`, not `data-static`), browsers supporting `interpolate-size: allow-keywords` and `details::details-content` animate `block-size` (`0 → auto`, `450ms`, `var(--ease-in-out)`) and `opacity` (`0 → 1`, `300ms`) smoothly without fixed heights or clipping.
- **Reduced Motion**: Under `prefers-reduced-motion: reduce` or `reduced={true}`, transitions disable automatically and panels open/close instantaneously.
- **Direct Fragment Deep-Linking & Hydration Parity**:
  - Navigating directly to `#details-experience-<slug>` opens the enclosing `<details>` cleanly both natively in Chrome and via `scrollToAnchor()` / `TimelineMotion.openFragment()`, focusing the target panel without invoking the route transition curtain.
  - `<details>` carries `suppressHydrationWarning` so Chrome's pre-hydration native fragment auto-open (`open=""`) never causes a React hydration mismatch error (verified live in Chrome with `0` console errors/warnings).
- **Timeline Track Synchronization**: `TimelineMotion` listens to `toggle`, `transitionend` (`propertyName === "block-size"`), `ResizeObserver`, and a `520ms` settle timer to call `refreshScrollTrigger()` so the vertical Electric Blue progress bar height and active milestone positions remain 100% accurate after rapid open/close toggles.
- **History Persistence**: `TimelineMotion` stores strictly public open panel IDs in `history.state.experienceOpen` for the current history entry so Browser Back/Forward restores expanded geometry before scroll restoration runs.
