/**
 * Optional Server-Side Cloudflare Turnstile Verification (Phase 7.3 Section 15).
 *
 * Strictly inactive when `TURNSTILE_SECRET_KEY` is not configured, avoiding unnecessary
 * friction for ordinary visitors until enabled by the portfolio owner.
 */

export interface TurnstileVerifyResult {
  readonly verified: boolean;
  readonly skipped: boolean;
  readonly reason?: "missing_token" | "verification_failed" | "provider_unavailable";
}

export async function verifyTurnstileToken(params: {
  readonly secretKey: string | null;
  readonly token: string | undefined | null;
  readonly idempotencyKey?: string;
  readonly fetchFn?: typeof fetch;
  readonly timeoutMs?: number;
}): Promise<TurnstileVerifyResult> {
  if (!params.secretKey) {
    return { verified: true, skipped: true };
  }

  const trimmedToken = typeof params.token === "string" ? params.token.trim() : "";
  if (!trimmedToken || trimmedToken.length > 2048) {
    return { verified: false, skipped: false, reason: "missing_token" };
  }

  const fetchImpl = params.fetchFn ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 5_000);

  try {
    const formData = new URLSearchParams();
    formData.set("secret", params.secretKey);
    formData.set("response", trimmedToken);
    if (params.idempotencyKey) {
      formData.set("idempotency_key", params.idempotencyKey);
    }

    const response = await fetchImpl("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
      signal: controller.signal,
    });

    if (!response.ok) {
      return { verified: false, skipped: false, reason: "provider_unavailable" };
    }

    const body = (await response.json()) as { success?: boolean };
    if (body.success === true) {
      return { verified: true, skipped: false };
    }

    return { verified: false, skipped: false, reason: "verification_failed" };
  } catch {
    return { verified: false, skipped: false, reason: "provider_unavailable" };
  } finally {
    clearTimeout(timer);
  }
}
