# Security Architecture & Production Hardening

**Application:** Sumit Thakur Personal Portfolio (Next.js `16.5.1` App Router, React `19.3.1`, TypeScript `5.9.3`)  
**Last Audit Date:** December 20, 2026  
**Automated Guards:** `npm run test:projects` (`206` tests including `tests/security.test.ts` & `tests/contact-backend.test.ts`), `npm run content:check`, `npm audit`

---

## 1. Threat Model (Proportionate for a Public Portfolio)

This website has no user accounts, login system, payment processing, or public database write endpoints. Security controls focus proportionally on realistic risks for a high-craft public portfolio:

| Threat Category                  | Primary Attack Surface                  | Implemented Mitigations                                                                                                                                                                                                                |
| -------------------------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Contact Spam & Bot Floods**    | `POST /api/contact`                     | Honeypot (`companyWebsiteConfirm`), per-minute (`3`) & per-hour (`10`) distributed rate limits (Upstash Redis), optional Cloudflare Turnstile server verification.                                                                     |
| **Email Relay / Header Abuse**   | `POST /api/contact`, Resend integration | Server-controlled `From` and `To`, fixed server subjects, forbidden override-key rejection (`to`, `from`, `cc`, `bcc`, `html`, `text`, `template`, `attachments`, `headers`), CRLF/null-byte blocking, auto-reply disabled by default. |
| **Cross-Site Scripting (XSS)**   | Email HTML, JSON-LD, external links     | Strict HTML escaping (`escapeHtml`) on all user inputs in emails, safe JSON-LD serializer (`serializeJsonLd`), HTTPS-only URL protocol validation, zero untrusted MDX compilation, restrictive CSP.                                    |
| **Clickjacking / Framing**       | All public routes                       | `Content-Security-Policy: frame-ancestors 'none'` + `X-Frame-Options: DENY`.                                                                                                                                                           |
| **Resource Exhaustion / DoS**    | `POST /api/contact`, `/api/health`, OG  | 16 KB streamed byte cap before JSON parsing, bounded Upstash (`2s`) & Resend (`10s`) timeouts, local-only image sources (`images.remotePatterns` unset), zero third-party calls on `/api/health`.                                      |
| **Secret & Credential Leakage**  | Git history, client JS, logs, error UI  | `.env*` gitignored, empty `.env.example`, `"server-only"` module guards, automated leak scanner in `npm run content:check`, sanitized operational logging, zero stack traces in `error.tsx` / `global-error.tsx`.                      |
| **Preview Misconfiguration**     | Vercel Preview / staging URLs           | Automatic `X-Robots-Tag: noindex, nofollow`, `CONTACT_ALLOW_PREVIEW_DELIVERY=false`, analytics disabled on preview, `/design-system` blocked (`404`) via `src/proxy.ts` in production builds.                                          |
| **Supply Chain Vulnerabilities** | npm dependency tree                     | Regular `npm audit` verification (`0` vulnerabilities across `445` packages as of December 20, 2026).                                                                                                                                  |

---

## 2. Security Headers & CSP Strategy

Configured centrally in `src/lib/security/headers.ts` and applied across `/:path*` in `next.config.ts` (`poweredByHeader: false`):

| Header                         | Production Value                                                                                        | Purpose                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `Content-Security-Policy`      | Restrictive static-compatible policy (see below); switches to `-Report-Only` if `CSP_REPORT_ONLY=true`. | Restricts script, style, media, frame, worker, and connect origins.          |
| `X-Content-Type-Options`       | `nosniff`                                                                                               | Prevents MIME-type sniffing.                                                 |
| `X-Frame-Options`              | `DENY`                                                                                                  | Legacy anti-clickjacking complement to `frame-ancestors 'none'`.             |
| `Referrer-Policy`              | `strict-origin-when-cross-origin`                                                                       | Limits referrer leakage across cross-origin links.                           |
| `Permissions-Policy`           | `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()`                      | Disables unused device/browser APIs.                                         |
| `Cross-Origin-Opener-Policy`   | `same-origin`                                                                                           | Isolates browsing context from cross-origin windows.                         |
| `Cross-Origin-Resource-Policy` | `same-origin`                                                                                           | Protects local assets from unauthorized cross-origin reads.                  |
| `Strict-Transport-Security`    | `max-age=31536000` **(opt-in only when `ENABLE_HSTS=true` + verified HTTPS `NEXT_PUBLIC_SITE_URL`)**    | Prevents premature subdomain/preload lock-in before live HTTPS verification. |

