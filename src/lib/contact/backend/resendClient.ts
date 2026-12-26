import { Resend } from "resend";

/**
 * Reusable Server-Side Resend Delivery Client with Bounded Timeouts & Controlled Transient Retry
 * (Phase 7.3 Sections 05, 19–20).
 *
 * - Passes Resend's native `idempotencyKey` header to prevent duplicate dispatches on retries.
 * - Differentiates permanent configuration/validation errors (never retried) from transient
 *   provider 5xx / timeout errors (at most 1 controlled retry when idempotencyKey is present).
 * - Never returns raw provider error payloads or API secrets to callers.
 */

export interface OutboundEmailMessage {
  readonly from: string;
  readonly to: string;
  readonly replyTo?: string;
  readonly subject: string;
  readonly html: string;
  readonly text: string;
  readonly tags?: readonly { readonly name: string; readonly value: string }[];
}

export type EmailProviderFailureCategory =
  | "configuration_error"
  | "provider_rejected"
  | "provider_rate_limited"
  | "provider_timeout"
  | "provider_transient"
  | "unknown_error";

export type EmailSendResult =
  | { readonly accepted: true; readonly providerId: string | null }
  | {
      readonly accepted: false;
      readonly category: EmailProviderFailureCategory;
      readonly retryable: boolean;
    };

export interface EmailDeliveryProvider {
  sendEmail(
    message: OutboundEmailMessage,
    options?: { readonly idempotencyKey?: string; readonly timeoutMs?: number }
  ): Promise<EmailSendResult>;
}

function classifyResendError(error: {
  name?: string;
  statusCode?: number | null;
  message?: string;
}): { category: EmailProviderFailureCategory; retryable: boolean } {
  const status = error.statusCode ?? null;
  const name = (error.name ?? "").toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    name.includes("missing_api_key") ||
    name.includes("invalid_api_key")
  ) {
    return { category: "configuration_error", retryable: false };
  }
  if (status === 429 || name.includes("rate_limit")) {
    return { category: "provider_rate_limited", retryable: false };
  }
  if (status === 400 || status === 422 || name.includes("validation")) {
    return { category: "provider_rejected", retryable: false };
  }
  if (status !== null && status >= 500) {
    return { category: "provider_transient", retryable: true };
  }
  return { category: "unknown_error", retryable: false };
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err = new Error("Email provider timed out");
      err.name = "TimeoutError";
      reject(err);
    }, timeoutMs);

    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err: unknown) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

export class ResendEmailProvider implements EmailDeliveryProvider {
  private readonly client: Resend;
  private readonly defaultTimeoutMs: number;

  constructor(apiKey: string, options: { timeoutMs?: number } = {}) {
    this.client = new Resend(apiKey);
    this.defaultTimeoutMs = options.timeoutMs ?? 10_000;
  }

  async sendEmail(
    message: OutboundEmailMessage,
    options: { readonly idempotencyKey?: string; readonly timeoutMs?: number } = {}
  ): Promise<EmailSendResult> {
    const timeoutMs = options.timeoutMs ?? this.defaultTimeoutMs;

    try {
      const response = await withTimeout(
        this.client.emails.send(
          {
            from: message.from,
            to: message.to,
            replyTo: message.replyTo,
            subject: message.subject,
            html: message.html,
            text: message.text,
            tags: message.tags ? [...message.tags] : undefined,
          },
          options.idempotencyKey ? { idempotencyKey: options.idempotencyKey } : undefined
        ),
        timeoutMs
      );

      if (response.error) {
        const classified = classifyResendError(response.error);
        return {
          accepted: false,
          category: classified.category,
          retryable: classified.retryable,
        };
      }

      if (!response.data || typeof response.data.id !== "string") {
        return { accepted: false, category: "unknown_error", retryable: false };
      }

      return { accepted: true, providerId: response.data.id };
    } catch (err) {
      if (err instanceof Error && err.name === "TimeoutError") {
        return { accepted: false, category: "provider_timeout", retryable: true };
      }
      return { accepted: false, category: "provider_transient", retryable: true };
    }
  }
}

/**
 * Executes an email dispatch with at most ONE controlled retry strictly when:
 * 1. The failure is transient (`retryable === true`), AND
 * 2. A stable `idempotencyKey` is supplied so the email provider deduplicates retries safely.
 */
export async function sendEmailWithSafeRetry(
  provider: EmailDeliveryProvider,
  message: OutboundEmailMessage,
  options: {
    readonly idempotencyKey?: string;
    readonly timeoutMs?: number;
    readonly retryDelayMs?: number;
  } = {}
): Promise<EmailSendResult> {
  let first: EmailSendResult;
  try {
    first = await provider.sendEmail(message, options);
  } catch {
    return { accepted: false, category: "unknown_error", retryable: false };
  }

  if (first.accepted || !first.retryable || !options.idempotencyKey) {
    return first;
  }

  const delay = options.retryDelayMs ?? 150;
  if (delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  try {
    return await provider.sendEmail(message, options);
  } catch {
    return { accepted: false, category: "unknown_error", retryable: false };
  }
}
