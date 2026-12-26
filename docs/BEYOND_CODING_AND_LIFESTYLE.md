# Beyond Coding, Personal Interests & Lifestyle Photography

Consolidates the Prompt 25 specifications for `BeyondCodingSection`, `PersonalInterestsMarquee`, `LifestyleGallery`, authentic photography inventory, and photography privacy controls.

---

## 1. Beyond Coding & Personal Interests (`#beyond-coding`)

- **Editorial Layout**: Pure White (`#FFFFFF`) canvas separated by a subtle top hairline, asymmetric headline + intro header, followed by numbered (`01..N`) semantic `<ol>` interest rows (`PersonalInterestRow`).
- **Strict Non-Fake-Interaction Rule**: Interest rows without real external URLs or related projects render pure non-interactive editorial markup (zero arrows, zero fake hover cursors, zero implied detail routes). Validated external links require strict `https://` URLs with explicit `rel="noopener noreferrer"` and `(opens in a new tab)` screen-reader context.
- **Optional Floating Preview Reuse**: When approved photos are linked to interests (`imageId`) and `floatingPreviewEnabled` is active on fine-pointer desktops, `BeyondCodingSection` reuses `src/components/interactions/FloatingPreview.tsx` (zero duplicate global provider or RAF loop). Automatically dismisses on pointer exit, route change, navigation drawer open, and window blur. Mobile, touch, and reduced-motion views display static inline `4:3` thumbnails so no content is hover-only.
- **Optional Interests Marquee**: `PersonalInterestsMarquee` reuses `src/components/animations/Marquee.tsx` (`speed: 35px/s`, offscreen + hidden-tab auto-pause, WCAG Pause/Resume button, reduced-motion static wrapped list). Disabled by default (`marqueeEnabled: false`) unless enabled when page motion balance supports it.

---

## 2. Lifestyle Photography Gallery (`#lifestyle`)

- **Adaptive Composition**:
  - `0` approved photos → returns `null` (zero empty gallery slots).
  - `1` approved photo → **Single-Photo Editorial Spread** (`10` of `12` desktop columns) paired with caption/credit; never duplicated.
  - `2+` approved photos → **12-Column Asymmetric Editorial Grid** (7-col landscape primary, 5-col offset portrait secondary with `clamp(2.5rem, 6vw, 6.5rem)` top offset, 7-col centered tertiary) preserving natural `width / height` aspect ratios via explicit `aspectRatio`.
- **Shared Motion & Lightbox Reuse (Zero Duplication)**:
  - Masked reveal via existing `MediaReveal` (`src/components/projects/media/MediaReveal.tsx`).
  - Overscan-safe scroll parallax via existing `ParallaxMedia` (`src/components/projects/media/ParallaxMedia.tsx`) on an isolated wrapper; captions remain outside parallax so text never drifts.
  - Fullscreen viewing reuses `ProjectLightboxProvider` (`src/components/projects/media/ProjectLightbox.tsx`) upgraded cleanly with optional `credit` metadata, backdrop click dismissal, StrictMode `<dialog>` safety, `ArrowLeft`/`ArrowRight`/`Home`/`End`/`Escape`, focus trapping, `project-lightbox` scroll lock, and trigger focus restoration.
  - Missing/broken assets render a structured `Image unavailable` fallback frame (`data-photo-error="true"`) with accessible `alt` context.

---

## 3. Authentic Photography Inventory & Privacy Review

- **Current Inventory (`public/images/about/`)**: **`0` approved public photographs** exist in the repository (`public/` contains `.gitkeep` placeholders only).
- **Authenticity Policy**: Never publish AI-generated lifestyle images, stock photographs, or unapproved photos as authentic personal moments.
- **Pre-Publication Privacy Checklist**: Before placing any approved photograph under `public/images/about/lifestyle/` or `public/images/about/interests/`, strip EXIF GPS/camera metadata, audit backgrounds for private addresses, identity documents, vehicle plates, confidential screens/code/API keys, and obtain consent for any recognizable third-party faces. Keep unedited originals strictly outside `public/`.
