import { isProductionOriginConfigured } from "../site-origin";

export interface SecurityHeaderEntry {
  readonly key: string;
  readonly value: string;
}

export interface SecurityHeadersEnv {
  readonly NODE_ENV?: string;
  readonly VERCEL_ENV?: string;
  readonly VERCEL_TARGET_ENV?: string;
  readonly NEXT_PUBLIC_SITE_URL?: string;
  readonly NEXT_PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly NEXT_PUBLIC_ENABLE_ANALYTICS?: string;
  readonly NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS?: string;
  readonly ENABLE_HSTS?: string;
  readonly CSP_REPORT_ONLY?: string;
}

function isEnabled(value: string | undefined): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}

/**
 * Builds a restrictive, static-caching-compatible Content Security Policy (Phase 10.1 Sections 05–08).
 *
 * Design rationale:
 * - All 33 portfolio routes rely on Next.js Static / SSG / ISR caching. Per-request nonces
 *   would force dynamic SSR on every route, degrading edge caching and TTFB.
 * - `'unsafe-eval'` is strictly prohibited in production builds (permitted only in Next.js dev HMR).
 * - `'unsafe-inline'` in `script-src` is documented for Next.js static hydration chunks and the
 *   synchronous preloader boot script; `'unsafe-inline'` in `style-src` is documented for GSAP
 *   runtime inline transforms and CSS custom property transitions.
 * - Zero wildcard hosts (`*`): optional Cloudflare Turnstile and Vercel Analytics endpoints are
 *   added strictly when their corresponding explicit configuration flags are enabled.
 */
export function buildContentSecurityPolicy(env: SecurityHeadersEnv = process.env): string {
  const isDev = env.NODE_ENV !== "production";
  const hasTurnstile = Boolean(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim());
  const hasAnalytics =
    !isDev &&
    env.VERCEL_ENV === "production" &&
    (!env.VERCEL_TARGET_ENV || env.VERCEL_TARGET_ENV === "production") &&
    (isEnabled(env.NEXT_PUBLIC_ENABLE_ANALYTICS) ||
      isEnabled(env.NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS));
  const hasHttpsProductionOrigin =
    !isDev && isProductionOriginConfigured(env.NEXT_PUBLIC_SITE_URL ?? "");

  const scriptSrc = ["'self'", "'unsafe-inline'"];
  if (isDev) {
    scriptSrc.push("'unsafe-eval'");
  }
  if (hasTurnstile) {
    scriptSrc.push("https://challenges.cloudflare.com");
  }
  if (hasAnalytics) {
    scriptSrc.push("https://va.vercel-scripts.com");
  }

  const connectSrc = ["'self'"];
  if (isDev) {
    connectSrc.push("ws:", "wss:");
  }
  if (hasTurnstile) {
    connectSrc.push("https://challenges.cloudflare.com");
  }
  if (hasAnalytics) {
    connectSrc.push("https://vitals.vercel-insights.com");
  }

  const frameSrc = hasTurnstile ? ["https://challenges.cloudflare.com"] : ["'none'"];

  const directives: string[] = [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    `script-src ${scriptSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src ${connectSrc.join(" ")}`,
    `frame-src ${frameSrc.join(" ")}`,
    "worker-src 'self' blob:",
    "media-src 'self'",
  ];

  if (hasHttpsProductionOrigin) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

/**
 * Returns the complete set of proportionate HTTP response security headers applied across `/:path*`.
 *
 * - HSTS (`Strict-Transport-Security`) is emitted strictly when `ENABLE_HSTS=true` AND
 *   `NEXT_PUBLIC_SITE_URL` is configured to a verified HTTPS production origin, avoiding premature
 *   `includeSubDomains` or `preload` lock-in before DNS verification.
 */
export function buildSecurityHeaders(
  env: SecurityHeadersEnv = process.env
): readonly SecurityHeaderEntry[] {
  const cspHeaderKey = isEnabled(env.CSP_REPORT_ONLY)
    ? "Content-Security-Policy-Report-Only"
    : "Content-Security-Policy";

  const headers: SecurityHeaderEntry[] = [
    {
      key: cspHeaderKey,
      value: buildContentSecurityPolicy(env),
    },
    {
      key: "X-Content-Type-Options",
      value: "nosniff",
    },
    {
      key: "X-Frame-Options",
      value: "DENY",
    },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()",
    },
    {
      key: "Cross-Origin-Opener-Policy",
      value: "same-origin",
    },
    {
      key: "Cross-Origin-Resource-Policy",
      value: "same-origin",
    },
  ];

  const shouldSendHsts =
    env.NODE_ENV === "production" &&
    (!env.VERCEL_ENV || env.VERCEL_ENV === "production") &&
    (!env.VERCEL_TARGET_ENV || env.VERCEL_TARGET_ENV === "production") &&
    isEnabled(env.ENABLE_HSTS) &&
    isProductionOriginConfigured(env.NEXT_PUBLIC_SITE_URL ?? "");

  if (shouldSendHsts) {
    headers.push({
      key: "Strict-Transport-Security",
      value: "max-age=31536000",
    });
  }

  return headers;
}
