# Production launch checklist

**Release status** Phase 10.4 prepares a controlled release. Public launch requires the owner decisions and live verification below. The [deployment runbook](./DEPLOYMENT.md) gives the operator steps and official platform references.

## Owner decisions and blockers

- [ ] Identify the existing private GitHub repository and Vercel team/project or authorize their initial setup. Approve who can review previews and promote a release.
- [ ] Choose the final domain and canonical hostname, confirm control of its DNS, and authorize the exact record changes after reviewing the existing zone.
- [ ] Approve the professional details, biography, project descriptions, project attribution and rights to publish client or employer material.
- [ ] Resolve the strict content checks. The validator currently reports six items, counting photography and project media separately. Review the 5 demo portraits/studio images and 30 project visuals, approve the final CV, verify the public contact address and primary social links, and set the approved HTTPS origin. [Content readiness](./CONTENT-READINESS.md)
- [ ] Approve a hosting plan for the site's hiring and potential client-facing use. Choose spend, usage and alert recipients for hosting, domain, email, Redis, and any optional monitoring.
- [ ] Approve the Resend sending domain, sender, administrator inbox, restricted key, and test sender. Approve the separate Upstash Production store and secret configuration.
- [ ] Review `/privacy`, decide web and resume indexing preferences, and choose whether to enable telemetry, acknowledgements or future bot verification.
- [ ] Record explicit authorization to assign production domains, make the site public, and verify the live contact form.

## Repository and platform status

| Area                        | Status                                                                                                                                                                                                                                                                                                           |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Git                         | Local root verified. `main` is an initial branch with zero commits. The local object store contains blobs and trees only. Existing source and Phase 10.4 changes are present in the working tree. GitHub remote setup awaits the approved repository.                                                            |
| File hygiene                | `.env.example`, source, documentation, public assets, test configuration and `package-lock.json` remain eligible for Git. Secrets, build output, local editor caches, Vercel link metadata and test artifacts are ignored. The local filename and known-token-pattern checks produced no candidate secret files. |
| GitHub                      | `Portfolio CI` is present in source. Receiving repository, Actions run, required status and protection rules await the approved repository.                                                                                                                                                                      |
| Vercel                      | Next.js preset and Node.js 24 are specified in the runbook. Git pushes to `main` cannot auto-deploy through the checked-in Vercel configuration. Branch previews and manual promotion require an authorized project.                                                                                             |
| Preview and production URLs | Await a protected deployment and an authorized production promotion.                                                                                                                                                                                                                                             |
| Domain, DNS and HTTPS       | Await approved hostname, project-specific DNS values and live certificate verification.                                                                                                                                                                                                                          |
| Live email and Redis        | Await credentials, DNS verification, Redis availability check and a confirmed inbox test. Local API and mocked provider checks cover behavior without sending actual email.                                                                                                                                      |
| Analytics and monitoring    | Web Analytics and Speed Insights default off. Health and sanitized contact logs are available. Live dashboards, alerts, usage thresholds and any external error service await the authorized project and policy.                                                                                                 |
| Earlier reports             | `QA-REPORT.md` and `FINAL-VISUAL-AUDIT.md` were absent. The workspace contains earlier phase, accessibility, responsiveness and performance reports. Phase 10.4 results below come from fresh checks.                                                                                                            |

## Local verification

Checks ran on macOS with Node.js 24.22.1 and npm 11.19.1 using a clean dependency installation and an isolated production server on loopback.

| Check                              | Result                                                                                                                                                                                                                                                                                               |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Locked install                     | `npm ci` installed 439 packages from the lockfile.                                                                                                                                                                                                                                                   |
| TypeScript and lint                | `next typegen` plus `tsc --noEmit` passed. ESLint passed.                                                                                                                                                                                                                                            |
| Unit and integration               | 161 unit and 48 integration tests passed. Contact email acceptance, failure, retry, origin controls and Redis outage behavior used local fixtures or mocks.                                                                                                                                          |
| Content and assets                 | 0 critical validation errors. All 35 registered demo assets and the draft PDF matched exact paths on disk. Strict validation reported six unresolved launch items.                                                                                                                                   |
| Vercel Production preflight        | The simulated Production build stopped before compilation with the content blockers and missing Resend environment settings.                                                                                                                                                                         |
| Production build                   | Next.js 16.5.1 compiled and generated 35 static pages. It compiled `/contact`, `/api/contact`, `/api/health`, and all six case-study paths and their OG images.                                                                                                                                      |
| Browser smoke                      | All 99 Chromium, Firefox and WebKit checks passed without retries. The updated CV and technical route tests also passed in all three engines. The suite covered 320–1920 px and mobile landscape, route navigation, resume mode and print, contact, responsive media, and WebGL fallbacks.           |
| SEO, headers and endpoint behavior | A synthetic Preview build kept noindex and an empty sitemap with opt-in flags supplied. A separate indexable local build generated canonical and OG metadata for its configured HTTPS origin and honored the resume PDF and page noindex policy. Local contact and health responses used `no-store`. |
| Asset delivery and caching         | Local DM Sans and hashed JavaScript served immutable responses. The favicon, OG image and resume PDF resolved. The optimized portrait served WebP with a four-hour cache policy.                                                                                                                     |
| Security and dependencies          | Local endpoint and browser checks exercised CSP, frame protection, response headers, allowed origins and the unavailable form state. `npm audit --omit=dev --audit-level=high` reported zero vulnerabilities.                                                                                        |
| Accessibility                      | 29 axe-core scans completed with zero rule violations or custom assertion failures. The scanner marked items for manual review.                                                                                                                                                                      |
| Visual                             | Generated 19 desktop and mobile screenshots, with representative review of the mobile home and desktop case study. Browser widths were emulated.                                                                                                                                                     |

