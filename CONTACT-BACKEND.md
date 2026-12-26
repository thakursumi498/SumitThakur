# Contact Inquiry Backend Architecture & Operations Guide (`CONTACT-BACKEND.md`)

> **Endpoint:** `POST /api/contact` (Next.js App Router, Node.js runtime, `force-dynamic`)
> **Email Provider:** Official Resend SDK (`resend`)
> **Validation:** Shared Discriminated-Union Zod v4 Schema (`project | job | collaboration | general`)
> **Abuse & Reliability Controls:** Cross-Origin Check, 16 KB Payload Limit, Honeypot, Upstash Redis / Memory Rate Limiting, Atomic Idempotency, Optional Turnstile, Privacy-Safe Operational Logging

---

## 1. Backend Architecture

All contact submission responsibilities live cleanly separated under `src/lib/contact/backend/` and are orchestrated by `src/app/api/contact/route.ts`:

| Layer                  | Module                                      | Responsibility                                                                                                                                                                                                   |
| :--------------------- | :------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **HTTP Boundary**      | `src/app/api/contact/route.ts`              | Node.js Route Handler delegating to `processContactSubmission` with non-cacheable headers (`Cache-Control: no-store`).                                                                                           |
| **Env & Guard**        | `src/lib/contact/backend/config.ts`         | Loads and validates email env vars, rate-limit thresholds, allowed origins, and Vercel Preview delivery lock.                                                                                                    |
| **Request Security**   | `src/lib/contact/backend/security.ts`       | Origin & `Sec-Fetch-Site` validation, JSON Content-Type check, 16 KB stream byte limit, forbidden override-key rejection, honeypot check, CRLF header-injection detection, HMAC-hashed client IDs.               |
| **Validation**         | `src/lib/contact/schema.ts`                 | Independent server-side discriminated Zod v4 schemas (`ProjectInquirySchema`, `JobInquirySchema`, `CollaborationInquirySchema`, `GeneralInquirySchema`, `ContactInquirySchema`) aligned against active services. |
| **Rate Limiting**      | `src/lib/contact/backend/rateLimit.ts`      | Fixed windows (`3/min`, `10/hr` per hashed client ID and `2/hr` per hashed acknowledgement recipient) use Upstash Redis on Vercel and bounded memory in local tests.                                             |
| **Idempotency**        | `src/lib/contact/backend/idempotency.ts`    | Atomic `NX` in-progress lock (45s) + 15-minute completed replay cache, payload-fingerprint conflict rejection (`409`), and Resend native `Idempotency-Key` pass-through.                                         |
| **Optional Turnstile** | `src/lib/contact/backend/turnstile.ts`      | Optional server-side Cloudflare Turnstile siteverify integration (inactive unless `TURNSTILE_SECRET_KEY` is configured).                                                                                         |
| **Email Rendering**    | `src/lib/contact/backend/emailTemplates.ts` | Escaped, table-based, email-client-safe HTML + plain-text renderers for Administrator Notifications and Optional Fixed Visitor Acknowledgements.                                                                 |
| **Email Delivery**     | `src/lib/contact/backend/resendClient.ts`   | Reusable Resend v6 wrapper with 10s timeout, error classification, and single controlled retry strictly for transient errors with an idempotency key.                                                            |
| **Operational Logs**   | `src/lib/contact/backend/logger.ts`         | Structured JSON logs recording inquiry ID, type, outcome, duration, and status — zero PII, secrets, raw IPs, or message bodies.                                                                                  |
| **Service Pipeline**   | `src/lib/contact/backend/service.ts`        | Defense-in-depth coordinator connecting every stage cleanly and injectably for unit testing.                                                                                                                     |

---

## 2. Environment Variables

