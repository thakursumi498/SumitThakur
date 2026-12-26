import { createHash, createHmac, randomBytes, randomUUID } from "node:crypto";
import type { ContactBackendEnv } from "./config";

/** Maximum permitted UTF-8 request body size for POST /api/contact (16 KB) */
export const MAX_CONTACT_BODY_BYTES = 16_384;

/** Pattern for valid client-generated submission/idempotency identifiers */
export const SUBMISSION_ID_RE = /^[a-zA-Z0-9_-]{16,128}$/;

/** Non-cacheable security headers applied to every contact API response */
export const CONTACT_RESPONSE_HEADERS: Readonly<Record<string, string>> = {
  "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
};

/**
 * Validates that the incoming Content-Type header is `application/json`.
 */
export function isJsonContentType(contentTypeHeader: string | null): boolean {
  if (!contentTypeHeader) return false;
  const mediaType = contentTypeHeader.split(";")[0]?.trim().toLowerCase();
  return mediaType === "application/json";
}

/**
 * Safely reads a request body as UTF-8 text while enforcing a strict byte size ceiling
 * (`MAX_CONTACT_BODY_BYTES`) before JSON parsing so oversized payloads cannot exhaust memory.
 */
export async function readBoundedBodyText(
  request: Request,
  maxBytes: number = MAX_CONTACT_BODY_BYTES
): Promise<{ ok: true; text: string } | { ok: false; reason: "too_large" | "read_error" }> {
  const declaredLength = request.headers.get("content-length");
  if (declaredLength) {
    const parsedLength = Number.parseInt(declaredLength, 10);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      return { ok: false, reason: "too_large" };
    }
  }

  if (!request.body) {
    try {
      const text = await request.text();
      if (Buffer.byteLength(text, "utf8") > maxBytes) {
        return { ok: false, reason: "too_large" };
      }
      return { ok: true, text };
    } catch {
      return { ok: false, reason: "read_error" };
    }
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => undefined);
          return { ok: false, reason: "too_large" };
        }
        chunks.push(value);
      }
    }

    const merged = Buffer.concat(chunks);
    return { ok: true, text: merged.toString("utf8") };
  } catch {
    return { ok: false, reason: "read_error" };
  }
}

/**
 * Enforces cross-origin protection for browser requests (Phase 7.3 Section 16).
 *
 * - Rejects explicit `Sec-Fetch-Site: cross-site` browser requests.
 * - When an `Origin` header is present, allows ONLY:
 *   1. Exact match against configured `CONTACT_ALLOWED_ORIGIN` / `NEXT_PUBLIC_SITE_URL` origins.
 *   2. Exact same-origin match against the request's `Host` header in local or preview builds.
 *   3. Localhost / 127.0.0.1 origins strictly when `nodeEnv !== "production"`.
 * - Never enables wildcard CORS.
 */
export function validateRequestOrigin(
  headers: Headers,
  config: Pick<ContactBackendEnv, "allowedOrigins" | "nodeEnv" | "vercelEnv">
): { allowed: true } | { allowed: false; reason: string } {
  const fetchSite = headers.get("sec-fetch-site")?.trim().toLowerCase();
  if (fetchSite === "cross-site") {
    return { allowed: false, reason: "cross_site_fetch" };
  }

  const originHeader = headers.get("origin")?.trim();
  if (!originHeader) {
    // Non-browser / same-origin server test requests without Origin are permitted only if Sec-Fetch-Site is not cross-site
    return { allowed: true };
  }

  if (originHeader === "null") {
    return { allowed: false, reason: "null_origin" };
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
  } catch {
    return { allowed: false, reason: "malformed_origin" };
  }

  if (parsedOrigin.protocol !== "http:" && parsedOrigin.protocol !== "https:") {
    return { allowed: false, reason: "disallowed_protocol" };
  }

  const normalizedOrigin = parsedOrigin.origin.toLowerCase();

  // 1. Explicitly configured origins
  if (config.allowedOrigins.includes(normalizedOrigin)) {
    return { allowed: true };
  }

  // Production aliases are restricted to the configured origin list.
  if (config.vercelEnv === "production") {
    return { allowed: false, reason: "origin_not_allowed" };
  }

  const hostHeader = headers.get("host")?.trim().toLowerCase();
  if (hostHeader && parsedOrigin.host.toLowerCase() === hostHeader) {
    return { allowed: true };
  }

  // 3. Development-only localhost allowance
  if (
    config.nodeEnv !== "production" &&
    (parsedOrigin.hostname === "localhost" || parsedOrigin.hostname === "127.0.0.1")
  ) {
    return { allowed: true };
  }

  return { allowed: false, reason: "origin_not_allowed" };
}