Local review evidence is saved under the ignored `e2e-artifacts/phase-10.4/` directory. It includes the [Playwright report](./e2e-artifacts/phase-10.4/playwright/index.html), [accessibility log](./e2e-artifacts/phase-10.4/accessibility.log), screenshots, Lighthouse JSON and the [production gate result](./e2e-artifacts/phase-10.4/production-gate.log).

### Local performance measurements

Lighthouse 12.8.2 ran in headless Chromium 161 against `next start` with fresh browser data. Each row is one sample. Desktop and mobile used Lighthouse's respective simulated throttling profiles. Image and JavaScript figures are browser transfer sizes.

| Route and profile | Performance | FCP | LCP | CLS | TBT | Images | JavaScript |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/`, desktop | 69 | 0.34 s | 1.19 s | 0 | 565 ms | 31 KiB | 429 KiB |
| `/work/staffsphere`, desktop | 97 | 0.33 s | 0.89 s | 0 | 0 ms | 69 KiB | 450 KiB |
| `/`, mobile | 85 | 1.38 s | 3.89 s | 0 | 132 ms | 48 KiB | 345 KiB |
| `/work/staffsphere`, mobile | 90 | 1.35 s | 3.15 s | 0 | 85 ms | 64 KiB | 366 KiB |
| `/contact`, mobile | 85 | 0.90 s | 4.06 s | 0 | 140 ms | 2 KiB | 417 KiB |

The simulated mobile loads and the desktop homepage blocking time warrant a second measurement on the protected preview. The earlier Chrome 159 report used a different trace and network profile and recorded desktop home LCP of 147 ms and mobile home LCP of 701–777 ms. Compare deployments using the same tool, cache state, viewport and throttle before attributing a regression. WebGL activation and reduced-motion fallback were exercised in the browser suite. Deployed performance and real-user metrics await a live deployment. [Earlier performance report](./PERFORMANCE.md)

## Protected preview and release candidate

- [ ] Verify Vercel Authentication with a signed-out browser, including direct asset and PDF access. Share the actual approved preview URL with the owner through an authorized channel.
- [ ] Confirm the exact reviewed commit passed `quality`, and capture local or preview evidence of the responsive layout and keyboard flows. Review all six projects, About, Services, Skills, Contact, Resume, Playground and Privacy with the owner.
- [ ] Verify desktop and mobile navigation, galleries and image optimization, resume download and print, reduced-motion/WebGL fallbacks, the form's available/unavailable states, load behavior, console and network requests.
- [ ] Confirm isolation of test credentials and inboxes, preview noindex headers and metadata, empty preview sitemap, and no optional tracking in Preview. Run `npm run content:check -- --strict` with the approved production origin. Verify the staged Production build passes its preflight with production settings.
- [ ] Verify HTTPS, hostname redirection, and exact project-specific DNS at cutover. Check that all static assets, icon and OG URLs and PDF return successfully with appropriate cache headers. Verify uncached contact/health responses and security headers on the deployed project.

## Public production checks

- [ ] Open the approved domain and all intended routes, six work slugs, a 404, `/.well-known/security.txt`, `/robots.txt`, `/sitemap.xml`, and `/api/health`. Confirm the canonical URLs, OG images, structured data and resume indexing policy.
- [ ] Run the single authorized live contact test. Capture the reference ID, frontend accepted state, Resend event, actual inbox receipt and correct Reply-To. Verify deployed Upstash commands, expiry, and healthy contact latency without repeatedly sending email.
- [ ] Inspect deployed console, network, CSP, mixed content, load performance and WebGL behavior. Record browser versions, widths and lab method. Test a real mobile device if available.
- [ ] Verify approved uptime, error, provider and cost notifications. If approved, confirm measurement on the correct deployment in the Vercel dashboards. Record the last healthy deployment and rollback settings. Schedule renewal review for the domain, DNS records and security reporting expiry.
- [ ] After indexing approval and authorization, verify Search Console ownership, submit the production sitemap and inspect live URLs. Track indexing in Search Console.

## Phase 10.5 handoff

The repository can proceed to owner review and an authorized protected preview. Public production verification remains gated on this checklist. Record the release commit, approved assets, live deployment evidence and operator access before treating the portfolio as launched.
