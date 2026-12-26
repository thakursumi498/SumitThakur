import { contactConfig } from "@/config/contact";
import { createContactInquirySchema } from "@/lib/contact/schema";
import type { ContactInquiryKind, ContactServiceOption } from "@/types/contact";
import { evaluateDeliveryConfig, loadContactBackendEnv, type ContactBackendEnv } from "./config";
import { renderAdminInquiryEmail, renderVisitorAcknowledgementEmail } from "./emailTemplates";
import {
  acquireSubmissionIdempotency,
  completeSubmissionIdempotency,
  createIdempotencyStore,
  releaseSubmissionIdempotency,
  type IdempotencyStore,
} from "./idempotency";
import {
  defaultContactLogger,
  type AcknowledgementLogStatus,
  type ContactLogger,
  type ContactLogOutcome,
} from "./logger";
import { checkRateLimits, createRateLimitStore, type RateLimitStore } from "./rateLimit";
import {
  ResendEmailProvider,
  sendEmailWithSafeRetry,
  type EmailDeliveryProvider,
} from "./resendClient";
import {
  CONTACT_RESPONSE_HEADERS,
  MAX_CONTACT_BODY_BYTES,
  SUBMISSION_ID_RE,
  computePayloadFingerprint,
  deriveHashedClientId,
  detectForbiddenOverrideAttempt,
  generateInquiryReference,
  generateRequestId,
  hasHeaderInjectionCharacters,
  hashIdentifier,
  isHoneypotTriggered,
  isJsonContentType,
  readBoundedBodyText,
  validateRequestOrigin,
} from "./security";
import { verifyTurnstileToken } from "./turnstile";

/**
 * Predictable Contact API JSON Response contract (Phase 7.3 Section 18).
 * Includes both `success` (Phase 7.3 canonical) and `ok` (Phase 7.2 compatibility).
 */
export interface ContactApiResult {
  readonly status: number;
  readonly headers: Readonly<Record<string, string>>;
  readonly body: {
    readonly success: boolean;
    readonly ok: boolean;
    readonly code: string;
    readonly message: string;
    readonly inquiryId?: string;
    readonly retryAfterSeconds?: number;
    readonly fieldErrors?: Readonly<Record<string, string>>;
  };
}

export interface ProcessContactSubmissionDeps {
  readonly env?: ContactBackendEnv;
  readonly serviceOptions?: readonly ContactServiceOption[];
  readonly rateLimitStore?: RateLimitStore;
  readonly idempotencyStore?: IdempotencyStore;
  readonly emailProvider?: EmailDeliveryProvider;
  readonly turnstileFetchFn?: typeof fetch;
  readonly logger?: ContactLogger;
  readonly nowFn?: () => Date;
  readonly maxBodyBytes?: number;
  readonly retryDelayMs?: number;
}

/**
 * Core server-side contact inquiry submission pipeline (Phase 7.3).
 *
 * Enforces strict separation of concerns and defense-in-depth ordering:
 * 1. Cross-origin protection (`403`)
 * 2. JSON Content-Type validation (`400`)
 * 3. Bounded request size check (`413`)
 * 4. Malformed JSON check (`400`)
 * 5. Forbidden override keys & honeypot evaluation (`400`)
 * 6. Distributed per-minute & per-hour rate limiting (`429`)
 * 7. Optional Cloudflare Turnstile verification (`403`)
 * 8. Independent discriminated Zod validation + CRLF header-injection guard (`422`)
 * 9. Server-side delivery configuration & preview-deployment guard (`503`)
 * 10. Atomic idempotency lock / replay / conflict check (`200` / `409`)
 * 11. Resend primary admin notification with bounded timeout & single safe retry (`200` / `503` / `429`)
 * 12. Optional rate-limited visitor acknowledgement (failures never invalidate accepted admin email)
 * 13. Privacy-safe operational logging (zero PII, zero secrets, zero raw payloads)
 */
