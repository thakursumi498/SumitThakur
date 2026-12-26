/**
 * Route-Specific Performance Budgets & Engineering Guardrails (Phase 9.2).
 *
 * Clearly distinguishes:
 * - Real-user field targets (Core Web Vitals 75th percentile thresholds from web.dev)
 * - Local laboratory profiling budgets (Chrome DevTools trace on local `next start`)
 * - Static asset and bundle boundary guardrails verified automatically by `tests/performance.test.ts`
 */

export interface RoutePerformanceBudget {
  readonly route: string;
  readonly label: string;
  /** Maximum decoded initial-load JavaScript across executed page chunks (KB) */
  readonly maxInitialJsDecodedKb: number;
  /** Maximum decoded CSS stylesheet bytes loaded on initial render (KB) */
  readonly maxInitialCssDecodedKb: number;
  /** Maximum decoded font bytes on initial render (KB) */
  readonly maxInitialFontKb: number;
  /** Maximum initial cold-load image transfer across viewport (KB) */
  readonly maxInitialImageKb: number;
  /** Maximum local unthrottled desktop LCP ceiling in lab traces (ms) */
  readonly maxLabDesktopLcpMs: number;
  /** Maximum local constrained mobile (4x CPU / Fast 4G) LCP ceiling in lab traces (ms) */
  readonly maxLabMobileLcpMs: number;
  /** Maximum Cumulative Layout Shift */
  readonly maxCls: number;
  /** WebGL contexts must NEVER initialize synchronously during initial cold load */
  readonly allowWebGLOnColdLoad: false;
}

export const FIELD_CORE_WEB_VITALS_TARGETS = {
  lcpGoodMs: 2500,
  clsGood: 0.1,
  inpGoodMs: 200,
  fcpGoodMs: 1800,
  ttfbGoodMs: 800,
} as const;

export const STATIC_ASSET_BUDGETS = {
  /** Every image stored under `public/images/` must stay compressed and under 160 KB */
  maxPublicImageBytes: 160 * 1024,
  allowedPublicImageExtensions: [".webp", ".avif", ".svg"] as readonly string[],
  /** Unused dependencies intentionally removed in Phase 9.2 and guarded against reintroduction */
  removedUnusedDependencies: ["motion", "@hookform/resolvers"] as readonly string[],
  /** Route-only CSS files that MUST stay out of `src/app/globals.css` */
  forbiddenGlobalCssImports: [
    "skills.css",
    "personal-identity.css",
    "resume.css",
    "process.css",
    "credentials.css",
    "services.css",
    "technology-ecosystem.css",
    "contact.css",
    "biography.css",
    "experience.css",
    "about.css",
    "faq-collaboration.css",
    "playground.css",
    "case-study.css",
    "case-study-storytelling.css",
    "device-mockups.css",
    "project-architecture.css",
    "project-gallery.css",
    "project-lightbox.css",
    "work.css",
    "project-filters.css",
    "project-grid.css",
    "hero.css",
    "introduction.css",
    "three-showcase.css",
  ] as readonly string[],
} as const;

export const ROUTE_PERFORMANCE_BUDGETS: readonly RoutePerformanceBudget[] = [
  {
    route: "/",
    label: "Home",
    maxInitialJsDecodedKb: 1050,
    maxInitialCssDecodedKb: 180,
    maxInitialFontKb: 80,
    maxInitialImageKb: 40,
    maxLabDesktopLcpMs: 350,
    maxLabMobileLcpMs: 1000,
    maxCls: 0.01,
    allowWebGLOnColdLoad: false,
  },
  {
    route: "/work",
    label: "Work Archive",
    maxInitialJsDecodedKb: 1120,
    maxInitialCssDecodedKb: 175,
    maxInitialFontKb: 80,
    maxInitialImageKb: 95,
    maxLabDesktopLcpMs: 350,
    maxLabMobileLcpMs: 1100,
    maxCls: 0.01,
    allowWebGLOnColdLoad: false,
  },
  {
    route: "/work/[slug]",
    label: "Project Case Study",
    maxInitialJsDecodedKb: 1060,
    maxInitialCssDecodedKb: 205,
    maxInitialFontKb: 80,
    maxInitialImageKb: 60,
    maxLabDesktopLcpMs: 350,
    maxLabMobileLcpMs: 1100,
    maxCls: 0.01,
    allowWebGLOnColdLoad: false,
  },
  {
    route: "/about",
    label: "About",
    maxInitialJsDecodedKb: 1120,
    maxInitialCssDecodedKb: 280,
    maxInitialFontKb: 80,
    maxInitialImageKb: 75,
    maxLabDesktopLcpMs: 350,
    maxLabMobileLcpMs: 1100,
    maxCls: 0.01,
    allowWebGLOnColdLoad: false,
  },
  {
    route: "/contact",
    label: "Contact",
    maxInitialJsDecodedKb: 1150,
    maxInitialCssDecodedKb: 155,
    // Includes 31.3 KB `latin-ext` subset automatically loaded only for the INR `₹` symbol
    maxInitialFontKb: 110,
    maxInitialImageKb: 30,
    maxLabDesktopLcpMs: 350,
    maxLabMobileLcpMs: 1000,
    maxCls: 0.01,
    allowWebGLOnColdLoad: false,
  },
  {
    route: "/resume",
    label: "Resume",
    maxInitialJsDecodedKb: 1050,
    maxInitialCssDecodedKb: 170,
    maxInitialFontKb: 80,
    maxInitialImageKb: 30,
    maxLabDesktopLcpMs: 350,
    maxLabMobileLcpMs: 1000,
    maxCls: 0.01,
    allowWebGLOnColdLoad: false,
  },
  {
    route: "/playground",
    label: "Creative Playground",
    maxInitialJsDecodedKb: 1060,
    maxInitialCssDecodedKb: 155,
    maxInitialFontKb: 80,
    maxInitialImageKb: 40,
    maxLabDesktopLcpMs: 350,
    maxLabMobileLcpMs: 1100,
    maxCls: 0.01,
    allowWebGLOnColdLoad: false,
  },
] as const;

export function getRoutePerformanceBudget(route: string): RoutePerformanceBudget | undefined {
  return ROUTE_PERFORMANCE_BUDGETS.find((entry) => entry.route === route);
}