### CSP Directives & Documented Exceptions

```text
default-src 'self';
base-uri 'self';
form-action 'self';
frame-ancestors 'none';
object-src 'none';
script-src 'self' 'unsafe-inline' [https://challenges.cloudflare.com] [https://va.vercel-scripts.com];
style-src 'self' 'unsafe-inline';
img-src 'self' data: blob:;
font-src 'self' data:;
connect-src 'self' [https://challenges.cloudflare.com] [https://vitals.vercel-insights.com];
frame-src 'none' | https://challenges.cloudflare.com;
worker-src 'self' blob:;
media-src 'self';
[upgrade-insecure-requests]
```

- **Why static CSP instead of per-request nonces:** All `33` portfolio routes rely on Next.js Static / SSG / ISR edge caching. Injecting per-request nonces would force dynamic SSR on every request and degrade TTFB/caching.
- **Documented `'unsafe-inline'` exceptions:**
  - `script-src`: Required for Next.js static hydration scripts and the synchronous inline preloader boot script (`#preloader-boot-guard`). `'unsafe-eval'` is **strictly omitted** in production.
  - `style-src`: Required for GSAP runtime inline transforms/styles and Next.js font/image styling.
- **Zero wildcards (`*`):** Optional third-party domains (`challenges.cloudflare.com`, `va.vercel-scripts.com`, `vitals.vercel-insights.com`) are appended **only** when their corresponding environment flag is explicitly enabled.

---

## 3. Secret Management & Environment Separation

| Variable                                  | Scope       | Exposure         | Notes                                                              |
| ----------------------------------------- | ----------- | ---------------- | ------------------------------------------------------------------ |
| `NEXT_PUBLIC_SITE_URL`                    | Public      | Browser + Server | Set to verified `https://` production domain before launch.        |
| `NEXT_PUBLIC_ENABLE_INDEXING`             | Public      | Browser + Server | Defaults off. Enable in Production after approval.                 |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`          | Public      | Browser + Server | Optional Cloudflare Turnstile public site key (blank by default).  |
| `NEXT_PUBLIC_ENABLE_ANALYTICS`            | Public      | Browser + Server | `"false"` by default; enable only after owner privacy approval.    |
| `NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS`       | Public      | Browser + Server | `"false"` by default; independent real-user Web Vitals toggle.     |
| `RESEND_API_KEY`                          | Server-Only | Never in browser | Restricted Resend sending key (keep blank in `.env.example`).      |
| `CONTACT_FROM_EMAIL` / `CONTACT_TO_EMAIL` | Server-Only | Never in browser | Server-controlled sender & admin inbox addresses.                  |
| `CONTACT_IDENTIFIER_SALT`                 | Server-Only | Never in browser | High-entropy random HMAC salt for ephemeral client IP hashing.     |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN`       | Server-Only | Never in browser | Distributed serverless rate-limit & idempotency store credentials. |
| `TURNSTILE_SECRET_KEY`                    | Server-Only | Never in browser | Server-only Cloudflare Turnstile token verification secret.        |
| `ENABLE_HSTS` / `CSP_REPORT_ONLY`         | Server-Only | Build/Config     | Explicit transport & CSP rollout switches (`false` by default).    |

- `.gitignore` excludes `.env*` while tracking only empty `.env.example`.
- `npm run content:check` scans all public content fields for secret token prefixes (`re_`, `sk_live_`, `ghp_`, `AIza`, `AKIA`, PEM blocks) and localhost/internal URLs.

