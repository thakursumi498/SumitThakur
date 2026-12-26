import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContactBackendEnv, type ContactBackendEnv } from "@/lib/contact/backend/config";
import {
  renderAdminInquiryEmail,
  renderVisitorAcknowledgementEmail,
} from "@/lib/contact/backend/emailTemplates";
import { MemoryIdempotencyStore } from "@/lib/contact/backend/idempotency";
import type { ContactOperationalLogEntry } from "@/lib/contact/backend/logger";
import { MemoryRateLimitStore, UpstashRateLimitStore } from "@/lib/contact/backend/rateLimit";
import type {
  EmailDeliveryProvider,
  EmailSendResult,
  OutboundEmailMessage,
} from "@/lib/contact/backend/resendClient";
import { processContactSubmission } from "@/lib/contact/backend/service";
import { ContactInquirySchema } from "@/lib/contact/schema";

function makeConfiguredEnv(overrides: Partial<ContactBackendEnv> = {}): ContactBackendEnv {
  return {
    ...loadContactBackendEnv({
      NODE_ENV: "production",
      RESEND_API_KEY: "re_test_mock_key_never_sent",
      CONTACT_FROM_EMAIL: "Sumit Thakur Portfolio <contact@sumitthakur.example>",
      CONTACT_TO_EMAIL: "owner@sumitthakur.example",
      CONTACT_ALLOWED_ORIGIN: "https://sumitthakur.example",
      CONTACT_ALLOW_LOCAL_DELIVERY: "true",
      CONTACT_AUTOREPLY_ENABLED: "false",
      CONTACT_RATE_LIMIT_ENABLED: "true",
      CONTACT_RATE_LIMIT_PER_MINUTE: "3",
      CONTACT_RATE_LIMIT_PER_HOUR: "10",
      CONTACT_IDENTIFIER_SALT: "unit-test-salt",
    }),
    ...overrides,
  };
}

function makeRequest(
  body: unknown,
  options: {
    origin?: string | null;
    contentType?: string | null;
    ip?: string;
    secFetchSite?: string;
    rawText?: string;
  } = {}
): Request {
  const headers = new Headers();
  if (options.contentType !== null) {
    headers.set("content-type", options.contentType ?? "application/json");
  }
  if (options.origin !== null) {
    headers.set("origin", options.origin ?? "https://sumitthakur.example");
  }
  headers.set("host", "sumitthakur.example");
  headers.set("x-vercel-forwarded-for", options.ip ?? "203.0.113.42");
  if (options.secFetchSite) {
    headers.set("sec-fetch-site", options.secFetchSite);
  }

  return new Request("https://sumitthakur.example/api/contact", {
    method: "POST",
    headers,
    body: options.rawText !== undefined ? options.rawText : JSON.stringify(body),
  });
}

function makeMockProvider(
  handler?: (
    msg: OutboundEmailMessage,
    opts?: { idempotencyKey?: string; timeoutMs?: number }
  ) => Promise<EmailSendResult>
): {
  provider: EmailDeliveryProvider;
  sent: Array<{ message: OutboundEmailMessage; idempotencyKey?: string }>;
} {
  const sent: Array<{ message: OutboundEmailMessage; idempotencyKey?: string }> = [];
  const provider: EmailDeliveryProvider = {
    async sendEmail(message, opts) {
      sent.push({ message, idempotencyKey: opts?.idempotencyKey });
      if (handler) {
        return handler(message, opts);
      }
      return { accepted: true, providerId: `re_mock_${sent.length}` };
    },
  };
  return { provider, sent };
}

const VALID_PROJECT_BODY = {
  inquiryType: "project",
  name: "Aarav Sharma",
  email: "aarav@acme.example",
  organization: "Acme Digital",
  services: ["website-development", "ai-automation"],
  budget: "50k-100k",
  timeline: "1-3-months",
  websiteUrl: "acme.example",
  message: "We are looking to redesign our web platform and integrate AI workflows.",
  submissionId: "sub_valid_project_000001",
};

