import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { resolveAnalyticsConfig } from "@/config/analytics";
import { PORTFOLIO_ANALYTICS_EVENTS, sanitizeAnalyticsEvent } from "@/lib/analytics/events";
import {
  FORBIDDEN_OVERRIDE_KEYS,
  generateInquiryReference,
  generateRequestId,
} from "@/lib/contact/backend/security";
import { buildContentSecurityPolicy, buildSecurityHeaders } from "@/lib/security/headers";

const ROOT = process.cwd();

test("Production CSP enforces restrictive defaults with zero wildcards and zero unsafe-eval", () => {
  const prodCsp = buildContentSecurityPolicy({
    NODE_ENV: "production",
    NEXT_PUBLIC_SITE_URL: "https://sumitthakur.dev",
  });

  assert.match(prodCsp, /default-src 'self'/);
  assert.match(prodCsp, /frame-ancestors 'none'/);
  assert.match(prodCsp, /object-src 'none'/);
  assert.match(prodCsp, /base-uri 'self'/);
  assert.match(prodCsp, /form-action 'self'/);
  assert.match(prodCsp, /frame-src 'none'/);
  assert.match(prodCsp, /upgrade-insecure-requests/);
  assert.doesNotMatch(prodCsp, /'unsafe-eval'/);
  assert.doesNotMatch(prodCsp, /\*/);
  assert.doesNotMatch(prodCsp, /challenges\.cloudflare\.com/);
  assert.doesNotMatch(prodCsp, /vercel-scripts\.com/);

  // Optional Turnstile & Vercel Analytics origins are added strictly when explicitly configured
  const withIntegrations = buildContentSecurityPolicy({
    NODE_ENV: "production",
    VERCEL_ENV: "production",
    NEXT_PUBLIC_SITE_URL: "https://sumitthakur.dev",
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: "0x4AAAAAAA_demo_key",
    NEXT_PUBLIC_ENABLE_ANALYTICS: "true",
  });
  assert.match(withIntegrations, /https:\/\/challenges\.cloudflare\.com/);
  assert.match(withIntegrations, /https:\/\/va\.vercel-scripts\.com/);
  assert.match(withIntegrations, /https:\/\/vitals\.vercel-insights\.com/);
});

