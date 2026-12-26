# Owner Maintenance Guide

This guide covers routine updates to Sumit Thakur's portfolio using the actual repository files and commands. Run `npm run content:check` after content changes and keep secrets strictly out of Git.

---

## 1. Change Personal Information

Edit **`src/config/site.ts`**:

- `name`, `firstName`, `lastName`, `brandMark`, `brandSignature`
- `primaryRole`, `secondaryRoles`
- `location` (`city`, `region`, `country`, `display`, `shortDisplay`, `timezone`)
- `education` (`degree`, `field`, `institution`, `graduationBatch`)

These values propagate automatically to Home, About, Contact, Resume, Footer, Preloader, Playground, and SEO metadata.

For short introduction copy and personal philosophy, edit **`src/config/profile.ts`**. For long-form biography chapters, edit **`src/data/biography.ts`** (switch entries to `published: true` and `approvedForPublication: true` only when final).

---

## 2. Replace Demo Images

All 35 temporary images live under `public/images/demo/` and are tracked centrally in **`src/config/assets.ts`**.

1. Compress each real image as WebP matching the spec in [ASSET-REPLACEMENT.md](./ASSET-REPLACEMENT.md). Remove any private customer data, API keys, or confidential employer branding before exporting.
2. Save the file at the exact matching `realSrc` path under **`public/images/real/...`**:
   - Portraits & studio photos: `public/images/real/profile/` and `public/images/real/about/`
   - Project screenshots: `public/images/real/projects/<folder>/` (note: AI Voice Calling Agent uses `ai-voice-agent/`, while its URL slug is `/work/ai-voice-calling-agent`)
3. In **`src/config/assets.ts`**, update that entry's `alt`, `focalPoint` (if needed), `source`, `license`, and explicitly set:
   - `isDemo: false`
   - `isConceptVisual: false`
   - `approvedForPublication: true`
     _(The server resolver in `src/lib/assets/server.ts` enforces this approval gate — simply dropping a file into `public/images/real/` will not publish it automatically.)_
4. In **`src/content/projects/<slug>.ts`**, remove `"illustrative concept visual"` / `"temporary demo UI concept"` captions once real screenshots are active.
5. Run `npm run content:check` to confirm `demoAssetsRemaining` drops and `CRITICAL ERRORS: 0`.
6. After all 35 assets are replaced, set `demoAssetConfig.useDemoAssets = false` in `src/config/assets.ts` and remove unused files in `public/images/demo/`.

---

## 3. Add a New Project

1. Copy an existing project entry (for example `src/content/projects/staffsphere.ts`) to **`src/content/projects/<new-slug>.ts`**.
2. Update `id`, `slug`, `title`, `summary`, `primaryCategory`, `categories`, `projectType`, `featured`, `displayOrder`, `sections`, and verified `https://` `links` (`visibility: "public"` only).
3. Register its images in `src/types/assets.ts` (`PortfolioAssetId`) and `src/config/assets.ts` (`RAW_PORTFOLIO_ASSETS`).
4. Export and add the project to `PROJECT_REGISTRY` in **`src/content/projects/index.ts`**.
5. Run `npm run content:check && npm run build`.

---

## 4. Edit a Case Study

Open **`src/content/projects/<slug>.ts`**:

- Update `summary`, `sections`, `relatedSlugs`, and `caseStudyStatus`.
- Keep unpublished drafts hidden via `published: false` (note: hiding links is not access control — never store confidential material in the public repo).
- Only include verified personal contributions, stack items, and outcomes; never add unverified metrics or testimonials.

---

## 5. Update Experience & Education

- **Experience:** Edit **`src/data/experience.ts`**. Add verified organizations to `organizations` and roles to `experiences`. Mark ended engagements `isCurrent: false`. Set `professionalHistoryComplete = true` only when the full career history is confirmed. Once at least one verified role is published, `/experience` automatically flips to indexable and joins `/sitemap.xml`.
- **Education:** Edit **`src/data/education.ts`** and **`src/data/institutions.ts`**.
- **Certifications & Awards:** Edit **`src/data/credentials.ts`** and **`src/data/achievements.ts`** (sections stay hidden while empty).

---

## 6. Add a Verified Skill

1. Check the canonical technology vocabulary in **`src/config/technologies.ts`**.
2. Add confirmed entries to `ownerApprovedTechnologies` (and confirmed pairings to `ownerApprovedRelationships`) in **`src/data/technologies.ts`** with `published: true` and `approvalStatus: "published"`.
3. Never add fabricated proficiency percentages.

---

## 7. Update Services & FAQs

1. Edit candidate services in **`src/data/services.ts`**. Confirm descriptions, deliverables, and related projects, then switch `publicationStatus: "published"`.
2. Edit FAQs in **`src/data/faq.ts`**.
3. Published service IDs automatically power `/services`, the homepage preview, `/sitemap.xml`, and the `/contact?service=<id>` selector.

---

## 8. Modify Availability

Edit **`src/config/site.ts`** under `contact`:

- `availabilityState`: set `status: "verified"` and `value` to `"available-work"`, `"selected-projects"`, `"open-collaboration"`, `"unavailable"`, or `"unconfigured"`.
- `availability`: set `status: "verified"` and `value` to the approved short message.
- `responseTime`: set `status: "verified"` and `value` to the approved response window (optional).

