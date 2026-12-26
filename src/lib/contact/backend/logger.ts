import type { ContactInquiryKind } from "@/types/contact";

/**
 * Minimal, privacy-preserving structured operational logger for `POST /api/contact`
 * (Phase 7.3 Section 22).
 *
 * Strictly records operational metadata only:
 * - Inquiry reference ID, inquiry category, timestamp, outcome, provider acceptance status,
 *   acknowledgement status, processing duration, and safe error category.
 * NEVER logs API keys, visitor email addresses, message bodies, raw IP addresses, or raw provider JSON.
 */

export type ContactLogOutcome =
  | "accepted"
  | "duplicate_replayed"
  | "duplicate_in_progress"
  | "idempotency_conflict"
  | "validation_failed"
  | "malformed_request"
  | "payload_too_large"
  | "origin_rejected"
  | "honeypot_rejected"
  | "bot_challenge_failed"
  | "rate_limited"
  | "rate_limit_unavailable"
  | "not_configured"
  | "preview_disabled"
  | "provider_error";

export type AcknowledgementLogStatus = "disabled" | "skipped" | "sent" | "rate_limited" | "failed";

export interface ContactOperationalLogEntry {
  readonly event: "contact_submission";
  readonly requestId: string;
  readonly route: "/api/contact";
  readonly operation: "submit_contact_inquiry";
  readonly status: number;
  readonly inquiryId: string | null;
  readonly inquiryType: ContactInquiryKind | "unknown";
  readonly timestamp: string;
  readonly outcome: ContactLogOutcome;
  readonly providerAccepted: boolean;
  readonly providerAcceptanceStatus: "accepted" | "rejected" | "not_attempted";
  readonly acknowledgementStatus: AcknowledgementLogStatus;
  readonly durationMs: number;
  readonly errorCode?: string;
  readonly safeErrorCategory?: string;
}

export type ContactLogger = (entry: ContactOperationalLogEntry) => void;

export const defaultContactLogger: ContactLogger = (entry) => {
  const line = JSON.stringify(entry);
  if (entry.outcome === "provider_error" || entry.outcome === "rate_limit_unavailable") {
    console.error(line);
  } else if (process.env.NODE_ENV !== "test") {
    console.info(line);
  }
};
