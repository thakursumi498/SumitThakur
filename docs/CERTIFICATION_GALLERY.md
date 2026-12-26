# Certification Gallery (`docs/CERTIFICATION_GALLERY.md`)

> Prompt 24 of 50 — Editorial Gallery Grid, GSAP Flip Category Filtering, Card Fallbacks & Hover Interactions

---

## 1. Gallery Layout & Progressive Disclosure

Implemented in [`CertificationsSection.tsx`](../src/components/credentials/CertificationsSection.tsx) and [`CertificationGalleryClient.tsx`](../src/components/credentials/CertificationGalleryClient.tsx) (styled by [`src/styles/credentials.css`](../src/styles/credentials.css)):

- **Zero-Content Omission**: `CertificationsSection` returns `null` when `credentials.length === 0` so no empty gallery or placeholder cards appear publicly.
- **Responsive Columns**: `3` columns desktop (`>= 1024px`), `2` columns tablet (`768px–1023px`), `1` column mobile (`< 768px`) on a calm Off-White (`#F1F1F1`) band contrasting with the Pure White Education and Awards sections above and below.
- **Progressive Disclosure**: Displays up to `6` credentials initially (`credentialsConfig.credentials.initialVisibleCount`); larger collections expose an accessible `View all credentials (N)` button.

---

## 2. Conditional Category Filters & GSAP Flip

- **Visibility Threshold (Section 33)**: Category filter pills render **only** when `credentials.length >= 5` AND at least `2` distinct derived categories exist (`All` + active categories with live counts, e.g., `"All (7 credentials)"`).
- **Accessibility**: Native `<button type="button" aria-pressed={active}>` controls in `role="group" aria-label="Filter credentials by category"`.
- **Animated Filtering (Section 34)**: Captures `[data-cred-flip]` bounds via `Flip.getState()` before switching categories, cancels any in-flight Flip timeline on rapid clicks, animates retained cards smoothly (`0.55s`, `power3.inOut`) with `refreshScrollTrigger()` on settle, and switches instantaneously under `prefers-reduced-motion: reduce`.
- **Empty Filter State**: Displays `No credentials in this category yet.` + `Reset filters` action.

---

## 3. Certification Cards, Aspect Preservation & Accessibility

- **Document Aspect Preservation**: `.cert-preview-frame` uses `aspect-ratio: 4 / 3` with `object-fit: contain` on `.cert-preview-img` so both landscape (`1600×1200`) and portrait (`1200×1600`) credentials display in full with zero text cropping.
- **Missing-Image Text Fallback**: When no approved preview exists, renders `.cert-text-fallback` inside the card trigger (displaying credential type, title, and issuer visibly so the accessible button name matches visible text verbatim — zero WCAG 2.5.3 `label-content-name-mismatch` failures).
- **Non-Nested Semantics**: The card preview trigger (`<button aria-haspopup="dialog">`), `View credential` button, and optional external `Verify credential ↗` anchor (`target="_blank" rel="noopener noreferrer"`) are strict siblings—never nested interactive controls.
- **Subtle Hover & Cursor**: Fine-pointer desktop hover scales the preview `1.03`, nudges the title `0.35rem`, and activates existing `CursorTarget mode="project" label="View"` strictly over the viewer trigger button.
