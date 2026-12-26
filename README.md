# Sumit Thakur Portfolio

A Next.js App Router portfolio with six project case studies, an editorial About page, a work archive, a contact form, a printable resume, and a WebGL playground. Some content and assets are awaiting owner approval. The current launch gate and verification results are in [PRODUCTION-CHECKLIST.md](./PRODUCTION-CHECKLIST.md).

## Stack

Next.js 16.5.1, React 19, TypeScript, Tailwind CSS 4, GSAP, Lenis, Three.js, React Three Fiber, Zod, and React Hook Form. The contact API uses Resend and Upstash Redis REST when configured. Optional telemetry uses the Vercel Web Analytics and Speed Insights SDKs. Node.js 24 and npm use the checked-in `package-lock.json`. DM Sans is loaded from a local variable WOFF2 licensed under the SIL Open Font License. [Font source](https://fonts.google.com/specimen/DM+Sans) · [Font license](./src/app/fonts/OFL-DM-Sans.txt)

| Path                                                | Contents                                                                                  |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `src/app/`                                          | Pages, metadata and Open Graph images, sitemap, robots, `/api/contact`, and `/api/health` |
| `src/components/`, `src/styles/`, `src/shaders/`    | UI, styling, motion, and WebGL                                                            |
| `src/config/`, `src/data/`, `src/content/projects/` | Personal details, portfolio registries, project case studies, and visibility settings     |
| `src/lib/`                                          | Content validation, SEO, analytics, and contact backend                                   |
| `public/`                                           | Browser-accessible images, icons, and downloadable resume                                 |
| `tests/`, `e2e/`, `scripts/`                        | Node tests, Playwright, accessibility audit, and local tooling                            |

## Develop locally

```sh
nvm use
npm ci
cp .env.example .env.local
npm run dev
```

If needed, install Node with `nvm install` first. Open `http://localhost:3000`. The sample configuration disables indexing, live email, and telemetry. The contact page still validates input and reports when email delivery is unavailable. Use the mocked tests for routine form testing. See [DEPLOYMENT.md](./DEPLOYMENT.md#environment-variables) for the complete environment inventory.

## Verify a build

```sh
npm run typecheck
npm run lint
npm run content:check
npm test
npm audit --omit=dev --audit-level=high
npm run build
npx playwright install chromium
npm run test:e2e
npm run test:a11y
```

`npm run test:unit` and `npm run test:integration` run the Node suites individually. Use `npx playwright install chromium firefox webkit` and `npm run test:e2e:all-browsers` for cross-browser checks. `npm run test:visual` produces review screenshots in `e2e-artifacts/visual/`. To inspect the built app manually, run `npm start -- -H 127.0.0.1 -p 3000`. The browser suites start their own local production server by default.

## Update content and deploy

- Edit project records in `src/content/projects/` and published personal, contact, and resume details in `src/config/site.ts` and the relevant registries. Run `npm run content:check` after edits. [Content management](./CONTENT-MANAGEMENT.md)
- Add only approved public media and CV files to `public/`. Use the asset registry and resume configuration to select approved replacements. [Asset replacement](./ASSET-REPLACEMENT.md) · [Resume content](./RESUME-CONTENT.md)
- For live contact delivery, scope the verified Resend sender, recipient, sending key and authenticated Upstash store to Vercel Production. Use the separate sandbox settings for any authorized test delivery. [Contact backend](./CONTACT-BACKEND.md) · [Deployment environment](./DEPLOYMENT.md#environment-variables)
- The `Portfolio CI` workflow checks pull requests and `main`. Export the approved `NEXT_PUBLIC_SITE_URL` in your shell before running `npm run content:check -- --strict`. The Vercel procedure covers protected previews, manual production promotion, DNS, HTTPS, and rollback. [Deployment runbook](./DEPLOYMENT.md)
