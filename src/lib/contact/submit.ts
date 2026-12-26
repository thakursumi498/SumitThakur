import type { ContactInquiryPayload } from "@/lib/contact/schema";
import type {
  ContactFieldErrorKey,
  ContactSubmissionErrorCode,
  ContactSubmissionResponse,
} from "@/types/contact";

export interface SubmitContactOptions {
  readonly endpoint?: string;
  readonly timeoutMs?: number;
  readonly fetchFn?: typeof fetch;
  /** Client-generated idempotency identifier reused safely across retries of the same inquiry */
  readonly submissionId?: string;
  /** Hidden honeypot field value (must remain empty for human visitors) */
  readonly companyWebsiteConfirm?: string;
  /** Optional Cloudflare Turnstile single-use token when enabled */
  readonly turnstileToken?: string;
}

const VALID_FIELD_ERROR_KEYS = new Set<string>([
  "name",
  "email",
  "organization",
  "services",
  "budget",
  "timeline",
  "websiteUrl",
  "company",
  "roleTitle",
  "employmentType",
  "workArrangement",
  "jobUrl",
  "collaborationType",
  "portfolioUrl",
  "subject",
  "message",
]);

function extractSafeFieldErrors(
  rawIssues: unknown
): Partial<Record<ContactFieldErrorKey, string>> | undefined {
  if (!rawIssues || typeof rawIssues !== "object" || Array.isArray(rawIssues)) {
    return undefined;
  }

  const mapped: Partial<Record<ContactFieldErrorKey, string>> = {};
  for (const [key, value] of Object.entries(rawIssues as Record<string, unknown>)) {
    if (!VALID_FIELD_ERROR_KEYS.has(key)) continue;
    if (typeof value === "string" && value.trim()) {
      mapped[key as ContactFieldErrorKey] = value.trim();
    } else if (Array.isArray(value) && typeof value[0] === "string" && value[0].trim()) {
      mapped[key as ContactFieldErrorKey] = value[0].trim();
    }
  }

  return Object.keys(mapped).length > 0 ? mapped : undefined;
}

function mapStatusToErrorCode(status: number, rawCode?: unknown): ContactSubmissionErrorCode {
  const normalized = typeof rawCode === "string" ? rawCode.trim().toLowerCase() : "";

  if (
    normalized === "not_configured" ||
    normalized === "not-configured" ||
    normalized === "preview_delivery_disabled"
  ) {
    return "not_configured";
  }
  if (normalized === "provider_timeout") {
    return "timeout";
  }
  if (normalized === "rate_limited" || status === 429) {
    return "rate_limited";
  }
  if (normalized === "validation_error" || status === 422 || status === 400) {
    return "validation_error";
  }
  if (status === 503 && !normalized) {
    return "not_configured";
  }
  return "server_error";
}

/**
 * Generates a valid client-side submission/idempotency identifier (`16–128` safe chars).
 */
export function generateClientSubmissionId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `sub_${crypto.randomUUID().replace(/-/g, "")}`;
  }
  return `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;
}

/**
 * Clean typed client-to-server submission boundary for `POST /api/contact`
 * (Phases 7.2–7.3).
 *
 * - Sends validated discriminated payload plus client `submissionId` (idempotency) and honeypot field.
 * - Enforces request timeout via `AbortController`.
 * - Handles confirmed acceptance (`200`), server field validation (`422`/`400`),
 *   rate limiting (`429`), unconfigured delivery (`503`), conflicts (`409`),
 *   forbidden origin/bot checks (`403`), network failures, and timeouts.
 */
export async function submitContactInquiry(
  payload: ContactInquiryPayload,
  options: SubmitContactOptions = {}
): Promise<ContactSubmissionResponse> {
  const endpoint = options.endpoint ?? "/api/contact";
  const timeoutMs = options.timeoutMs ?? 15_000;
  const fetchImpl = options.fetchFn ?? fetch;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  const wireBody: Record<string, unknown> = {
    ...payload,
    ...(options.submissionId ? { submissionId: options.submissionId } : {}),
    ...(options.companyWebsiteConfirm !== undefined
      ? { companyWebsiteConfirm: options.companyWebsiteConfirm }
      : {}),
    ...(options.turnstileToken ? { turnstileToken: options.turnstileToken } : {}),
  };

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(wireBody),
      signal: controller.signal,
    });

    let body: Record<string, unknown> | null = null;
    try {
      const parsed: unknown = await response.json();
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        body = parsed as Record<string, unknown>;
      }
    } catch {
      body = null;
    }

    const isSuccess = response.ok && (body?.success === true || body?.ok === true);
    if (isSuccess && body) {
      const refId =
        typeof body.inquiryId === "string"
          ? body.inquiryId
          : typeof body.id === "string"
            ? body.id
            : null;
      return {
        ok: true,
        code: "accepted",
        id: refId,
        message:
          typeof body.message === "string" && body.message.trim()
            ? body.message.trim()
            : "Your inquiry has been received.",
      };
    }

    if (!body) {
      return {
        ok: false,
        code: response.ok ? "unexpected_response" : mapStatusToErrorCode(response.status),
        message:
          "We received an unexpected response from the server. Your details are still preserved above so you can try again.",
      };
    }

    const code = mapStatusToErrorCode(response.status, body.code ?? body.status);
    const fieldErrors = extractSafeFieldErrors(body.fieldErrors ?? body.issues);

    const fallbackMessages: Record<ContactSubmissionErrorCode, string> = {
      validation_error: "Please check your details and try again.",
      not_configured:
        "Direct email delivery is not configured yet. Your inquiry details have been preserved safely above.",
      rate_limited:
        "Too many inquiry attempts in a short window. Please wait a moment before trying again.",
      network_error: "Unable to reach the server right now. Check your connection and try again.",
      timeout:
        "The request took too long to respond. Your details are preserved above — please try again.",
      server_error:
        "Something interrupted delivery on our end. Your inquiry details have been preserved safely above.",
      unexpected_response:
        "We received an unexpected response. Your inquiry details are preserved above.",
    };

    const userMessage =
      typeof body.message === "string" && body.message.trim()
        ? body.message.trim()
        : typeof body.error === "string" && body.error.trim()
          ? body.error.trim()
          : fallbackMessages[code];

    return {
      ok: false,
      code,
      message: userMessage,
      fieldErrors,
    };
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      return {
        ok: false,
        code: "timeout",
        message:
          "The request timed out before finishing. Your inquiry details are preserved safely above so you can try again.",
      };
    }

    return {
      ok: false,
      code: "network_error",
      message:
        "A network issue prevented sending your inquiry. Your details are preserved safely above — please try again.",
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