Use `.env.example` and the [deployment environment inventory](./DEPLOYMENT.md#environment-variables). Store private values in the deployment environment's secret configuration.

### Required for Live Email Dispatch

| Variable             | Description                                       | Example                                           |
| :------------------- | :------------------------------------------------ | :------------------------------------------------ |
| `RESEND_API_KEY`     | Restricted Resend **Sending Access** API key      | `re_xxxxxxxxx`                                    |
| `CONTACT_FROM_EMAIL` | Verified sender address on an owned Resend domain | `Sumit Thakur Portfolio <contact@yourdomain.com>` |
| `CONTACT_TO_EMAIL`   | Server-controlled administrator destination inbox | `you@yourdomain.com`                              |

### Optional Configuration

| Variable                         | Default                | Description                                                                             |
| :------------------------------- | :--------------------- | :-------------------------------------------------------------------------------------- |
| `CONTACT_REPLY_TO_EMAIL`         | `CONTACT_TO_EMAIL`     | Reply-To address used on optional visitor acknowledgements                              |
| `CONTACT_AUTOREPLY_ENABLED`      | `false`                | Enables fixed visitor confirmation emails after primary notification succeeds           |
| `CONTACT_ALLOW_PREVIEW_DELIVERY` | `false`                | Enables an approved Preview test sender, inbox and Redis store                          |
| `CONTACT_ALLOW_LOCAL_DELIVERY`   | `false`                | Enables controlled local email testing with sandbox credentials                         |
| `CONTACT_ALLOWED_ORIGIN`         | `NEXT_PUBLIC_SITE_URL` | Comma-separated production origins (never `*`)                                          |
| `CONTACT_RATE_LIMIT_ENABLED`     | `true`                 | Toggles server-side rate limiting                                                       |
| `CONTACT_RATE_LIMIT_PER_MINUTE`  | `3`                    | Max attempts per minute per hashed client ID                                            |
| `CONTACT_RATE_LIMIT_PER_HOUR`    | `10`                   | Max attempts per hour per hashed client ID                                              |
| `CONTACT_RATE_LIMIT_FAIL_CLOSED` | `true` on Vercel       | Required when a Vercel deployment sends email. Returns `503` when Redis is unavailable. |
| `CONTACT_IDENTIFIER_SALT`        | local fallback only    | Random secret of at least 32 characters required for Vercel delivery                    |
| `UPSTASH_REDIS_REST_URL`         | unset                  | HTTPS REST URL required for Vercel delivery                                             |
| `UPSTASH_REDIS_REST_TOKEN`       | unset                  | Write-capable Redis REST bearer token required for Vercel delivery                      |
| `TURNSTILE_SECRET_KEY`           | unset                  | Server-only Cloudflare Turnstile secret key (optional)                                  |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | unset                  | Reserved until the contact form has an accessible challenge widget                      |

---

## 3. Resend Setup & Verified Domain DNS Checklist

Follow these steps before enabling live delivery in production:

1. **Create or sign in** to your [Resend](https://resend.com/) account.
2. **Add an owned sending domain** (or dedicated subdomain such as `mail.yourdomain.com`) in **Resend -> Domains -> Add Domain**.
3. **Configure the exact DNS records provided by Resend** at your DNS host (Cloudflare, Namecheap, Route53, Vercel DNS, etc.). Do not invent DNS values — copy them verbatim from Resend:
   - **SPF (`TXT` / `MX` return-path record):** Authorizes Resend's mail servers to send email on behalf of your sending domain/subdomain, preventing spoofed senders.
   - **DKIM (`TXT` or `CNAME` cryptographic keys):** Cryptographically signs outgoing emails so receiving providers verify the message was not altered in transit.
   - **DMARC** Review the existing `_dmarc` TXT record and all legitimate sending services with the DNS owner before adjusting policy.
4. **Verify the domain** inside Resend until all records show **Verified**.
5. **Create a restricted API key** in **Resend -> API Keys** with **Sending Access** scoped strictly to your verified sending domain (avoid Full Access keys).
6. **Configure `CONTACT_FROM_EMAIL`** using an address on that verified domain (e.g., `Sumit Thakur Portfolio <contact@yourdomain.com>`). The visitor's validated email is always attached as `Reply-To`, never impersonated in `From`.
7. **Configure `CONTACT_TO_EMAIL`** with your receiving inbox address.
8. **Run a controlled manual test** (Section 8 below) and inspect delivery status in Resend Logs. Note: domain authentication improves deliverability, though no email integration can guarantee inbox placement across every external mail filter.

---

## 4. Distributed Rate Limiting & Serverless Behavior (Upstash Redis)

- In serverless deployments (such as Vercel), process-local memory resets across cold starts and does not synchronize across concurrent lambda instances.
- Configure `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in **Production** so both rate limiting (`contact:rl:min:*`, `contact:rl:hr:*`, `contact:ack:hr:*`) and idempotency (`contact:idem:*`) persist across serverless instances with automatic TTL expiration.
- Vercel email delivery requires distributed limits with `CONTACT_RATE_LIMIT_ENABLED=true`, `CONTACT_RATE_LIMIT_FAIL_CLOSED=true`, and the configured salt. Upstash runs increment, expiry-on-first-use and TTL in a single transaction. A quota breach returns `429`. A Redis outage returns `503` with `Retry-After` and stops delivery. In-memory rate limiting is available for local development and tests.

---

## 5. Idempotency & Delivery Semantics

- The frontend generates a `submissionId` (`sub_<uuid>`) per distinct inquiry payload, reusing the exact same ID on retries of identical details and rotating it automatically when the visitor edits their fields or completes a submission.
- **Server coordination:**
  - Acquires an atomic `in_progress` lock (45s TTL) before calling Resend.
  - Concurrent duplicate requests receive `409 DUPLICATE_IN_PROGRESS`.
  - Repeated retries after provider acceptance replay the original `200` `{ success: true, inquiryId }` response without dispatching a duplicate email.
  - Reusing a `submissionId` with a different payload fingerprint returns `409 IDEMPOTENCY_CONFLICT`.
  - Transient provider failures release the lock so the visitor can retry safely; Resend's native `Idempotency-Key` header provides secondary deduplication if a timeout leaves provider acceptance uncertain.
- **Delivery status honesty:** `200 ACCEPTED` confirms the email provider accepted the message for dispatch — not guaranteed final mailbox delivery.

---

## 6. Optional Cloudflare Turnstile Tradeoffs

- The server verifier is available at `src/lib/contact/backend/turnstile.ts`. Leave both keys unset until the public form renders an accessible challenge and includes its token with the submission.
- **Tradeoff:** Enabling Turnstile adds strong automated bot resistance at the cost of loading Cloudflare's client challenge script and occasional interactive checks for privacy-hardened browsers. Keep it disabled unless abuse exceeds honeypot + origin + Upstash rate limiting.

---

## 7. API Response Contract

Every response includes `Cache-Control: no-store, no-cache, must-revalidate, max-age=0` and `X-Content-Type-Options: nosniff`.

| HTTP  | `code`                                                                                      | Meaning                                                                            |
| :---: | :------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------- |
| `200` | `ACCEPTED`                                                                                  | Validated and accepted by email provider (`{ success: true, inquiryId, message }`) |
| `400` | `MALFORMED_JSON` / `UNSUPPORTED_CONTENT_TYPE` / `REQUEST_REJECTED`                          | Non-JSON, broken JSON, forbidden header/recipient override, or honeypot triggered  |
| `403` | `FORBIDDEN_ORIGIN` / `BOT_CHALLENGE_FAILED`                                                 | Disallowed cross-origin request or failed Turnstile check                          |
| `409` | `DUPLICATE_IN_PROGRESS` / `IDEMPOTENCY_CONFLICT`                                            | Concurrent duplicate in flight or submission ID reused with modified payload       |
| `413` | `PAYLOAD_TOO_LARGE`                                                                         | Request body exceeded 16 KB byte limit                                             |
| `422` | `VALIDATION_ERROR`                                                                          | Discriminated schema or CRLF check failed (`fieldErrors` included)                 |
| `429` | `RATE_LIMITED`                                                                              | Client or provider rate limit exceeded (`Retry-After` header included)             |
| `503` | `NOT_CONFIGURED` / `PREVIEW_DELIVERY_DISABLED` / `PROVIDER_TIMEOUT` / `SERVICE_UNAVAILABLE` | Unconfigured credentials, Preview guard, or temporary email provider outage        |

---

## 8. Local & Authorized Manual Integration Testing

### Automated Unit & Security Suite (Zero Real Emails Sent)

```bash
npm run test:projects
```

Runs `tests/contact.test.ts` and `tests/contact-backend.test.ts` using mocked providers across all 25+ security, validation, idempotency, rate-limit, timeout, and template scenarios.

### Manual Live Delivery Test (Owner-Authorized Mailbox Only)

1. Create `.env.local` (never commit) with `RESEND_API_KEY`, verified `CONTACT_FROM_EMAIL`, and your test inbox in `CONTACT_TO_EMAIL`.
2. Start the local server: `npm run dev -- -p 3002`.
3. Open `http://localhost:3002/contact`, submit a real test inquiry across one of the four categories, and verify:
   - UI transitions to `"Thanks for reaching out."` with a generated `INQ-YYYYMMDD-XXXXXX` reference.
   - Administrator inbox receives the formatted HTML + plain-text email with `Reply-To` pointing to the visitor email.
   - Resend Dashboard shows `200` accepted status and `Idempotency-Key` header.

---

## 9. Vercel Deployment & Credential Rotation

- **Environment separation in Vercel Project Settings -> Environment Variables:**
  - **Production:** Set `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`, `CONTACT_ALLOWED_ORIGIN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, and a random 32+ char `CONTACT_IDENTIFIER_SALT`.
  - **Preview:** Keep `CONTACT_ALLOW_PREVIEW_DELIVERY=false` (default) so PR preview deployments never send unintended real client emails.
  - **Development:** Leave live production keys out of shared repos; use local `.env.local` only during authorized tests.
- **Credential rotation:** Rotate `RESEND_API_KEY` immediately if leaked by creating a new restricted key in Resend, updating Vercel Production env vars, redeploying, and revoking the old key. Rotate `CONTACT_IDENTIFIER_SALT` periodically if desired (ephemeral rate-limit buckets expire within 1 hour).

---

## 10. Privacy & Data Minimization

- No permanent inquiry database is used — inquiries flow directly to transactional email solely to respond to the visitor.
- Client IP addresses and acknowledgement recipient emails are HMAC-hashed with `CONTACT_IDENTIFIER_SALT` before touching rate-limit keys and expire automatically (`60s` / `3600s`).
- Structured logs never record visitor email addresses, message contents, raw IP addresses, or API credentials.
- External services involved when configured: **Resend** (transactional email delivery), **Upstash Redis** (temporary rate-limit/idempotency keys), and optional **Cloudflare Turnstile** (bot verification).

---

## 11. Troubleshooting

- **`503 NOT_CONFIGURED`**: Verify `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, and `CONTACT_TO_EMAIL` are set and validly formatted in `.env.local` / Vercel.
- **`503 PREVIEW_DELIVERY_DISABLED`**: Expected on Vercel Preview deployments; set `CONTACT_ALLOW_PREVIEW_DELIVERY=true` ONLY with a non-production test inbox if intentionally testing on Preview.
- **`403 FORBIDDEN_ORIGIN`**: Add your exact production domain(s) (with `https://` and no trailing slash) to `CONTACT_ALLOWED_ORIGIN`.
- **`503 SERVICE_UNAVAILABLE` with live key**: Check Resend Logs for unverified domain (`403`) or restricted key permissions.