export async function processContactSubmission(
  request: Request,
  deps: ProcessContactSubmissionDeps = {}
): Promise<ContactApiResult> {
  const startMs = Date.now();
  const env = deps.env ?? loadContactBackendEnv();
  const logger = deps.logger ?? defaultContactLogger;
  const nowFn = deps.nowFn ?? (() => new Date());
  const serviceOptions = deps.serviceOptions ?? [
    ...contactConfig.defaultServiceOptions,
    contactConfig.projectFallbackOption,
  ];
  const requestId = generateRequestId();
  let inquiryId: string | null = null;
  let inquiryType: ContactInquiryKind | "unknown" = "unknown";
  let providerAccepted = false;
  let providerAttempted = false;
  let acknowledgementStatus: AcknowledgementLogStatus = env.autoReplyEnabled
    ? "skipped"
    : "disabled";

  const finish = (
    status: number,
    outcome: ContactLogOutcome,
    body: ContactApiResult["body"],
    extraHeaders: Record<string, string> = {}
  ): ContactApiResult => {
    logger({
      event: "contact_submission",
      requestId,
      route: "/api/contact",
      operation: "submit_contact_inquiry",
      status,
      inquiryId,
      inquiryType,
      timestamp: nowFn().toISOString(),
      outcome,
      providerAccepted,
      providerAcceptanceStatus: providerAccepted
        ? "accepted"
        : providerAttempted
          ? "rejected"
          : "not_attempted",
      acknowledgementStatus,
      durationMs: Math.max(0, Date.now() - startMs),
      errorCode: body.success ? undefined : body.code,
      safeErrorCategory: body.success ? undefined : outcome,
    });

    return {
      status,
      headers: {
        ...CONTACT_RESPONSE_HEADERS,
        "X-Request-Id": requestId,
        ...extraHeaders,
      },
      body,
    };
  };

  // 1. Cross-origin protection
  const originCheck = validateRequestOrigin(request.headers, env);
  if (!originCheck.allowed) {
    return finish(403, "origin_rejected", {
      success: false,
      ok: false,
      code: "FORBIDDEN_ORIGIN",
      message: "This request origin is not permitted.",
    });
  }

  // 2. Content-Type check
  if (!isJsonContentType(request.headers.get("content-type"))) {
    return finish(400, "malformed_request", {
      success: false,
      ok: false,
      code: "UNSUPPORTED_CONTENT_TYPE",
      message: "Requests must use application/json.",
    });
  }

  // 3. Bounded body read (16 KB default ceiling)
  const bodyRead = await readBoundedBodyText(request, deps.maxBodyBytes ?? MAX_CONTACT_BODY_BYTES);
  if (!bodyRead.ok) {
    if (bodyRead.reason === "too_large") {
      return finish(413, "payload_too_large", {
        success: false,
        ok: false,
        code: "PAYLOAD_TOO_LARGE",
        message: "The submitted inquiry exceeds the maximum allowed request size.",
      });
    }
    return finish(400, "malformed_request", {
      success: false,
      ok: false,
      code: "MALFORMED_REQUEST",
      message: "Unable to read the request payload.",
    });
  }

  // 4. Parse JSON object safely
  let rawJson: unknown;
  try {
    rawJson = JSON.parse(bodyRead.text);
  } catch {
    return finish(400, "malformed_request", {
      success: false,
      ok: false,
      code: "MALFORMED_JSON",
      message: "Invalid JSON payload.",
    });
  }

  if (!rawJson || typeof rawJson !== "object" || Array.isArray(rawJson)) {
    return finish(400, "malformed_request", {
      success: false,
      ok: false,
      code: "MALFORMED_JSON",
      message: "Request body must be a JSON object.",
    });
  }

  const rawObj = rawJson as Record<string, unknown>;

  // 5. Reject arbitrary recipient/sender/header overrides & evaluate honeypot silently
  if (detectForbiddenOverrideAttempt(rawObj) || isHoneypotTriggered(rawObj)) {
    const isHoneypot = isHoneypotTriggered(rawObj);
    return finish(400, isHoneypot ? "honeypot_rejected" : "malformed_request", {
      success: false,
      ok: false,
      code: "REQUEST_REJECTED",
      message: "Unable to process this request.",
    });
  }

  // Disabled delivery still validates the submitted fields and does not call providers.
  const deliveryConfig = evaluateDeliveryConfig(env);
  const rateLimitStore = deliveryConfig.ready
    ? (deps.rateLimitStore ?? createRateLimitStore(env))
    : null;

  // 6. Rate limiting per privacy-preserving hashed client ID
  if (rateLimitStore) {
    const hashedClientId = deriveHashedClientId(request.headers, env.identifierSalt, env);
    const rateDecision = await checkRateLimits(
      [
        {
          key: `contact:rl:min:${hashedClientId}`,
          limit: env.rateLimitPerMinute,
          windowSeconds: 60,
        },
        {
          key: `contact:rl:hr:${hashedClientId}`,
          limit: env.rateLimitPerHour,
          windowSeconds: 3600,
        },
      ],
      {
        enabled: env.rateLimitEnabled,
        failClosed: env.rateLimitFailClosed,
        store: rateLimitStore,
      }
    );

    if (!rateDecision.allowed) {
      const retryAfterSeconds = rateDecision.retryAfterSeconds;
      const retryHeaders = { "Retry-After": String(retryAfterSeconds) };
      if (rateDecision.unavailable) {
        return finish(
          503,
          "rate_limit_unavailable",
          {
            success: false,
            ok: false,
            code: "SERVICE_UNAVAILABLE",
            retryAfterSeconds,
            message: "Email delivery is temporarily unavailable. Please try again shortly.",
          },
          retryHeaders
        );
      }

      return finish(
        429,
        "rate_limited",
        {
          success: false,
          ok: false,
          code: "RATE_LIMITED",
          retryAfterSeconds,
          message: `Too many inquiry attempts. Please wait about ${retryAfterSeconds} seconds before trying again.`,
        },
        retryHeaders
      );
    }
  }

  // 7. Optional Cloudflare Turnstile verification (strictly active when TURNSTILE_SECRET_KEY is configured)
  const rawTurnstileToken =
    typeof rawObj.turnstileToken === "string" ? rawObj.turnstileToken : undefined;
  const rawSubmissionId =
    typeof rawObj.submissionId === "string" ? rawObj.submissionId.trim() : undefined;

  if (deliveryConfig.ready && env.turnstileSecretKey) {
    const turnstile = await verifyTurnstileToken({
      secretKey: env.turnstileSecretKey,
      token: rawTurnstileToken,
      idempotencyKey:
        rawSubmissionId && SUBMISSION_ID_RE.test(rawSubmissionId) ? rawSubmissionId : undefined,
      fetchFn: deps.turnstileFetchFn,
    });
    if (!turnstile.verified) {
      return finish(403, "bot_challenge_failed", {
        success: false,
        ok: false,
        code: "BOT_CHALLENGE_FAILED",
        message: "Verification check could not be completed. Please try again.",
      });
    }
  }

  // 8. Validate submission ID format (if supplied) & independent server-side discriminated schema
  if (
    rawSubmissionId !== undefined &&
    rawSubmissionId !== "" &&
    !SUBMISSION_ID_RE.test(rawSubmissionId)
  ) {
    return finish(422, "validation_failed", {
      success: false,
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Invalid submission identifier.",
    });
  }

  // Explicitly block CRLF/null header injection in single-line fields BEFORE schema normalization
  const singleLineFields = [
    "name",
    "email",
    "organization",
    "company",
    "roleTitle",
    "subject",
    "websiteUrl",
    "jobUrl",
    "portfolioUrl",
  ] as const;

  const headerInjectionErrors: Record<string, string> = {};
  for (const field of singleLineFields) {
    const val = rawObj[field];
    if (typeof val === "string" && hasHeaderInjectionCharacters(val)) {
      headerInjectionErrors[field] = "Line breaks are not allowed in this field.";
    }
  }
  if (Object.keys(headerInjectionErrors).length > 0) {
    return finish(422, "validation_failed", {
      success: false,
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please check your details.",
      fieldErrors: headerInjectionErrors,
    });
  }

  const allowedServiceIds = serviceOptions.map((opt) => opt.id);
  const schema = createContactInquirySchema(allowedServiceIds);
  const parsed = schema.safeParse(rawObj);

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !(key in fieldErrors)) {
        fieldErrors[key] = issue.message;
      }
    }
    return finish(422, "validation_failed", {
      success: false,
      ok: false,
      code: "VALIDATION_ERROR",
      message: "Please check your details.",
      fieldErrors,
    });
  }

  const payload = parsed.data;
  inquiryType = payload.inquiryType;

  // 9. Delivery configuration & Preview deployment check (only after request validation)
  if (!deliveryConfig.ready || !rateLimitStore) {
    const isPreview = !deliveryConfig.ready && deliveryConfig.reason === "preview_disabled";
    return finish(503, isPreview ? "preview_disabled" : "not_configured", {
      success: false,
      ok: false,
      code: isPreview ? "PREVIEW_DELIVERY_DISABLED" : "NOT_CONFIGURED",
      message: isPreview
        ? "Email dispatch is disabled in preview deployments. Your inquiry details have been preserved safely above."
        : "Direct email delivery is not configured yet. Your inquiry details have been preserved safely above.",
    });
  }

  // 10. Atomic Idempotency protection
  const idempotencyStore = deps.idempotencyStore ?? createIdempotencyStore(env);
  const generatedId = generateInquiryReference(nowFn());
  inquiryId = generatedId;
  const payloadHash = computePayloadFingerprint(payload);
  const effectiveSubmissionId =
    rawSubmissionId && SUBMISSION_ID_RE.test(rawSubmissionId) ? rawSubmissionId : null;

  if (effectiveSubmissionId) {
    const idem = await acquireSubmissionIdempotency({
      store: idempotencyStore,
      submissionId: effectiveSubmissionId,
      payloadHash,
      inquiryId: generatedId,
    });

    if (idem.status === "conflict") {
      return finish(409, "idempotency_conflict", {
        success: false,
        ok: false,
        code: "IDEMPOTENCY_CONFLICT",
        message:
          "This submission identifier was already used with different details. Please submit again.",
      });
    }

    if (idem.status === "in_progress") {
      return finish(409, "duplicate_in_progress", {
        success: false,
        ok: false,
        code: "DUPLICATE_IN_PROGRESS",
        message: "This inquiry is already being processed. Please wait a moment.",
      });
    }

    if (idem.status === "replayed") {
      inquiryId = idem.inquiryId;
      providerAccepted = true;
      return finish(200, "duplicate_replayed", {
        success: true,
        ok: true,
        code: "ACCEPTED",
        inquiryId: idem.inquiryId,
        message: idem.message,
      });
    }
  }

  // 11. Render and dispatch primary Administrator Notification via Resend
  const provider =
    deps.emailProvider ?? new ResendEmailProvider(env.resendApiKey!, { timeoutMs: 10_000 });
  const adminRendered = renderAdminInquiryEmail({
    inquiryId: generatedId,
    payload,
    submittedAt: nowFn(),
    serviceOptions,
  });

  const adminIdempotencyKey = effectiveSubmissionId
    ? `portfolio-admin-${effectiveSubmissionId}`
    : `portfolio-admin-${generatedId}`;

  providerAttempted = true;
  const sendResult = await sendEmailWithSafeRetry(
    provider,
    {
      from: env.fromEmail!,
      to: env.toEmail!,
      replyTo: payload.email,
      subject: adminRendered.subject,
      html: adminRendered.html,
      text: adminRendered.text,
      tags: [
        { name: "category", value: payload.inquiryType },
        { name: "source", value: "portfolio_contact" },
      ],
    },
    {
      idempotencyKey: adminIdempotencyKey,
      retryDelayMs: deps.retryDelayMs,
    }
  );

  if (!sendResult.accepted) {
    if (effectiveSubmissionId) {
      await releaseSubmissionIdempotency(idempotencyStore, effectiveSubmissionId);
    }

    if (sendResult.category === "provider_rate_limited") {
      return finish(
        429,
        "provider_error",
        {
          success: false,
          ok: false,
          code: "RATE_LIMITED",
          message:
            "Email delivery is temporarily busy. Your inquiry details are preserved above — please try again shortly.",
        },
        { "Retry-After": "60" }
      );
    }

    const code =
      sendResult.category === "provider_timeout" ? "PROVIDER_TIMEOUT" : "SERVICE_UNAVAILABLE";
    return finish(503, "provider_error", {
      success: false,
      ok: false,
      code,
      message:
        "We could not deliver your inquiry right now. Your details have been preserved safely above so you can retry.",
    });
  }

  // Primary administrator notification confirmed accepted by provider!
  providerAccepted = true;
  const acceptedMessage = "Your inquiry has been received.";

  if (effectiveSubmissionId) {
    await completeSubmissionIdempotency({
      store: idempotencyStore,
      submissionId: effectiveSubmissionId,
      payloadHash,
      inquiryId: generatedId,
      acceptedMessage,
    });
  }

  // 12. Optional fixed Visitor Acknowledgement (ONLY after primary admin email accepted;
  //     rate-limited per hashed visitor email; failures NEVER mark the inquiry as failed!)
  if (env.autoReplyEnabled) {
    const hashedVisitorEmail = hashIdentifier("ack", payload.email, env.identifierSalt);
    const ackLimit = await checkRateLimits(
      [
        {
          key: `contact:ack:hr:${hashedVisitorEmail}`,
          limit: env.autoReplyLimitPerHour,
          windowSeconds: 3600,
        },
      ],
      {
        enabled: true,
        failClosed: true,
        store: rateLimitStore,
      }
    );

    if (!ackLimit.allowed) {
      acknowledgementStatus = "rate_limited";
    } else {
      try {
        const ackRendered = renderVisitorAcknowledgementEmail({
          inquiryId: generatedId,
          senderName: payload.name,
        });
        const ackResult = await provider.sendEmail(
          {
            from: env.fromEmail!,
            to: payload.email,
            replyTo: env.replyToEmail ?? env.toEmail!,
            subject: ackRendered.subject,
            html: ackRendered.html,
            text: ackRendered.text,
            tags: [{ name: "kind", value: "visitor_acknowledgement" }],
          },
          {
            idempotencyKey: effectiveSubmissionId
              ? `portfolio-ack-${effectiveSubmissionId}`
              : `portfolio-ack-${generatedId}`,
            timeoutMs: 6_000,
          }
        );
        acknowledgementStatus = ackResult.accepted ? "sent" : "failed";
      } catch {
        acknowledgementStatus = "failed";
      }
    }
  }

  return finish(200, "accepted", {
    success: true,
    ok: true,
    code: "ACCEPTED",
    inquiryId: generatedId,
    message: acceptedMessage,
  });
}
