# Privacy Data Map & Storage Inventory

**Website:** Sumit Thakur Personal Portfolio  
**Public Policy Route:** `/privacy` (`src/app/privacy/page.tsx`)  
**Last Verified:** December 20, 2026

> **Legal Review Notice:** This inventory documents actual technical processing implemented in the codebase. It is not legal advice and does not certify GDPR, India DPDP Act, or CCPA compliance; Sumit Thakur should review jurisdiction-specific requirements before enabling optional telemetry or launching publicly.

---

## 1. Complete Data Processing Inventory

| Data Category                         | Exact Data Handled                                                                   | Purpose                                      | Where Processed / Recipients                            | Retention Practices                                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Contact Form Inquiries**            | Name, email, inquiry type, message, optional company/role/organization/project links | Read and respond to professional inquiries   | Next.js `POST /api/contact` -> Resend -> Owner inbox    | Retained in owner correspondence only as needed; Resend handles per Resend terms (do not assume fixed days without checking Resend plan). |
| **Anti-Abuse Rate-Limit Identifiers** | Truncated HMAC-SHA256 hash of edge IP (`24` hex chars using server-only salt)        | Prevent spam bursts & automated abuse        | Next.js server -> Upstash Redis (or local memory)       | Automatic TTL expiration: `60s` (minute bucket), `3600s` (hour bucket); raw IP never stored.                                              |
| **Submission Deduplication Keys**     | Client-generated random `submissionId` + SHA-256 payload digest                      | Prevent duplicate emails on network retries  | Next.js server -> Upstash Redis (or local memory)       | Automatic TTL expiration (`24 hours`); contains zero plaintext message content.                                                           |
| **Optional Turnstile Verification**   | Cloudflare Turnstile challenge token _(inactive by default)_                         | Human verification if enabled in production  | Browser -> `POST /api/contact` -> Cloudflare siteverify | Governed by Cloudflare Privacy Policy if explicitly enabled via env keys.                                                                 |
| **Optional Aggregate Analytics**      | Cookieless page paths + 10 whitelisted scalar events _(disabled by default)_         | Understand portfolio usability & conversions | Vercel Web Analytics _(only when explicitly enabled)_   | Governed by Vercel Web Analytics terms; zero PII, names, emails, or query params transmitted.                                             |
| **Optional Performance Telemetry**    | Aggregate Core Web Vitals (LCP, INP, CLS) _(disabled by default)_                    | Monitor real-user rendering performance      | Vercel Speed Insights _(only when explicitly enabled)_  | Governed by Vercel Speed Insights terms.                                                                                                  |
| **Server Operational Logs**           | `requestId`, `inquiryId`, `inquiryType`, HTTP status, outcome, durationMs            | Diagnose delivery failures safely            | Hosting server logs (Vercel / Node stdout)              | Strictly excludes visitor emails, names, raw IPs, and message bodies.                                                                     |

---

## 2. Cookies & Browser Storage Audit

- **First-Party Tracking / Advertising Cookies:** **`0` (None set anywhere in the codebase.)**
- **Browser Storage Keys Audited Across `src/`:**

| Storage Key                    | Mechanism        | Category       | Stored Value Example | Purpose                                                                     |
| ------------------------------ | ---------------- | -------------- | -------------------- | --------------------------------------------------------------------------- |
| `sumit-portfolio:preloader:v1` | `sessionStorage` | Essential UI   | `"seen"`             | Prevents replaying the multilingual intro preloader within one session.     |
| `st-motion-preference`         | `localStorage`   | Accessibility  | `"reduced"`          | Persists explicit user choice to reduce animations & WebGL motion.          |
| `st-work-view-preference`      | `localStorage`   | UI Preference  | `"list"` / `"grid"`  | Remembers visitor's preferred `/work` archive view layout.                  |
| `st-analytics-opt-out`         | `localStorage`   | Privacy Choice | `"1"`                | Written **only** if a visitor opts out of optional analytics on `/privacy`. |

---

## 3. Consent & Cookie Banner Reasoning

- **Current Configuration (Default):** Zero tracking cookies are set, zero advertising scripts exist, and both Vercel Web Analytics and Speed Insights are **disabled by default** (`NEXT_PUBLIC_ENABLE_ANALYTICS=false`, `NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS=false`). Because only strictly functional local UI/accessibility preferences exist, an intrusive blocking cookie consent wall is intentionally omitted to preserve user experience.
- **When Optional Telemetry Is Enabled:**
  - `PortfolioAnalytics.tsx` honors `navigator.doNotTrack === "1"`, `navigator.globalPrivacyControl === true`, and the accessible toggle on `/privacy` (`AnalyticsPreferenceControl.tsx`).
  - If the owner later introduces cookie-based marketing/advertising scripts or requires explicit opt-in consent banners for specific jurisdictions, add an opt-in gate before mounting those scripts and update `/privacy`.

---

## 4. Privacy Contact Method

Visitors can request clarification or removal of previously submitted inquiry emails via `/contact` (and via verified `mailto:` once `siteConfig.contact.email` is finalized in `src/config/site.ts`).