Optionally align per-channel toggles in **`src/config/availability.ts`**. Home, About, Contact, Resume, and Footer synchronize automatically.

---

## 9. Replace the Resume PDF

1. Export an ATS-friendly PDF with selectable text (ideally tagged PDF/UA) to **`public/resume/sumit-thakur-resume.pdf`**.
2. In **`src/config/site.ts`**, update:
   ```ts
   resume: {
     pdfPath: { value: "/resume/sumit-thakur-resume.pdf", status: "verified" },
     lastUpdated: { value: "YYYY-MM-DD", status: "verified" },
   },
   ```
3. `src/config/resume.ts` automatically flips `document.status` from `"draft"` to `"approved"`, updates CTA labels from `Download Draft CV` to `Download CV`, and removes the draft notice.
4. Keep `NEXT_PUBLIC_RESUME_NOINDEX=true` in Vercel if you want `/resume` and PDFs excluded from search engines (`noindex` is not access control).

---

## 10. Update Social Links & Public Email

In **`src/config/site.ts`**:

- Update `socials` entries (`github`, `linkedin`, `x`, `instagram`) with exact `https://` URLs and set `status: "verified"`.
- If you want a public `mailto:` and copy-email action displayed, set `contact.email` to `{ value: "you@yourdomain.com", status: "verified" }`.
- Leave unused entries `null` / `"draft"` — they remain hidden across Navigation, Contact, Footer, Resume, Command Palette, and structured data.

---

## 11. Configure Contact Email Delivery

Server-only credentials never go into `src/config/` or Git. Configure them in **`.env.local`** (local) or **Vercel Environment Variables → Production (Secret)**:

- `RESEND_API_KEY` (restricted sending-only key)
- `CONTACT_FROM_EMAIL` (verified sender on your Resend domain)
- `CONTACT_TO_EMAIL` (administrator inbox)
- `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` (dedicated Production Redis REST database)
- `CONTACT_IDENTIFIER_SALT` (random secret, >= 32 characters)
- `CONTACT_RATE_LIMIT_ENABLED=true`, `CONTACT_RATE_LIMIT_FAIL_CLOSED=true`
- `NEXT_PUBLIC_SITE_URL=https://<your-approved-domain>`

Leave `CONTACT_ALLOW_PREVIEW_DELIVERY=false`, `CONTACT_ALLOW_LOCAL_DELIVERY=false`, `CONTACT_AUTOREPLY_ENABLED=false`, and Turnstile variables empty unless intentionally approved. See [CONTACT-BACKEND.md](./CONTACT-BACKEND.md) and [DEPLOYMENT.md](./DEPLOYMENT.md#environment-variables).

---

## 12. Inspect Analytics & Operational Logs

- Optional telemetry is **disabled by default**. To enable after privacy review, activate **Vercel Web Analytics** and/or **Speed Insights** in Vercel, set `NEXT_PUBLIC_ENABLE_ANALYTICS=true` and/or `NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS=true` in Production, and redeploy.
- View aggregate stats in **Vercel Dashboard → Analytics / Speed Insights**.
- View sanitized contact submission logs (`contact_submission` JSON lines with zero PII) in **Vercel Dashboard → Logs**.
- See [ANALYTICS-SETUP.md](./ANALYTICS-SETUP.md).

---

## 13. Run Tests & Checks

Use Node.js 24 (`nvm use`):

```sh
npm run format:check      # Prettier formatting check
npm run typecheck         # next typegen + tsc --noEmit
npm run lint              # ESLint
npm run content:check     # Content, schema, asset disk & leak check
npm run content:check -- --strict   # Strict launch-blocker gate
npm test                  # 209 Node unit + integration tests
npm run build             # Production Next.js build
npm run test:e2e          # Playwright Chromium end-to-end suite
npm run test:a11y         # Deque axe-core WCAG 2.2 AA scans
npm run test:visual       # Capture screenshots in e2e-artifacts/visual/
```

See [TESTING.md](./TESTING.md) for cross-browser and CI details.

---

## 14. Deploy Changes

`vercel.json` disables automatic Git production deployments from `main`. Follow [DEPLOYMENT.md](./DEPLOYMENT.md):

1. Open a feature branch and pull request; confirm `Portfolio CI` (`quality`) passes and review the protected Vercel Preview URL.
2. Merge to `main` after review.
3. Verify `NEXT_PUBLIC_SITE_URL` and all Production secrets in Vercel.
4. Stage a cloud production build (`vercel deploy --prod --skip-domain`) and inspect the unique staged URL.
5. In **Vercel → Deployments**, click **Promote** on the verified staged build once authorized for public launch.

---

## 15. Restore a Previous Deployment

1. Open **Vercel Dashboard → Project → Deployments**.
2. Locate the last verified healthy Production deployment.
3. Select **Instant Rollback** (confirm its snapshot environment matches active domains and credentials).
4. Smoke-test `/`, `/work`, `/contact`, and `/api/health`.
5. Fix the defect on a branch via pull request and promote a clean replacement release.
