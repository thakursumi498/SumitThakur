# Analytics, Performance Telemetry & Owner Launch Checklist

**Modules:** `src/config/analytics.ts` · `src/lib/analytics/events.ts` · `src/lib/analytics/client.ts` · `src/components/analytics/PortfolioAnalytics.tsx`  
**Default State:** **Disabled** across development, preview, and production until explicitly enabled by the owner.

---

## 1. Provider Strategy & Activation Policy

- **Web Analytics** uses the supported `@vercel/analytics/next` integration for aggregate page views and approved custom events.
- **Speed Insights** uses `@vercel/speed-insights/next` for real-user LCP, INP and CLS.
- **Zero Overlapping Trackers / Zero Ad Trackers:** No Google Analytics 4, Meta Pixel, LinkedIn Insight Tag, or Session Replay SDK is installed.
- **Loading** Both integrations load lazily when enabled in Vercel Production and when the browser allows tracking. Each integration uses the project's configured collection routes.

### Environment Activation Controls

| Environment Variable                | Default | Effect                                                                                   |
| ----------------------------------- | ------- | ---------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_ENABLE_ANALYTICS`      | `false` | Enables Vercel Web Analytics on the Vercel Production target.                            |
| `NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS` | `false` | Independently enables Vercel Speed Insights in production (`LCP`, `INP`, `CLS`).         |
| `NEXT_PUBLIC_ANALYTICS_DEBUG`       | `false` | Local development-only console trace of sanitized events (never sends network requests). |

> **Note on Field Data:** Meaningful Core Web Vitals field data (LCP, INP, CLS) requires real production visitor traffic after deployment; no field metrics are fabricated here.

### How to Disable Instantly

Set `NEXT_PUBLIC_ENABLE_ANALYTICS=false` and `NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS=false` in Vercel Environment Variables and redeploy — or toggle opt-out per browser on `/privacy`.

---

## 2. Minimal 10-Event Safe Taxonomy

Validated centrally in `src/lib/analytics/events.ts`. Hover, scroll frames, and mouse coordinates are **never** tracked.

| Event Name                | Trigger Condition                                                                                                                                 | Allowed Properties         | Conversion? |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ----------- |
| `project_opened`          | Visitor opens a project case study                                                                                                                | `projectSlug`, `source`    | Engagement  |
| `project_filter_changed`  | Visitor selects a category filter on `/work`                                                                                                      | `category`                 | Engagement  |
| `service_selected`        | Visitor expands or selects a service offering                                                                                                     | `serviceId`, `source`      | Engagement  |
| `contact_started`         | First focus inside `/contact` form (deduplicated once per session)                                                                                | `inquiryType`              | Funnel      |
| `contact_submitted`       | **Strictly after `POST /api/contact` returns HTTP 200 accepted** (deduplicated per `submissionId`; retries & validation errors are never counted) | `inquiryType`              | **Primary** |
| `resume_download_clicked` | Visitor clicks the Resume PDF download link _(click only — not guaranteed file completion)_                                                       | `documentStatus`, `source` | **Primary** |
| `resume_mode_changed`     | Visitor switches Portfolio Mode <-> Recruiter Mode on `/resume`                                                                                   | `mode`                     | Engagement  |
| `social_link_clicked`     | Visitor opens an approved external social profile                                                                                                 | `platform`, `source`       | Engagement  |
| `playground_opened`       | Visitor enters `/playground` (deduplicated once per session)                                                                                      | `source`                   | Engagement  |
| `experiment_activated`    | Visitor explicitly activates an on-demand WebGL experiment                                                                                        | `experimentId`             | Engagement  |

---

## 3. Built-In Privacy Safeguards

- **Property Allow-List:** `sanitizeAnalyticsEvent()` drops any property key outside the 9 whitelisted scalar metadata keys.
- **PII Rejection:** Automatically strips any value containing `@` (emails), phone-like digit runs, full URLs (`http://`/`https://`), query strings (`?`, `&`, `#`), or strings longer than `64` characters.
- **User Controls:** Automatically honors `navigator.doNotTrack === "1"`, `navigator.globalPrivacyControl === true`, and the `/privacy` opt-out toggle (`st-analytics-opt-out`).
- **Event URLs** Both integrations check the current preference before sending and strip query strings and fragments from event URLs.

---

## 4. Owner Production Configuration Checklist (Phase 10.1 Section 47)

### Required Launch Blockers

- [ ] **Production Domain:** Configure `NEXT_PUBLIC_SITE_URL=https://<your-domain>` and `CONTACT_ALLOWED_ORIGIN=https://<your-domain>`.
- [ ] **Resend Email Delivery:** Provision `RESEND_API_KEY`, verified sender `CONTACT_FROM_EMAIL`, and inbox `CONTACT_TO_EMAIL` in production secrets (keep `CONTACT_ALLOW_PREVIEW_DELIVERY=false` on Preview).
- [ ] **HMAC Salt:** Generate a strong 32+ byte random string for `CONTACT_IDENTIFIER_SALT`.
- [ ] **Distributed Rate Limiting:** Provision `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` for multi-instance serverless rate limiting & idempotency.
- [ ] **Public Contact & Socials:** Verify public email (if published) and GitHub/LinkedIn HTTPS URLs in `src/config/site.ts`.
- [ ] **Authentic Media & Final Resume:** Complete the `6` content blockers in `CONTENT-READINESS.md` (`npm run content:check -- --strict`).
- [ ] **Privacy Policy Legal Review:** Review `/privacy` (`src/components/privacy/PrivacyPage.tsx`) for jurisdiction-specific disclosures before launch.

### Optional Post-Launch Enhancements

- [ ] **Enable HSTS (`ENABLE_HSTS=true`):** Turn on strictly _after_ verifying live HTTPS works on the production domain.
- [ ] **Enable Vercel Analytics / Speed Insights:** Enable Vercel Web Analytics in the Vercel dashboard and set `NEXT_PUBLIC_ENABLE_ANALYTICS=true` / `NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS=true` once privacy review is complete.
- [ ] **Optional Cloudflare Turnstile** Complete the contact form's challenge widget and token flow before enabling both variables.
- [ ] **Optional Error Monitoring (Sentry):** Add only if production traffic justifies an external error aggregator (keep Session Replay disabled and scrub PII in `beforeSend`).
