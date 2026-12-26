# Personal Signature & Wordmark System (Prompt 21)

This document details the personal signature architecture (`PersonalSignature.tsx`, `PersonalWordmark.tsx`, `useSignatureAnimation.ts`, `src/lib/animations/personalSignature.ts`).

---

## 1. Current Asset Status

- `public/branding/` does not exist yet — **zero approved handwritten signature assets exist on disk**.
- **Strict Integrity Rule**: Never fabricate fake handwriting or imitate a legal/financial signature. Public `/about` currently displays the clean typographic **`PersonalWordmark`** fallback (`— Sumit Thakur •` in `DM Sans`), clearly distinguishable from handwriting.

---

## 2. Supported Signature Modes

| Mode                                    | Asset Requirement                                                                   | Animation Engine                                                                                                                                       | Fallback / Accessibility                                                                                                                              |
| --------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`stroke-svg`**                        | Owner-approved standalone stroke-based SVG paths (`strokePaths[]` + `viewBox`)      | Authentic sequential GSAP `stroke-dasharray` / `stroke-dashoffset` draw (`1.4s`, `power2.inOut`, plays once at `top 90%`, preserves final drawn state) | Settles immediately at full visibility under `prefers-reduced-motion` and with JS disabled; `aria-hidden="true"` when name is already in nearby prose |
| **`filled-svg` / `raster`**             | Sanitized filled SVG or transparent PNG/WebP (`/branding/signature.svg` or `.webp`) | Clean horizontal `clip-path` mask reveal at full `opacity: 1` (`0.85s`, `power2.out`) — never falsely stroke-animates filled outlines                  | Same reduced-motion, JS-disabled, and `aria-hidden` discipline                                                                                        |
| **`wordmark` (Current Active Default)** | Zero extra assets or font downloads                                                 | Horizontal `clip-path` mask reveal at full `opacity: 1` (preserves `16.9:1` WCAG contrast before, during, and after reveal)                            | Renders minimal hairline + `Sumit Thakur` (`DM Sans` `500`) + `5px` `#455CE9` dot; `aria-hidden="true"` by default on `/about`                        |
| **`omit`**                              | Configured via `fallbackMode: "omit"`                                               | None                                                                                                                                                   | Renders `null` cleanly without layout gaps                                                                                                            |

---

## 3. Security & Asset Sanitization Requirements

Before approving any future SVG asset for `public/branding/signature.svg`:

1. Use only an explicitly owner-approved standalone branding mark (never extract from private or legal documents).
2. Strip `<script>`, inline event handlers (`onload`, `onclick`), `<foreignObject>`, and external `<image>` / `<use href="http...">` references.
3. Prefer single-stroke vector paths (`fill="none" stroke="currentColor"`) for authentic stroke drawing; if exported as outlined fills, configure `assetType: "filled-svg"` so the masked reveal runs honestly.
4. Keep file size lightweight (`<= 10 KB` optimized SVG).
