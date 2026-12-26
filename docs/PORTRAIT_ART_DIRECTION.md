# Personal Portrait Art Direction & Asset Pipeline (Prompt 21)

This document defines the photography direction, technical specifications, reveal/parallax mechanics, and current asset blocker status for personal portraits on `/about`.

---

## 1. Current Portrait Asset Inventory

Inspected directories (`public/images/`, `public/images/portraits/`, `public/images/about/`):

- `public/images/portraits/` contains only `.gitkeep` (**0 approved photographs**).
- `public/images/about/` does not yet contain any files (**0 approved photographs**).
- **Status**: **Asset Blocker (Pending Owner Photography)**.
- **Public Production Fallback**: Because zero approved photographs exist, public `/about` renders an intentional, balanced **62% / 32% text-led editorial composition** (never a stock photo, AI-generated face, copied reference photo, or unfinished grey placeholder box).
- **Development Verification**: Section 39 on `/design-system` exercises the full **35% / 65% portrait composition**, `MediaReveal` clip + scale normalization, overscan-safe `ParallaxMedia`, subtle `PointerParallax`, and both missing-portrait fallbacks using a clearly labeled non-photographic geometric SVG specimen.

---

## 2. Photography Art Direction Guidelines

When capturing or selecting Sumit Thakur's approved portrait:

- **Subject & Expression**: Natural, calm, confident expression — authentic creative engineer presence rather than a stiff corporate ID headshot.
- **Wardrobe**: Minimal neutral or dark charcoal attire (`#1C1D20`, muted olive/slate, crisp off-white) that harmonizes with `#FFFFFF`, `#F1F1F1`, and `#455CE9`.
- **Setting & Lighting**: Soft directional natural or studio lighting with clean subject separation against an uncluttered neutral wall, studio sweep, or minimal architectural workspace.
- **Colour Treatment**: Natural colour, subtly desaturated (`treatment: "desaturated"`), or refined editorial monochrome (`treatment: "monochrome"`) supported cleanly via `PortraitAsset.treatment` without aggressive distorting filters.

---

## 3. Technical Specification & Integration Path

| Field                             | Specification                                                                                                                           |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Primary Drop-in Path              | `public/images/about/portrait.webp` (or `.avif` / high-quality `.jpg`)                                                                  |
| Optional Secondary / Mobile Paths | `public/images/about/portrait-secondary.webp`, `public/images/about/portrait-mobile.webp` (only if framing genuinely differs)           |
| Resolution                        | Minimum `1600 × 2000 px` (recommended `1800–2400 px` on the longer edge)                                                                |
| Aspect Ratio                      | `4:5` (preferred), `3:4`, or `5:6` configured via `PortraitAsset.aspectRatio`                                                           |
| Cropping & Focal Safety           | Configure `objectPosition` (e.g. `"50% 20%"`) so eyes, top of head, and key composition elements are never cropped across breakpoints   |
| Next.js Optimization              | `<Image fill sizes="(max-width: 767px) 100vw, (max-width: 1023px) 92vw, 56vw" />`; `priority` set true ONLY when `isLcpCandidate: true` |
| Overscan-Safe Parallax            | Desktop ≤ `48px`, Tablet ≤ `24px`, Mobile `0px`, clamped automatically via `computeParallaxBounds()` so blank edges never appear        |
| Optional Pointer Depth            | Max `5px` (`intensity="subtle"`) on fine-pointer desktops only; disabled on touch & reduced motion; never uses project `"View"` cursor  |
| Approval Gate                     | Must set `approvedForPublication: true` in `src/config/profile.ts` after owner confirmation                                             |
