# Editorial Photography & Media Guidelines (`docs/EDITORIAL_PHOTOGRAPHY.md`)

> Prompt 22 of 50 — Photography Inventory, Art Direction, Reveal/Parallax Rules & Privacy Gate

---

## 1. Current Repository Asset Inventory

Audit of `public/images/` confirms:

- `public/images/about/`: **Does not exist yet** (`0` approved portrait or biography photographs on disk).
- `public/images/portraits/`: Contains `.gitkeep` only (`0` portraits).
- **Approved biography photographs currently live on public `/about`**: `0`.
- **Strict Rule**: No stock photography, fake workspace shots, AI-generated portraits, or unapproved personal photos are committed to `public/`. Development previews in `/design-system?section=biography` exclusively use clearly labeled non-photographic SVG geometry fixtures (`DEVELOPMENT SPECIMEN — NON-PHOTOGRAPHIC PLACEHOLDER`).

### Planned Target Asset Directory (When Owner Supplies Approved Photography)

```text
public/
  images/
    about/
      portrait.webp
      biography/
        secondary-portrait.webp
        workspace.webp
        editorial-01.webp
        editorial-02.webp
        editorial-03.webp
```

Not every file is mandatory—chapters publish cleanly in `text-led` layout whenever photography is omitted.

---

## 2. Editorial Art Direction

To stay cohesive with the Dennis Snellenberg–inspired monochrome/editorial aesthetic:

- **Lighting**: Natural window light or calm directional studio light; avoid neon RGB setups or saturated gaming aesthetics.
- **Colour Treatment**: Supported via `EditorialImageTreatment` (`natural`, `desaturated`, `monochrome`, `warm-neutral`). Prefer authentic desaturated/neutral tones matching `#FFFFFF`, `#F1F1F1`, `#999D9E`, and `#1C1D20`.
- **Subject Matter**: Genuine personal portraits, authentic real workspace snapshots (privacy-cleared), architectural environments, or candid engineering moments—never generic stock clichés.
- **No Heavy Borders or Glow**: Sharp or ultra-subtle editorial corners (`2px`), no glassmorphism, drop shadows, or coloured card frames.

---

## 3. Supported Aspect Ratios & Editorial Media Components

Implemented in [`src/components/about/editorial/`](../src/components/about/editorial/):

| Component                                                                                      | Purpose                                                                                                                                                                                      | Supported Aspect Ratios             |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| [`EditorialImage.tsx`](../src/components/about/editorial/EditorialImage.tsx)                   | Single editorial photograph with `next/image`, explicit `width`/`height` + CSS `aspect-ratio` lock (zero CLS), semantic `<figure>` / `<figcaption>`, reveal mask, and overscan-safe parallax | `4:5`, `3:4`, `4:3`, `3:2`, `16:10` |
| [`EditorialFullWidthImage.tsx`](../src/components/about/editorial/EditorialFullWidthImage.tsx) | Expansive full-bleed / full-stream visual break (`16:10` or `3:2`) with controlled desktop `sizes`                                                                                           | `16:10`, `3:2`, `4:3`               |
| [`EditorialImagePair.tsx`](../src/components/about/editorial/EditorialImagePair.tsx)           | Asymmetric 2-image spread (`60:40` or `65:35` desktop ratio) with subtle vertical stagger offset (`--bio-pair-offset`), stacking cleanly below `768px`                                       | Any pair combination                |
| [`EditorialImageCaption.tsx`](../src/components/about/editorial/EditorialImageCaption.tsx)     | Muted semantic `<figcaption>` supporting caption prose + optional `location`, `year`, and `credit` metadata separated by middots                                                             | —                                   |

### Optimization Rules

- Local files under `/images/about/...` render through `next/image` (`quality={84}`, explicit `width`, `height`, responsive `sizes`, `loading="lazy"` for below-the-fold biography photography).
- `publicAssetExists()` in `src/lib/biography/server.ts` validates every local path via `fs.statSync` before rendering, preventing `404` broken image frames.

---

## 4. Motion & Transform Ownership

[`EditorialImage.tsx`](../src/components/about/editorial/EditorialImage.tsx) enforces strict transform ownership separation:

```text
figure.bio-media-frame (Layout + Aspect Ratio)
  div.bio-media-mask (GSAP clip-path inset reveal via editorialMedia.ts)
    div.bio-media-parallax (GSAP scrubbed translateY + scale overscan — never conflicts with reveal)
      img (next/image object-cover)
```

- **Reveal**: Vertical `clip-path: inset(0% 0% 100% 0%) → inset(0% 0% 0% 0%)` + subtle inner scale `1.07 → 1.0`, `1.1s`, triggered once at `top 84%` (progressive enhancement only—default server-rendered CSS keeps images visible without JS).
- **Parallax Bounds**: Clamped to `44px` on desktop (`>= 1024px`), `22px` on tablet (`768px–1023px`), and **`0px` on mobile (`< 768px`)** and under `prefers-reduced-motion: reduce`. Overscan scale factor (`1.12` desktop / `1.06` tablet) guarantees zero background bleed at scroll extremes.

---

## 5. Pre-Publication Privacy & EXIF Checklist (Section 50)

Every photograph submitted by Sumit Thakur must pass this review and be marked `privacyReviewed: true` + `approvedForPublication: true` in `src/data/biography.ts` before deployment:

- [ ] No private home addresses, street numbers, license plates, or ID badges visible.
- [ ] No readable personal documents, bank/financial details, or mail.
- [ ] No sensitive screen contents: API keys, `.env` files, access tokens, customer data, or confidential employer code/dashboards.
- [ ] No unapproved identifiable bystanders or colleagues.
- [ ] All GPS / EXIF location & camera serial metadata stripped from public `.webp` / `.avif` derivatives (e.g., via `exiftool -all= -tagsfromfile @ -Orientation`).
- [ ] Any required redaction baked permanently into the image pixels—never hidden solely with CSS overlays.
- [ ] Unapproved original RAW/camera files kept strictly outside `public/`.
