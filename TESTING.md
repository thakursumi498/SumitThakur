# Testing & Quality Assurance Reference

**Test Runners:** Node.js built-in test runner (`node:test`) via `scripts/run-project-tests.mjs` · Playwright (`@playwright/test`) · Deque `axe-core` (`scripts/run-axe-audit.mjs`)  
**Note on Vitest:** Vitest is not installed in `package.json`. Unit and integration suites compile through `tsconfig.test.json` and run directly with Node.js 24's built-in `node:test` runner with zero extra test-framework dependencies.

---

## 1. Available Commands

Run all commands under Node.js 24 (`nvm use`):

| Command                             | Purpose                                                                                                                                                                                                             |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run format:check`              | Verifies Prettier formatting across source, tests, E2E, and root docs.                                                                                                                                              |
| `npm run typecheck`                 | Runs `next typegen && tsc --noEmit` across app, tests, and E2E specs.                                                                                                                                               |
| `npm run lint`                      | Runs ESLint (`eslint-config-next/core-web-vitals`, TypeScript rules, Prettier compatibility).                                                                                                                       |
| `npm run content:check`             | Compiles Zod schemas and registries, checks duplicate IDs/slugs, cross-refs, disk assets, PDF presence, URL schemes, and secret/localhost leaks. Exits `0` on valid content even when owner launch blockers remain. |
| `npm run content:check -- --strict` | Same as above, plus exits non-zero when any production launch blocker remains (demo assets, draft PDF, missing public email/socials, non-HTTPS production origin).                                                  |
| `npm test`                          | Runs all 25 unit & integration suites (`tests/*.test.ts`, 209 tests).                                                                                                                                               |
| `npm run test:unit`                 | Runs the 19 pure domain, selector, motion, WebGL capability, and responsive unit test suites.                                                                                                                       |
| `npm run test:integration`          | Runs the 6 integration suites (`contact-backend`, `seo`, `performance`, `accessibility`, `content`, `security`).                                                                                                    |
| `npm run check`                     | Runs `format:check && typecheck && lint && content:check && test`.                                                                                                                                                  |
| `npm run build`                     | Runs `prebuild` (`check-content.mjs --vercel-production`, active only when `VERCEL_ENV === "production"`) and `next build`.                                                                                         |
| `npm run test:e2e`                  | Runs Playwright Chromium E2E suite (`e2e/*.spec.ts`, excluding `@visual`) against an isolated local `next start` server on `127.0.0.1:3002`.                                                                        |
| `npm run test:e2e:all-browsers`     | Runs the same E2E suite across Chromium, Firefox, and WebKit (requires `npx playwright install chromium firefox webkit`).                                                                                           |
| `npm run test:a11y`                 | Runs 29 Deque `axe-core` WCAG 2.0/2.1/2.2 A+AA scans plus DOM-order validation focus and SC 1.4.12 text-spacing stress checks.                                                                                      |
| `npm run test:visual`               | Captures deterministic desktop (`1440×900`) and mobile (`390×844`) screenshots into `e2e-artifacts/visual/` with frozen clock and reduced motion.                                                                   |

---

## 2. Unit & Integration Suites (`tests/`)

- **Unit Suites (19):** `projects`, `about`, `biography`, `experience`, `credentials`, `personal`, `technologies`, `ecosystem`, `services`, `process`, `faq-collaboration`, `contact`, `resume`, `footer`, `three`, `effects`, `motion`, `interactions`, `responsive`.
- **Integration Suites (6):** `contact-backend`, `seo`, `performance`, `accessibility`, `content`, `security`.

---

## 3. End-to-End Suites (`e2e/`)

| Spec File                             | Coverage                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `e2e/routes-and-navigation.spec.ts`   | Preloader lifecycle, no-hydration desktop navigation, reduced-motion bypass, route titles/canonicals/security headers/clean console, homepage hero & links, technical routes (`/api/health`, `/robots.txt`, `/sitemap.xml`, `/.well-known/security.txt`, 404, blocked `/design-system`), privacy opt-out, Escape/focus/history restoration, mobile drawer. |
| `e2e/work-projects-showcase.spec.ts`  | Selected work, archive list/grid views, category filters, URL query state, dynamic case studies, next-project transitions, scroll choreography, and cleanup across repeated navigation.                                                                                                                                                                    |
| `e2e/contact-flows.spec.ts`           | Smart inquiry switching (`project`, `job`, `collaboration`, `general`), field preservation, DOM-order invalid focus, safe query prefill, mocked `200`/`429`/`503`/network failures, and API security contract (`403`, `413`, honeypot, overrides, unconfigured `503`).                                                                                     |
| `e2e/resume-print-playground.spec.ts` | Portfolio vs Recruiter modes, direct `?view=recruiter`, clipboard fallback, PDF download check, print stylesheet + A4 PDF generation, playground single-WebGL mutual exclusion, and reduced-motion WebGL fallback.                                                                                                                                         |
| `e2e/responsive-and-visual.spec.ts`   | Horizontal overflow check across 14 viewports (`320px`–`2560px` + `844×390` landscape), keyboard-only Tab/skip-link checks, and `@visual` screenshot capture.                                                                                                                                                                                              |
| `e2e/professional-journeys.spec.ts`   | End-to-end client, recruiter, startup founder, mobile drawer, and keyboard-only command-palette journeys.                                                                                                                                                                                                                                                  |

---

## 4. Accessibility Automation (`scripts/run-axe-audit.mjs`)

Runs 29 scans against the production server using tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`:

- 12 full routes (`/` through `/privacy` plus `/does-not-exist-404`)
- 6 interactive states (nav drawer open, command palette results & empty state, contact validation errors, expanded services/FAQ accordions, filtered work grid, recruiter resume mode)
- 5 WCAG 2.2 SC 1.4.12 text-spacing stress checks (`/`, `/work`, `/services`, `/contact`, `/resume`)
- 2 reduced-motion scans (`/`, `/playground`)
- 3 forced-colors dark scans (`/work`, `/contact`, `/resume`)

Automated checks cannot prove full WCAG 2.2 AA compliance. Manual screen-reader testing (VoiceOver/NVDA) and physical-device touch checks remain part of final release QA.

---

## 5. CI Pipeline (`.github/workflows/portfolio-ci.yml`)

The `Portfolio CI` (`quality`) job runs on pull requests, pushes to `main`, and manual dispatch using Node.js from `.nvmrc` (`24.x`), pinned action SHAs, read-only permissions, and credential-free env flags. It runs: `npm ci` -> `typecheck` -> `lint` -> `content:check` -> `test` -> `npm audit --omit=dev --audit-level=high` -> `build` -> Chromium install -> `test:e2e` -> `test:a11y`. Failure diagnostics (`playwright-report/`, `test-results/`) are uploaded for 7 days.

---

## 6. Contact & Email Testing Boundary

All automated tests use mocks or credential-free local builds (`CONTACT_ALLOW_LOCAL_DELIVERY=false`, `RESEND_API_KEY=""`). Live email delivery is never executed by CI or routine local runs; see [CONTACT-BACKEND.md](./CONTACT-BACKEND.md) and [PRODUCTION-CHECKLIST.md](./PRODUCTION-CHECKLIST.md) for the single authorized post-deployment live inbox test.
