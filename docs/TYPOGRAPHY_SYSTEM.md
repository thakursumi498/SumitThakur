# Typography System (Prompts 03 & 14)

This document consolidates the portfolio's editorial typography decisions, primary typeface configuration, fluid scale, and Homepage Section 03 (Personal Introduction) typographic calibration.

---

## 1. Primary Typeface

- **Selected Family**: **DM Sans** (variable weight `100..1000`, optical sizing `opsz: auto`), loaded via `next/font/google` in `src/app/layout.tsx` (`--font-dm-sans`) with `display: "swap"` and crisp system fallbacks (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`).
- **Weight Restraint**: Exclusively `400` (editorial display statements & body copy), `450` (hero marquee, navigation, buttons, section headings), and `500` (uppercase metadata & micro-headings). No heavy bold marketing weights (`700+`).
- **Multilingual Fallback**: Devanagari, Gurmukhi, and Japanese scripts (used in the Prompt 06 preloader) rely cleanly on OS native font stacks without loading heavy extra web font bundles.

---

## 2. Editorial Introduction Typography Calibration (Prompt 14)

Defined in `src/styles/introduction.css` to complement the hero name marquee without competing with it:

| Element                  | Mobile (`320px–767px`)              | Tablet (`768px–1023px`)           | Desktop (`>= 1024px`)                 | Weight | Line Height | Letter Spacing         | Color & Contrast on `#FFFFFF`                                |
| ------------------------ | ----------------------------------- | --------------------------------- | ------------------------------------- | ------ | ----------- | ---------------------- | ------------------------------------------------------------ |
| **Primary Statement**    | `clamp(1.6875rem, 6.1vw, 2.375rem)` | `clamp(2.125rem, 4.1vw, 2.75rem)` | `clamp(2.125rem, 3.05vw, 3.5rem)`     | `400`  | `1.27–1.30` | `-0.028` to `-0.032em` | `#1C1D20` (**16.9:1**, WCAG AAA)                             |
| **Supporting Paragraph** | `clamp(1rem, 1.15vw, 1.125rem)`     | `clamp(1rem, 1.15vw, 1.125rem)`   | `clamp(1.0625rem, 1.18vw, 1.1875rem)` | `400`  | `1.60–1.62` | `-0.005em`             | `#66686B` (**5.55:1**, WCAG AA)                              |
| **Circular CTA Label**   | `0.9375rem` (`1rem` `>= 430px`)     | `1rem`                            | `1.0625rem`                           | `450`  | `1.15`      | `-0.005em`             | `#FFFFFF` on `#1C1D20` (**16.9:1**) / `#455CE9` (**5.14:1**) |

### Wrapping & Descender Safeguards

- **Zero Hardcoded `<br>` Tags**: Natural flowing prose with `max-width: 24.5ch` (desktop) and `text-wrap: pretty` yields **4 balanced lines** across `1024px`–`2560px`, **4–5 lines** on tablet/large mobile, and **5–7 lines** on narrow mobile (`320px`–`390px`) with zero awkward single-word orphans.
- **Descender Cushion**: GSAP `SplitText` line masks receive `.intro-line-mask { padding-bottom: 0.08em; margin-bottom: -0.08em; }` so glyphs `g`, `j`, `p`, `q`, `y` remain 100% unclipped during and after animation.

---

## 3. About Page Editorial Typography Calibration (Prompt 21)

Defined in `src/styles/about.css` using the single existing **DM Sans** variable font (zero additional font downloads):

| Element                      | Mobile (`320px–767px`)               | Tablet (`768px–1023px`)              | Desktop (`>= 1024px`)                                                  | Weight | Line Height | Letter Spacing         | Contrast on `#FFFFFF`       |
| ---------------------------- | ------------------------------------ | ------------------------------------ | ---------------------------------------------------------------------- | ------ | ----------- | ---------------------- | --------------------------- |
| **About Hero `<h1>`**        | `clamp(2.5rem, 10vw, 4.5rem)`        | `clamp(3rem, 7.5vw, 6rem)`           | `clamp(3.5rem, 6.25vw, 8.5rem)`                                        | `450`  | `1.03–1.06` | `-0.038` to `-0.045em` | `#1C1D20` (**16.9:1**, AAA) |
| **Introduction Lead `<h2>`** | `clamp(1.4375rem, 2.35vw, 2.5rem)`   | `clamp(1.4375rem, 2.35vw, 2.5rem)`   | `clamp(1.4375rem, 2.35vw, 2.5rem)` (`2rem` cap in 35/65 portrait mode) | `400`  | `1.28–1.34` | `-0.026em`             | `#1C1D20` (**16.9:1**, AAA) |
| **Supporting Body Copy**     | `clamp(1rem, 1.1vw, 1.1875rem)`      | `clamp(1rem, 1.1vw, 1.1875rem)`      | `clamp(1rem, 1.1vw, 1.1875rem)` (`max-width: 54ch`)                    | `400`  | `1.65`      | `-0.005em`             | `#66686B` (**5.55:1**, AA)  |
| **Eyebrows & Detail Labels** | `0.75rem` (`12px`)                   | `0.75rem`                            | `0.75rem`                                                              | `500`  | `1.35–1.40` | `0.10–0.12em`          | `#66686B` (**5.55:1**, AA)  |
| **Personal Wordmark**        | `clamp(0.9375rem, 1.1vw, 1.0625rem)` | `clamp(0.9375rem, 1.1vw, 1.0625rem)` | `clamp(0.9375rem, 1.1vw, 1.0625rem)`                                   | `500`  | `1.20`      | `-0.02em`              | `#1C1D20` (**16.9:1**, AAA) |

- **CLS & Descender Protection**: Both `.about-hero-heading` and `.about-intro-lead` use `display: flow-root` with `.about-line-mask { padding-bottom: 0.08em; margin-bottom: -0.08em; }`, verified at **CLS `0.00`** in live Chrome profiling.
