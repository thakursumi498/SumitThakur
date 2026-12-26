# Project Content Template (Example Only — NOT Published)

> Reference template for authoring a new canonical project entry under `src/content/projects/<slug>.ts`.
> **IMPORTANT:** This example project is strictly documentation. It is **NOT** registered in `src/content/projects/index.ts` and is **never** exposed in the production portfolio.

---

## Complete Example Entry (`src/content/projects/example-project.ts`)

```ts
import { defineProject } from "@/lib/projects/defineProject";

/**
 * EXAMPLE TEMPLATE — Replace every field with verified project facts before registering
 * in `src/content/projects/index.ts`. Safely remove any optional property that is unavailable.
 */
export const exampleProject = defineProject({
  // ── 1. Required Identity ────────────────────────────────────────────────
  id: "example-platform",
  slug: "example-platform", // Lowercase kebab-case only (a-z, 0-9, hyphens)
  title: "Example Platform",
  summary: "Concise one-sentence verified description of what the platform does.",
  primaryCategory: "Enterprise SaaS",
  categories: ["full-stack", "digital-products"], // Must match src/config/work.ts IDs

  // ── 2. Optional Verified Editorial Copy & Metadata (omit any unverified field) ──
  subtitle: "Optional concise editorial subheadline.",
  description:
    "Optional verified paragraph expanding on product scope, intended users, and engineering focus.",
  tags: ["System Architecture", "Full-Stack Engineering"],
  role: "Full-Stack Software Engineer",
  services: ["Architecture", "Frontend Engineering", "API Design"],
  technologies: ["Next.js", "TypeScript", "Tailwind CSS"],
  client: "Verified Client Name (omit if independent or NDA)",
  year: "2026",
  duration: "10 Weeks",
  projectType: "Web Platform",
  industry: "Enterprise Software",

  // ── 3. Independent Publication, Ordering & Status Controls ──────────────
  featured: false, // true -> eligible for Homepage Selected Work (when published)
  published: false, // Keep false while drafting; flip to true only after verification
  displayOrder: 7, // Ascending canonical display order
  status: "completed", // completed | in-progress | maintained | archived | unknown
  caseStudyStatus: "complete", // draft | partial | complete

  // ── 4. Visual Theme (omit or pass partial overrides to inherit safe defaults) ──
  theme: {
    background: "#FFFFFF",
    foreground: "#1C1D20",
    accent: "#455CE9",
    coverBackground: "#202228",
    mediaBackground: "#F1F1F1",
    navigationTheme: "light", // "light" (dark header ink) | "dark" (white header ink)
    buttonTheme: "blue", // "blue" | "charcoal" | "white"
    textContrastMode: "dark-on-light", // "dark-on-light" | "light-on-dark"
  },

  // ── 5. Verified Media Assets (omit or set null until real assets exist) ─
  assets: {
    thumbnail: {
      src: "/images/projects/example-platform/thumbnail.webp",
      alt: "Example Platform workspace overview screenshot",
      width: 1200,
      height: 900,
    },
    hoverPreview: {
      src: "/images/projects/example-platform/preview.webp",
      alt: "Example Platform desktop interface preview",
      width: 1200,
      height: 900,
    },
    cover: {
      src: "/images/projects/example-platform/cover.webp",
      alt: "Example Platform full-width case study cover",
      width: 1920,
      height: 1080,
      caption: "Optional factual caption describing the interface shown.",
      priority: true,
    },
    desktopScreenshots: [],
    mobileScreenshots: [],
    gallery: [],
    videos: [],
    architectureDiagrams: [],
  },

  // ── 6. Validated External Links (only public http(s) URLs render publicly) ──
  links: {
    live: {
      label: "Live site",
      url: "https://example.com",
      type: "live",
      visibility: "public", // "public" | "private" | "internal"
    },
    github: {
      label: "GitHub",
      url: "https://github.com/example/example-platform",
      type: "github",
      visibility: "private", // Hidden publicly until changed to "public"
    },
  },

  // ── 7. Flexible Discriminated-Union Case Study Sections ─────────────────
  // Add, remove, reorder, or mark `hidden: true` freely. Empty sections are skipped.
  sections: [
    {
      id: "challenge",
      type: "challenge",
      heading: "Operational problem solved",
      statement: "Factual problem statement describing verified user or system constraints.",
      points: [
        "Concrete technical constraint or bottleneck #1.",
        "Concrete technical constraint or bottleneck #2.",
      ],
    },
    {
      id: "solution",
      type: "solution",
      heading: "Engineering approach",
      statement: "Concise explanation of the implemented software architecture and UX solution.",
      theme: "off-white",
    },
    {
      id: "features",
      type: "features",
      heading: "Core Capabilities",
      items: [
        {
          title: "Verified Capability One",
          description: "Brief factual description of what it does.",
        },
      ],
    },
    {
      id: "stack",
      type: "technology-stack",
      heading: "Technology Stack",
      groups: [
        { category: "Frontend", items: ["Next.js", "React", "TypeScript"] },
        { category: "Backend", items: ["Node.js", "REST APIs"] },
      ],
    },
    {
      id: "architecture",
      type: "architecture",
      heading: "System Architecture",
      summary: "High-level explanation of module boundaries and data flow.",
      components: [
        {
          name: "API Layer",
          responsibility: "Handles validated requests, authentication, and orchestration.",
        },
      ],
    },
  ],

  // ── 8. Optional Navigation & SEO Overrides ──────────────────────────────
  // nextProjectSlug: "staffsphere", // Optional override; defaults to circular displayOrder
  relatedSlugs: ["staffsphere"],
  seo: {
    schemaType: "WebApplication", // "CreativeWork" | "SoftwareApplication" | "WebApplication"
    // title: "Optional custom SEO title (defaults to title)",
    // description: "Optional custom SEO description (defaults to summary)",
    // lastModified: "2026-04-01", // Only supply an actual verified ISO date (YYYY-MM-DD)
  },
});
```

---

## Safely Removing Optional Fields

Every field outside **Section 1 (Required Identity)** and **Section 3 (Publication & Status)** is optional:

- Delete `year`, `client`, `duration`, `role`, `services`, `technologies`, or `industry` when unverified — `ProjectMetadata` automatically adjusts its column count without blank slots.
- Leave `links: {}` when no verified public URL exists — `ProjectExternalLinks` omits the circular CTA completely.
- Leave `assets.cover: null` when no verified screenshot exists — `ProjectCover` renders an honest monochromatic editorial matte frame (or omits cleanly if `omitWhenMissing` is enabled).
- Leave `sections: []` when detailed storytelling is not yet verified — `ProjectSectionRenderer` returns `null` without blank spacing.
