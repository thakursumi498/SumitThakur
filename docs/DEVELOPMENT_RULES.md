# Permanent Development Rules

These rules apply across **all prompts (01 through 50)** without exception.

---

## 1. Visual & Design Guardrails

### Never Build

- Generic SaaS-style hero sections
- Excessive or decorative gradient backgrounds
- Random glowing cards or neon borders
- Unnecessary glassmorphism / blurred floating widgets
- Generic AI-generated illustrations or stock developer clipart
- Excessively rounded containers / pill-heavy layouts (circular/pill radii are reserved strictly for intentional magnetic buttons and subtle interactive elements)
- Repetitive card-grid layouts where editorial rows or bespoke compositions fit better
- Skill percentage progress bars or numeric self-ratings
- Unnecessary status pills or cluttered badge walls
- Overcrowded sections lacking visual breathing room
- Random animations without narrative or interactive purpose
- A light/dark theme toggle (use alternating `[data-surface]` editorial sections instead)

### Always Prioritize

- Editorial layouts with strong typographic contrast and clear visual hierarchy
- Cinematic pacing and cohesive storytelling across pages
- Oversized fluid typography (`clamp()`) paired with generous negative space
- Genuine, high-quality photography and real project captures
- Smooth, intentional transitions and tactile micro-interactions (magnetic pull, crisp hover previews, clean parallax)
- Minimalist interfaces with high signal-to-noise ratio
- Mobile-first usability and clean responsive adaptation across breakpoints

---

## 2. Content Integrity & Personal Brand Rules

1. **Single Source of Truth**: Read personal identity, location, education, contact config, and social links exclusively from `src/config/site.ts`. Never duplicate or hardcode personal info across components.
2. **Zero Fabrication**: Never invent employment dates, company names, achievements, revenue/user metrics, client testimonials, or social profile URLs.
3. **Explicit Draft Tracking**: Any placeholder copy or unverified metadata must remain explicitly tagged as `draft` until Sumit Thakur provides verified information.
4. **Authentic Project Media**: Never present AI-generated or placeholder images as real screenshots of StaffSphere, Relay, Property25, AI Voice Calling Agent, Portmic, or Oops We Did It.

---

## 3. Engineering & Animation Discipline

1. **GSAP First**: Use GSAP (`gsap`, `ScrollTrigger`, `SplitText`, `@gsap/react`) as the primary animation engine. Use `motion/react` only where declarative presence or layout animations provide a clear structural benefit.
2. **Lifecycle & Memory Hygiene**:
   - Always register GSAP plugins via `ensureGsapRegistered()` (`src/lib/animations/gsap.ts`).
   - Always scope component animations with `useGSAP()` or `gsap.context()` so React Strict Mode and route transitions never leak ScrollTriggers or timelines.
   - Never create competing scroll engines or separate RAF loops alongside `SmoothScrollProvider`.
3. **Server Components by Default**: Keep route pages and layout containers as React Server Components. Isolate `"use client"` strictly to interactive islands and providers.
4. **Hydration Safety**: Never rely on non-deterministic client values (`window`, `Date.now()`, `Math.random()`) during initial render. Use `useSyncExternalStore` or client-only effects where browser APIs are required.
5. **No Unnecessary Dependencies or Backend**: Do not add databases, ORMs, Express, or redundant libraries. Use Next.js App Router Route Handlers (`src/app/api/*`) for server functionality.

---

## 4. Accessibility & Performance Standards

- Semantic HTML landmarks (`header`, `nav`, `main`, `section`, `article`, `footer`) and logical heading hierarchy (`h1` -> `h2` -> `h3`).
- Full keyboard accessibility and visible `:focus-visible` outlines (`--color-electric-blue`).
- Strict compliance with `prefers-reduced-motion: reduce` across CSS, Lenis, GSAP, and Motion.
- Optimized assets via `next/image` and `next/font/google`, zero layout shifts from animations or font swaps.

---

## 5. Quality Verification Gate

Every prompt must pass before completion:

1. `npm run lint` — zero ESLint errors
2. `npm run typecheck` — zero TypeScript errors
3. `npm run build` — clean Next.js production build
4. Local runtime verification — routes resolve cleanly with zero hydration or runtime errors
5. Update `docs/DEVELOPMENT_PROGRESS.md` only after verification passes.