---

## 4. Contact API Hardening (`POST /api/contact`)

Implemented in `src/lib/contact/backend/service.ts` and `security.ts`:

1. **Cross-Origin Protection (`403`):** Rejects `Sec-Fetch-Site: cross-site`, `Origin: null`, and unapproved origins; never sets wildcard CORS (`*`).
2. **Content-Type & Bounded Body (`400` / `413`):** Enforces `application/json` and streams up to `16,384` UTF-8 bytes maximum before parsing.
3. **Relay & Injection Guards (`400` / `422`):** Rejects forbidden override keys (`to`, `from`, `cc`, `bcc`, `replyTo`, `headers`, `html`, `text`, `template`, `attachments`, `scheduledAt`, `tags`), silent honeypot triggers, and CRLF/null-byte header injection characters.
4. **Rate Limiting** Dual fixed windows of 3/minute and 10/hour use keyed identifiers derived from Vercel's `x-vercel-forwarded-for` header. Requests without the trusted identifier share an anonymous bucket. Vercel delivery requires Upstash and fails closed with `503` if the store is unavailable. Exceeded limits return `429` and `Retry-After`.
5. **Cryptographic Identifiers & Idempotency (`200` / `409`):** Uses `node:crypto` `randomBytes(4)` for inquiry references (`INQ-YYYYMMDD-XXXXXXXX`), `randomUUID()` for `X-Request-Id` correlation, and atomic idempotency keys preventing duplicate emails on retries.
6. **Structured Privacy-Safe Logging:** Logs JSON operational events (`requestId`, `route`, `operation`, `status`, `inquiryId`, `inquiryType`, `outcome`, `providerAcceptanceStatus`, `durationMs`, `safeErrorCategory`) — never logging emails, names, message contents, raw IPs, or API keys.

---

## 5. Dependency Audit Results

- Executed `npm audit` on December 20, 2026 across all `445` installed packages (`next@16.5.1`, `react@19.3.1`, `gsap@3.15.1`, `three@0.187.0`, `@react-three/fiber@9.8.2`, `resend@6.43.1`, `zod@4.6.7`, `react-hook-form@7.93.0`, etc.):
  - **Critical:** `0` · **High:** `0` · **Moderate:** `0` · **Low:** `0` · **Total:** **`0` vulnerabilities**.

---

## 6. Error Monitoring & Operational Endpoints

- **Route & Root Error Boundaries:** `src/app/error.tsx` and `src/app/global-error.tsx` cap recovery retries at `2` attempts (preventing infinite loops) and display only sanitized references (`error.digest`), never stack traces or internal file paths.
- **Sentry Decision:** Intentionally **not installed** at this stage — the portfolio is predominantly static with one bounded server endpoint (`POST /api/contact`) already covered by structured server logs and error boundaries. Adding Sentry without an approved owner account/DSN would introduce unnecessary client JavaScript and third-party privacy surface. If added later, disable Session Replay and scrub request bodies/headers/emails in `beforeSend`.
- **Health Check (`GET /api/health`):** Returns strictly `{ "ok": true, "status": "healthy" }` (`Cache-Control: no-store`, `X-Content-Type-Options: nosniff`) with zero external calls and zero environment disclosure.

---

## 7. Security Reporting Process & Known Limitations

- **Reporting Contact:** Published at `/.well-known/security.txt` (RFC 9116), directing researchers to the verified public email (once configured) and canonical `/contact` route. No bug bounty program or guaranteed SLA is claimed.
- **Known Limitations:**
  - `script-src` and `style-src` currently allow `'unsafe-inline'` to preserve static/SSG caching and GSAP inline transforms; migrating to nonce-based CSP later is possible if the owner moves to dynamic edge rendering.
  - Distributed rate limiting falls back to process-local memory until `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are provisioned in production hosting.
  - Preview deployment access protection (e.g., Vercel Deployment Protection) must be enabled in the hosting dashboard if confidential unpublished work is ever pushed to a preview branch — `noindex` is not authentication.