const VALID_JOB_BODY = {
  inquiryType: "job",
  name: "Meera Nair",
  email: "meera@techcorp.example",
  company: "TechCorp India",
  roleTitle: "Full-Stack Software Engineer",
  employmentType: "full-time",
  workArrangement: "hybrid",
  jobUrl: "https://techcorp.example/careers/se-1",
  message: "We would love to discuss an engineering opportunity on our product team.",
  submissionId: "sub_valid_job_0000000001",
};

const VALID_COLLAB_BODY = {
  inquiryType: "collaboration",
  name: "Elena Rostova",
  email: "elena@studio.example",
  organization: "Studio North",
  collaborationType: "agency-partnership",
  portfolioUrl: "https://studio.example",
  message: "Interested in partnering on interactive web builds for upcoming launches.",
  submissionId: "sub_valid_collab_0000001",
};

const VALID_GENERAL_BODY = {
  inquiryType: "general",
  name: "Rohan Verma",
  email: "rohan@domain.example",
  subject: "Architecture question",
  message: "Loved the GSAP & Lenis choreography across your case studies.",
  submissionId: "sub_valid_general_000001",
};

describe("Phase 7.3 Contact Backend: All 4 Inquiry Types & Safe Email Templates", () => {
  it("accepts valid project, job, collaboration, and general inquiries with server-controlled From/To and Reply-To", async () => {
    const cases = [
      { body: VALID_PROJECT_BODY, subject: "[Portfolio] New project inquiry" },
      { body: VALID_JOB_BODY, subject: "[Portfolio] New job opportunity" },
      { body: VALID_COLLAB_BODY, subject: "[Portfolio] New collaboration inquiry" },
      { body: VALID_GENERAL_BODY, subject: "[Portfolio] New general inquiry" },
    ];

    for (const testCase of cases) {
      const { provider, sent } = makeMockProvider();
      const logs: ContactOperationalLogEntry[] = [];
      const res = await processContactSubmission(makeRequest(testCase.body), {
        env: makeConfiguredEnv(),
        rateLimitStore: new MemoryRateLimitStore(),
        idempotencyStore: new MemoryIdempotencyStore(),
        emailProvider: provider,
        logger: (entry) => logs.push(entry),
      });

      assert.equal(res.status, 200);
      assert.equal(res.body.success, true);
      assert.ok(res.body.inquiryId?.startsWith("INQ-"));
      assert.equal(res.headers["Cache-Control"], "no-store, no-cache, must-revalidate, max-age=0");
      assert.equal(sent.length, 1);

      const email = sent[0]!.message;
      assert.equal(email.from, "Sumit Thakur Portfolio <contact@sumitthakur.example>");
      assert.equal(email.to, "owner@sumitthakur.example");
      assert.equal(email.replyTo, testCase.body.email);
      assert.equal(email.subject, testCase.subject);
      assert.ok(email.html.includes("New Portfolio Inquiry"));
      assert.ok(email.text.includes(res.body.inquiryId!));
      assert.equal(email.html.includes("undefined"), false);
      assert.equal(email.text.includes("undefined"), false);

      // Privacy audit: operational log NEVER contains PII, message body, IP, or API key
      const serializedLog = JSON.stringify(logs);
      assert.equal(serializedLog.includes(testCase.body.email), false);
      assert.equal(serializedLog.includes(testCase.body.message), false);
      assert.equal(serializedLog.includes("203.0.113.42"), false);
      assert.equal(serializedLog.includes("re_test_mock_key"), false);
    }
  });

  it("escapes HTML/script injection attempts safely in rendered HTML emails and omits empty optional fields", () => {
    const parsed = ContactInquirySchema.parse({
      inquiryType: "general",
      name: "Alex O'Neil",
      email: "alex@example.com",
      subject: "",
      message: 'Hello <script>alert("xss")</script> & <img src=x onerror=alert(1)>\nLine two.',
    });

    const rendered = renderAdminInquiryEmail({
      inquiryId: "INQ-20261219-ABCDEF",
      payload: parsed,
      submittedAt: new Date("2026-12-19T06:00:00Z"),
    });

    assert.equal(rendered.html.includes("<script>"), false);
    assert.equal(rendered.html.includes("<img "), false);
    assert.ok(rendered.html.includes("&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;"));
    assert.ok(rendered.html.includes("Line two."));
    assert.ok(rendered.html.includes("<br />"));
    assert.equal(rendered.html.includes("Subject</td>"), false);
  });

  it("renders fixed visitor acknowledgement without echoing user messages or links", () => {
    const ack = renderVisitorAcknowledgementEmail({
      inquiryId: "INQ-20261219-XYZ123",
      senderName: "Aarav\r\nBcc: victim@evil.example",
    });
    assert.equal(ack.subject, "Thanks for getting in touch — Sumit Thakur");
    assert.equal(/[\r\n]/.test(ack.subject), false);
    assert.ok(ack.html.includes("INQ-20261219-XYZ123"));
    assert.ok(ack.text.includes("Your inquiry has been submitted successfully."));
  });
});