/**
 * Extracts a trusted deployment-provided client IP address without trusting arbitrary
 * visitor-supplied headers, then immediately returns an HMAC-SHA256 hashed identifier
 * so raw IP addresses are never stored or logged.
 */
export function deriveHashedClientId(
  headers: Headers,
  salt: string,
  config: Pick<ContactBackendEnv, "nodeEnv" | "vercelEnv">
): string {
  const onVercel = config.vercelEnv === "production" || config.vercelEnv === "preview";
  const forwardedIp = onVercel
    ? headers.get("x-vercel-forwarded-for")
    : config.nodeEnv !== "production"
      ? headers.get("x-forwarded-for")
      : null;
  const rawIp = forwardedIp?.split(",")[0]?.trim() || "anonymous-client";
  return hashIdentifier("ip", rawIp, salt);
}

/**
 * Produces a short, non-reversible keyed hash for rate-limiting or deduplication keys.
 */
export function hashIdentifier(namespace: string, rawValue: string, salt: string): string {
  return createHmac("sha256", salt)
    .update(`${namespace}:${rawValue.trim().toLowerCase()}`)
    .digest("hex")
    .slice(0, 24);
}

/**
 * Computes a deterministic SHA-256 fingerprint of a validated payload for idempotency checks.
 */
export function computePayloadFingerprint(payload: unknown): string {
  return createHash("sha256").update(JSON.stringify(payload)).digest("hex").slice(0, 32);
}

/**
 * Checks whether a submitted object contains dangerous header/recipient override keys or
 * non-empty honeypot fields.
 */
export const FORBIDDEN_OVERRIDE_KEYS = [
  "to",
  "from",
  "cc",
  "bcc",
  "replyTo",
  "reply_to",
  "sender",
  "recipient",
  "recipients",
  "headers",
  "html",
  "text",
  "template",
  "attachments",
  "scheduledAt",
  "tags",
] as const;

export function detectForbiddenOverrideAttempt(rawObj: Record<string, unknown>): boolean {
  for (const key of FORBIDDEN_OVERRIDE_KEYS) {
    if (key in rawObj && rawObj[key] !== undefined) {
      return true;
    }
  }
  return false;
}

/**
 * Detects email header injection characters (`\r`, `\n`, `\0`) inside single-line header-adjacent fields.
 */
export function hasHeaderInjectionCharacters(value: string | undefined | null): boolean {
  if (!value) return false;
  return /[\r\n\0]/.test(value);
}

/**
 * Evaluates the non-visible honeypot field (`companyWebsiteConfirm`).
 */
export function isHoneypotTriggered(rawObj: Record<string, unknown>): boolean {
  const val = rawObj.companyWebsiteConfirm;
  if (typeof val === "string" && val.trim().length > 0) {
    return true;
  }
  return false;
}

/**
 * Generates a cryptographically non-predictable inquiry reference ID (e.g. `INQ-20261220-8F3A2C9B`).
 */
export function generateInquiryReference(now: Date = new Date()): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const suffix = randomBytes(4).toString("hex").toUpperCase();
  return `INQ-${y}${m}${d}-${suffix}`;
}

/**
 * Generates a safe per-request operational correlation identifier (never derived from user PII).
 */
export function generateRequestId(): string {
  return `req_${randomUUID().replace(/-/g, "").slice(0, 16)}`;
}