test("Security headers gate HSTS strictly behind explicit ENABLE_HSTS + HTTPS production origin and support CSP Report-Only", () => {
  const defaultProd = buildSecurityHeaders({
    NODE_ENV: "production",
    NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  });
  const headerMap = new Map(defaultProd.map((h) => [h.key, h.value]));

  assert.equal(headerMap.get("X-Content-Type-Options"), "nosniff");
  assert.equal(headerMap.get("X-Frame-Options"), "DENY");
  assert.equal(headerMap.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.match(headerMap.get("Permissions-Policy") ?? "", /camera=\(\)/);
  assert.match(headerMap.get("Permissions-Policy") ?? "", /microphone=\(\)/);
  assert.equal(headerMap.get("Cross-Origin-Opener-Policy"), "same-origin");
  assert.equal(headerMap.has("Strict-Transport-Security"), false);
  assert.equal(headerMap.has("Content-Security-Policy"), true);

  const reportOnlyHsts = buildSecurityHeaders({
    NODE_ENV: "production",
    NEXT_PUBLIC_SITE_URL: "https://sumitthakur.dev",
    ENABLE_HSTS: "true",
    CSP_REPORT_ONLY: "true",
  });
  const roMap = new Map(reportOnlyHsts.map((h) => [h.key, h.value]));
  assert.equal(roMap.get("Strict-Transport-Security"), "max-age=31536000");
  assert.equal(roMap.has("Content-Security-Policy-Report-Only"), true);
  assert.equal(roMap.has("Content-Security-Policy"), false);
});

test("Analytics activation policy defaults strictly to disabled across dev, preview, and unapproved production", () => {
  const devCfg = resolveAnalyticsConfig({
    nodeEnv: "development",
    enableAnalytics: "true",
    enableSpeedInsights: "true",
  });
  assert.equal(devCfg.analyticsEnabled, false);
  assert.equal(devCfg.speedInsightsEnabled, false);

  const previewCfg = resolveAnalyticsConfig({
    nodeEnv: "production",
    vercelEnv: "preview",
    enableAnalytics: "true",
    enableSpeedInsights: "true",
  });
  assert.equal(previewCfg.analyticsEnabled, false);
  assert.equal(previewCfg.speedInsightsEnabled, false);

  const localBuild = resolveAnalyticsConfig({
    nodeEnv: "production",
    enableAnalytics: "true",
    enableSpeedInsights: "true",
  });
  assert.equal(localBuild.analyticsEnabled, false);
  assert.equal(localBuild.speedInsightsEnabled, false);

  const prodDefault = resolveAnalyticsConfig({
    nodeEnv: "production",
    vercelEnv: "production",
  });
  assert.equal(prodDefault.analyticsEnabled, false);
  assert.equal(prodDefault.speedInsightsEnabled, false);

  const prodApproved = resolveAnalyticsConfig({
    nodeEnv: "production",
    vercelEnv: "production",
    enableAnalytics: "true",
    enableSpeedInsights: "true",
  });
  assert.equal(prodApproved.analyticsEnabled, true);
  assert.equal(prodApproved.speedInsightsEnabled, true);
});

test("Analytics event sanitizer allows only the 10 approved events and strips PII, emails, phones, and URLs", () => {
  assert.equal(PORTFOLIO_ANALYTICS_EVENTS.length, 10);

  // Unknown event rejected completely
  assert.equal(sanitizeAnalyticsEvent("arbitrary_hover_track", { source: "hero" }), null);

  // Valid event preserves whitelisted metadata while stripping disallowed keys & PII values
  const cleaned = sanitizeAnalyticsEvent("contact_submitted", {
    inquiryType: "project",
    source: "user@example.com", // email -> stripped
    category: "+91 98765 43210", // phone -> stripped
    projectSlug: "https://evil.test?secret=1", // URL/query -> stripped
    email: "visitor@example.com", // disallowed key -> stripped
    message: "Confidential message body", // disallowed key -> stripped
  });

  assert.ok(cleaned);
  assert.equal(cleaned.name, "contact_submitted");
  assert.deepEqual(cleaned.properties, { inquiryType: "project" });
});

test("Contact backend security generates cryptographic inquiry & request IDs and blocks template/header override keys", () => {
  const refA = generateInquiryReference(new Date("2026-12-20T00:00:00Z"));
  const refB = generateInquiryReference(new Date("2026-12-20T00:00:00Z"));
  assert.match(refA, /^INQ-20261220-[0-9A-F]{8}$/);
  assert.notEqual(refA, refB);

  const reqA = generateRequestId();
  const reqB = generateRequestId();
  assert.match(reqA, /^req_[0-9a-f]{16}$/);
  assert.notEqual(reqA, reqB);

  const keys = new Set<string>(FORBIDDEN_OVERRIDE_KEYS);
  for (const key of [
    "to",
    "from",
    "cc",
    "bcc",
    "html",
    "text",
    "template",
    "attachments",
    "headers",
  ]) {
    assert.ok(keys.has(key), `Expected FORBIDDEN_OVERRIDE_KEYS to include "${key}"`);
  }
});

test("Privacy route, global error boundary, security.txt, health route, and .env.example hygiene exist on disk", () => {
  const privacyPage = fs.readFileSync(path.join(ROOT, "src/app/privacy/page.tsx"), "utf8");
  const footerCopyright = fs.readFileSync(
    path.join(ROOT, "src/components/footer/FooterCopyright.tsx"),
    "utf8"
  );
  const contactForm = fs.readFileSync(
    path.join(ROOT, "src/components/contact/ContactForm.tsx"),
    "utf8"
  );
  const globalError = fs.readFileSync(path.join(ROOT, "src/app/global-error.tsx"), "utf8");
  const routeError = fs.readFileSync(path.join(ROOT, "src/app/error.tsx"), "utf8");
  const securityTxt = fs.readFileSync(
    path.join(ROOT, "src/app/.well-known/security.txt/route.ts"),
    "utf8"
  );
  const healthRoute = fs.readFileSync(path.join(ROOT, "src/app/api/health/route.ts"), "utf8");
  const envExample = fs.readFileSync(path.join(ROOT, ".env.example"), "utf8");
  const gitignore = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8");

  assert.match(privacyPage, /canonicalPath:\s*"\/privacy"/);
  assert.match(footerCopyright, /href="\/privacy"/);
  assert.match(contactForm, /href="\/privacy"/);
  assert.match(globalError, /MAX_RETRIES/);
  assert.match(routeError, /MAX_RETRIES/);
  assert.match(securityTxt, /Preferred-Languages:\s*en/);
  assert.doesNotMatch(healthRoute, /process\.env/);
  assert.match(gitignore, /^\.env\*$/m);
  assert.match(gitignore, /^\/\.content-check-dist\/$/m);
  // Ensure .env.example never contains real secret values
  assert.doesNotMatch(envExample, /RESEND_API_KEY=.+/);
  assert.doesNotMatch(envExample, /UPSTASH_REDIS_REST_TOKEN=.+/);
  assert.doesNotMatch(envExample, /TURNSTILE_SECRET_KEY=.+/);
});

test("Contact and content Zod v4 schemas enforce jitless mode for strict CSP without unsafe-eval", async () => {
  const contactSchemaSrc = fs.readFileSync(path.join(ROOT, "src/lib/contact/schema.ts"), "utf8");
  const contentSchemaSrc = fs.readFileSync(path.join(ROOT, "src/lib/content/schemas.ts"), "utf8");
  assert.match(contactSchemaSrc, /z\.config\(\{\s*jitless:\s*true\s*\}\)/);
  assert.match(contentSchemaSrc, /z\.config\(\{\s*jitless:\s*true\s*\}\)/);

  const { z } = await import("zod");
  await import("@/lib/contact/schema");
  assert.equal(z.config().jitless, true);
});