describe("Phase 7.3 Contact Backend: Validation, Security & Abuse Prevention", () => {
  it("rejects malformed JSON, unsupported content type, oversized payloads, invalid origin, and cross-site fetches", async () => {
    const env = makeConfiguredEnv();
    const { provider, sent } = makeMockProvider();
    const sharedDeps = {
      env,
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: new MemoryIdempotencyStore(),
      emailProvider: provider,
      logger: () => {},
    };

    // Unsupported Content-Type
    const badCt = await processContactSubmission(
      makeRequest(VALID_GENERAL_BODY, { contentType: "text/plain" }),
      sharedDeps
    );
    assert.equal(badCt.status, 400);
    assert.equal(badCt.body.code, "UNSUPPORTED_CONTENT_TYPE");

    // Malformed JSON
    const badJson = await processContactSubmission(
      makeRequest(null, { rawText: "{not-json" }),
      sharedDeps
    );
    assert.equal(badJson.status, 400);
    assert.equal(badJson.body.code, "MALFORMED_JSON");

    // Oversized payload (> 16 KB)
    const huge = await processContactSubmission(
      makeRequest(null, { rawText: JSON.stringify({ message: "x".repeat(20_000) }) }),
      sharedDeps
    );
    assert.equal(huge.status, 413);
    assert.equal(huge.body.code, "PAYLOAD_TOO_LARGE");

    // Disallowed browser Origin
    const badOrigin = await processContactSubmission(
      makeRequest(VALID_GENERAL_BODY, { origin: "https://attacker.evil" }),
      sharedDeps
    );
    assert.equal(badOrigin.status, 403);
    assert.equal(badOrigin.body.code, "FORBIDDEN_ORIGIN");

    // Cross-site fetch metadata
    const crossSite = await processContactSubmission(
      makeRequest(VALID_GENERAL_BODY, { secFetchSite: "cross-site" }),
      sharedDeps
    );
    assert.equal(crossSite.status, 403);

    assert.equal(sent.length, 0);
  });

  it("blocks invalid email, bad inquiry type, missing required fields, header injection, unsafe URLs, recipient overrides, and honeypot", async () => {
    const env = makeConfiguredEnv({ rateLimitEnabled: false });
    const { provider, sent } = makeMockProvider();
    const deps = {
      env,
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: new MemoryIdempotencyStore(),
      emailProvider: provider,
      logger: () => {},
    };

    // Invalid email & missing fields
    const badFields = await processContactSubmission(
      makeRequest({ inquiryType: "project", name: "", email: "invalid-email", message: "hi" }),
      deps
    );
    assert.equal(badFields.status, 422);
    assert.equal(badFields.body.code, "VALIDATION_ERROR");
    assert.ok(badFields.body.fieldErrors?.name);
    assert.ok(badFields.body.fieldErrors?.email);
    assert.ok(badFields.body.fieldErrors?.message);

    // Invalid inquiry category
    const badCategory = await processContactSubmission(
      makeRequest({
        inquiryType: "sales-spam",
        name: "Test",
        email: "test@example.com",
        message: "Valid length test message.",
      }),
      deps
    );
    assert.equal(badCategory.status, 422);

    // Email header CRLF injection attempt
    const headerInj = await processContactSubmission(
      makeRequest({
        ...VALID_GENERAL_BODY,
        subject: "Hello\r\nBcc: stolen@attacker.evil",
      }),
      deps
    );
    assert.equal(headerInj.status, 422);
    assert.ok(headerInj.body.fieldErrors?.subject);

    // Unsafe URL protocol
    const unsafeUrl = await processContactSubmission(
      makeRequest({
        ...VALID_PROJECT_BODY,
        websiteUrl: "javascript:alert(document.cookie)",
      }),
      deps
    );
    assert.equal(unsafeUrl.status, 422);
    assert.ok(unsafeUrl.body.fieldErrors?.websiteUrl);

    // Arbitrary recipient/sender override attempt
    const overrideAttempt = await processContactSubmission(
      makeRequest({
        ...VALID_GENERAL_BODY,
        to: "victim@external.evil",
        from: "ceo@bank.evil",
      }),
      deps
    );
    assert.equal(overrideAttempt.status, 400);
    assert.equal(overrideAttempt.body.code, "REQUEST_REJECTED");

    // Honeypot filled by bot — rejected cleanly without revealing detection logic
    const honeypot = await processContactSubmission(
      makeRequest({
        ...VALID_GENERAL_BODY,
        companyWebsiteConfirm: "https://bot-filled.example",
      }),
      deps
    );
    assert.equal(honeypot.status, 400);
    assert.equal(honeypot.body.code, "REQUEST_REJECTED");
    assert.equal(honeypot.body.message.toLowerCase().includes("honeypot"), false);

    assert.equal(sent.length, 0);
  });

  it("enforces rate limits (429 + Retry-After) and uses an atomic Upstash transaction", async () => {
    const rateStore = new MemoryRateLimitStore();
    const { provider } = makeMockProvider();
    const env = makeConfiguredEnv({ rateLimitPerMinute: 2, rateLimitPerHour: 10 });

    const req1 = await processContactSubmission(
      makeRequest({ ...VALID_GENERAL_BODY, submissionId: "sub_rl_test_000000000001" }),
      {
        env,
        rateLimitStore: rateStore,
        idempotencyStore: new MemoryIdempotencyStore(),
        emailProvider: provider,
        logger: () => {},
      }
    );
    const req2 = await processContactSubmission(
      makeRequest({ ...VALID_GENERAL_BODY, submissionId: "sub_rl_test_000000000002" }),
      {
        env,
        rateLimitStore: rateStore,
        idempotencyStore: new MemoryIdempotencyStore(),
        emailProvider: provider,
        logger: () => {},
      }
    );
    const req3 = await processContactSubmission(
      makeRequest({ ...VALID_GENERAL_BODY, submissionId: "sub_rl_test_000000000003" }),
      {
        env,
        rateLimitStore: rateStore,
        idempotencyStore: new MemoryIdempotencyStore(),
        emailProvider: provider,
        logger: () => {},
      }
    );

    assert.equal(req1.status, 200);
    assert.equal(req2.status, 200);
    assert.equal(req3.status, 429);
    assert.equal(req3.body.code, "RATE_LIMITED");
    assert.ok(Number(req3.headers["Retry-After"]) >= 1);

    // Upstash REST adapter parsing check
    const upstash = new UpstashRateLimitStore({
      url: "https://mock-redis.upstash.io",
      token: "mock_token",
      fetchFn: async (input, init) => {
        assert.equal(input, "https://mock-redis.upstash.io/multi-exec");
        assert.deepEqual(JSON.parse(String(init?.body)), [
          ["INCR", "contact:rl:min:abc"],
          ["EXPIRE", "contact:rl:min:abc", "60", "NX"],
          ["TTL", "contact:rl:min:abc"],
        ]);
        return Response.json([{ result: 4 }, { result: 0 }, { result: 42 }]);
      },
    });
    const upstashRes = await upstash.incrementWindow("contact:rl:min:abc", 60);
    assert.equal(upstashRes.count, 4);
    assert.equal(upstashRes.ttlSeconds, 42);
  });

  it("blocks provider calls without local opt-in or an available protected Vercel rate limiter", async () => {
    const { provider, sent } = makeMockProvider();
    const production = makeConfiguredEnv({
      vercelEnv: "production",
      siteUrl: "https://sumitthakur.example",
      upstashRedisUrl: "https://mock-redis.upstash.io",
      upstashRedisToken: "fixture_token",
      identifierSalt: "fixture-salt-only-for-backend-unit-tests",
      rateLimitFailClosed: true,
    });
    const unavailableStore = new UpstashRateLimitStore({
      url: production.upstashRedisUrl!,
      token: production.upstashRedisToken!,
      fetchFn: async () => Response.json([{ result: 1 }, { error: "unavailable" }, { result: -1 }]),
    });
    const deps = { emailProvider: provider, logger: () => {} };

    for (const env of [
      makeConfiguredEnv({ allowLocalDelivery: false }),
      { ...production, upstashRedisToken: null },
      { ...production, rateLimitFailClosed: false },
      { ...production, rateLimitEnabled: false },
    ]) {
      const result = await processContactSubmission(makeRequest(VALID_GENERAL_BODY), {
        ...deps,
        env,
      });
      assert.equal(result.status, 503);
      assert.equal(result.body.code, "NOT_CONFIGURED");
    }

    const outage = await processContactSubmission(makeRequest(VALID_GENERAL_BODY), {
      ...deps,
      env: production,
      rateLimitStore: unavailableStore,
    });
    assert.equal(outage.status, 503);
    assert.equal(outage.body.code, "SERVICE_UNAVAILABLE");
    assert.equal(outage.headers["Retry-After"], "60");
    assert.equal(sent.length, 0);
  });

  it("deduplicates repeated submission IDs, rejects ID reuse with different payload, and guards concurrent duplicates", async () => {
    const idemStore = new MemoryIdempotencyStore();
    const env = makeConfiguredEnv({ rateLimitEnabled: false });

    // Sequential duplicate replay -> only 1 email sent, same inquiryId returned
    const { provider, sent } = makeMockProvider();
    const first = await processContactSubmission(makeRequest(VALID_PROJECT_BODY), {
      env,
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: idemStore,
      emailProvider: provider,
      logger: () => {},
    });
    const second = await processContactSubmission(makeRequest(VALID_PROJECT_BODY), {
      env,
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: idemStore,
      emailProvider: provider,
      logger: () => {},
    });
    assert.equal(first.status, 200);
    assert.equal(second.status, 200);
    assert.equal(second.body.inquiryId, first.body.inquiryId);
    assert.equal(sent.length, 1);

    // Reusing same submissionId with DIFFERENT payload -> 409 IDEMPOTENCY_CONFLICT
    const conflict = await processContactSubmission(
      makeRequest({ ...VALID_PROJECT_BODY, message: "Completely different payload content!" }),
      {
        env,
        rateLimitStore: new MemoryRateLimitStore(),
        idempotencyStore: idemStore,
        emailProvider: provider,
        logger: () => {},
      }
    );
    assert.equal(conflict.status, 409);
    assert.equal(conflict.body.code, "IDEMPOTENCY_CONFLICT");

    // Concurrent duplicate submission -> only 1 calls provider, concurrent peer gets 409 DUPLICATE_IN_PROGRESS
    const concurrentIdemStore = new MemoryIdempotencyStore();
    const { provider: slowProvider, sent: slowSent } = makeMockProvider(async () => {
      await new Promise((r) => setTimeout(r, 35));
      return { accepted: true, providerId: "re_slow_1" };
    });

    const [c1, c2] = await Promise.all([
      processContactSubmission(makeRequest(VALID_JOB_BODY), {
        env,
        rateLimitStore: new MemoryRateLimitStore(),
        idempotencyStore: concurrentIdemStore,
        emailProvider: slowProvider,
        logger: () => {},
      }),
      processContactSubmission(makeRequest(VALID_JOB_BODY), {
        env,
        rateLimitStore: new MemoryRateLimitStore(),
        idempotencyStore: concurrentIdemStore,
        emailProvider: slowProvider,
        logger: () => {},
      }),
    ]);

    const statuses = [c1.status, c2.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [200, 409]);
    assert.equal(slowSent.length, 1);
  });

  it("handles missing credentials, preview guard, provider errors, timeouts, Turnstile, and optional acknowledgement failure safely", async () => {
    // 1. Missing credentials -> 503 NOT_CONFIGURED
    const unconfigured = await processContactSubmission(makeRequest(VALID_GENERAL_BODY), {
      env: makeConfiguredEnv({ resendApiKey: null }),
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: new MemoryIdempotencyStore(),
      logger: () => {},
    });
    assert.equal(unconfigured.status, 503);
    assert.equal(unconfigured.body.code, "NOT_CONFIGURED");

    // 2. Vercel Preview deployment protection -> 503 PREVIEW_DELIVERY_DISABLED
    const preview = await processContactSubmission(makeRequest(VALID_GENERAL_BODY), {
      env: makeConfiguredEnv({ vercelEnv: "preview", allowPreviewDelivery: false }),
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: new MemoryIdempotencyStore(),
      logger: () => {},
    });
    assert.equal(preview.status, 503);
    assert.equal(preview.body.code, "PREVIEW_DELIVERY_DISABLED");

    // 3. Permanent provider error -> NOT retried, lock released for future retry
    const idemStore = new MemoryIdempotencyStore();
    const { provider: failProvider, sent: failCalls } = makeMockProvider(async () => ({
      accepted: false,
      category: "configuration_error",
      retryable: false,
    }));
    const failed = await processContactSubmission(makeRequest(VALID_GENERAL_BODY), {
      env: makeConfiguredEnv({ rateLimitEnabled: false }),
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: idemStore,
      emailProvider: failProvider,
      logger: () => {},
      retryDelayMs: 0,
    });
    assert.equal(failed.status, 503);
    assert.equal(failCalls.length, 1);

    // 4. Provider timeout -> retried once with same idempotencyKey, returns 503 PROVIDER_TIMEOUT
    const { provider: timeoutProvider, sent: timeoutCalls } = makeMockProvider(async () => ({
      accepted: false,
      category: "provider_timeout",
      retryable: true,
    }));
    const timedOut = await processContactSubmission(makeRequest(VALID_GENERAL_BODY), {
      env: makeConfiguredEnv({ rateLimitEnabled: false }),
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: new MemoryIdempotencyStore(),
      emailProvider: timeoutProvider,
      logger: () => {},
      retryDelayMs: 0,
    });
    assert.equal(timedOut.status, 503);
    assert.equal(timedOut.body.code, "PROVIDER_TIMEOUT");
    assert.equal(timeoutCalls.length, 2);
    assert.equal(timeoutCalls[0]?.idempotencyKey, timeoutCalls[1]?.idempotencyKey);

    // 5. Optional Cloudflare Turnstile rejects missing/failed token when configured
    const turnstileFail = await processContactSubmission(makeRequest(VALID_GENERAL_BODY), {
      env: makeConfiguredEnv({ turnstileSecretKey: "ts_secret_mock" }),
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: new MemoryIdempotencyStore(),
      logger: () => {},
    });
    assert.equal(turnstileFail.status, 403);
    assert.equal(turnstileFail.body.code, "BOT_CHALLENGE_FAILED");

    // 6. Optional visitor acknowledgement failure MUST NOT fail an already accepted admin email!
    const ackLogs: ContactOperationalLogEntry[] = [];
    let callIdx = 0;
    const { provider: ackFailProvider, sent: ackSent } = makeMockProvider(async () => {
      callIdx += 1;
      if (callIdx === 1) {
        return { accepted: true, providerId: "re_admin_ok" };
      }
      return { accepted: false, category: "provider_transient", retryable: false };
    });

    const ackResult = await processContactSubmission(makeRequest(VALID_PROJECT_BODY), {
      env: makeConfiguredEnv({ autoReplyEnabled: true, rateLimitEnabled: false }),
      rateLimitStore: new MemoryRateLimitStore(),
      idempotencyStore: new MemoryIdempotencyStore(),
      emailProvider: ackFailProvider,
      logger: (entry) => ackLogs.push(entry),
    });

    assert.equal(ackResult.status, 200);
    assert.equal(ackResult.body.success, true);
    assert.equal(ackSent.length, 2);
    assert.equal(ackLogs[0]?.providerAccepted, true);
    assert.equal(ackLogs[0]?.acknowledgementStatus, "failed");
  });

  it("handles unexpected provider exceptions without leaking secrets and allows safe retry after timeout recovery", async () => {
    const env = makeConfiguredEnv({ rateLimitEnabled: false });

    // 1. Unexpected thrown provider error -> safe 503, zero leaked exception details, lock released
    const crashIdemStore = new MemoryIdempotencyStore();
    const { provider: crashingProvider } = makeMockProvider(async () => {
      throw new Error("INTERNAL_CRASH re_test_mock_key_never_sent secret stack trace");
    });

    const crashRes = await processContactSubmission(
      makeRequest({ ...VALID_GENERAL_BODY, submissionId: "sub_crash_recovery_00001" }),
      {
        env,
        rateLimitStore: new MemoryRateLimitStore(),
        idempotencyStore: crashIdemStore,
        emailProvider: crashingProvider,
        logger: () => {},
        retryDelayMs: 0,
      }
    );

    assert.equal(crashRes.status, 503);
    assert.equal(crashRes.body.code, "SERVICE_UNAVAILABLE");
    assert.equal(JSON.stringify(crashRes.body).includes("INTERNAL_CRASH"), false);
    assert.equal(JSON.stringify(crashRes.body).includes("re_test_mock_key"), false);

    // 2. Retry after timeout recovery with the SAME submissionId succeeds cleanly once provider recovers
    const retryIdemStore = new MemoryIdempotencyStore();
    const timeoutSubId = "sub_timeout_recover_0001";
    const { provider: alwaysTimeout } = makeMockProvider(async () => ({
      accepted: false,
      category: "provider_timeout",
      retryable: true,
    }));

    const firstAttempt = await processContactSubmission(
      makeRequest({ ...VALID_GENERAL_BODY, submissionId: timeoutSubId }),
      {
        env,
        rateLimitStore: new MemoryRateLimitStore(),
        idempotencyStore: retryIdemStore,
        emailProvider: alwaysTimeout,
        logger: () => {},
        retryDelayMs: 0,
      }
    );
    assert.equal(firstAttempt.status, 503);
    assert.equal(firstAttempt.body.code, "PROVIDER_TIMEOUT");

    const { provider: recoveredProvider, sent: recoveredSent } = makeMockProvider();
    const secondAttempt = await processContactSubmission(
      makeRequest({ ...VALID_GENERAL_BODY, submissionId: timeoutSubId }),
      {
        env,
        rateLimitStore: new MemoryRateLimitStore(),
        idempotencyStore: retryIdemStore,
        emailProvider: recoveredProvider,
        logger: () => {},
      }
    );
    assert.equal(secondAttempt.status, 200);
    assert.equal(secondAttempt.body.success, true);
    assert.equal(recoveredSent.length, 1);

    // 3. Unexpected malformed provider response (non-retryable unknown_error) -> safe 503
    const { provider: malformedProvider, sent: malformedCalls } = makeMockProvider(async () => ({
      accepted: false,
      category: "unknown_error",
      retryable: false,
    }));
    const malformedRes = await processContactSubmission(
      makeRequest({ ...VALID_GENERAL_BODY, submissionId: "sub_malformed_resp_00001" }),
      {
        env,
        rateLimitStore: new MemoryRateLimitStore(),
        idempotencyStore: new MemoryIdempotencyStore(),
        emailProvider: malformedProvider,
        logger: () => {},
      }
    );
    assert.equal(malformedRes.status, 503);
    assert.equal(malformedRes.body.code, "SERVICE_UNAVAILABLE");
    assert.equal(malformedCalls.length, 1);
  });
});
