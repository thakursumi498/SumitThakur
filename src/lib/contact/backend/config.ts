/**
 * Server-side Contact Backend Environment Configuration & Validation (Phase 7.3 Section 06).
 *
 * Strictly validates required email credentials, deployment environment guards (Vercel Preview),
 * rate-limit thresholds, allowed origins, and optional Turnstile / Upstash Redis settings.
 * Never throws at build/import time when live secrets are absent.
 */

import { isProductionOriginConfigured, parseHttpOrigin } from "../../site-origin";

const SIMPLE_EMAIL_RE = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/;
const DISPLAY_EMAIL_RE = /^[^<>\r\n]{1,120}<([^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,})>$/;

export interface ContactBackendEnv {
  readonly nodeEnv: string;
  readonly vercelEnv: string | null;
  readonly siteUrl: string | null;
  readonly resendApiKey: string | null;
  readonly fromEmail: string | null;
  readonly toEmail: string | null;
  readonly replyToEmail: string | null;
  readonly autoReplyEnabled: boolean;
  readonly allowPreviewDelivery: boolean;
  readonly allowLocalDelivery: boolean;
  readonly allowedOrigins: readonly string[];
  readonly rateLimitEnabled: boolean;
  readonly rateLimitPerMinute: number;
  readonly rateLimitPerHour: number;
  readonly autoReplyLimitPerHour: number;
  readonly rateLimitFailClosed: boolean;
  readonly identifierSalt: string;
  readonly upstashRedisUrl: string | null;
  readonly upstashRedisToken: string | null;
  readonly turnstileSecretKey: string | null;
}

export type ContactDeliveryConfigStatus =
  | { readonly ready: true }
  | {
      readonly ready: false;
      readonly reason:
        | "missing_credentials"
        | "invalid_addresses"
        | "unsafe_deployment_config"
        | "preview_disabled"
        | "local_disabled";
      readonly missing: readonly string[];
    };

function parseBool(value: string | undefined, defaultValue: boolean): boolean {
  if (!value) return defaultValue;
  const normalized = value.trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") return true;
  if (normalized === "false" || normalized === "0" || normalized === "no") return false;
  return defaultValue;
}

function parsePositiveInt(value: string | undefined, fallback: number, max: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value.trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return fallback;
  return Math.min(parsed, max);
}

/**
 * Validates either a plain email (`contact@example.com`) or RFC-style display sender
 * (`Sumit Thakur Portfolio <contact@example.com>`) free of CRLF header injection characters.
 */
export function isValidConfiguredAddress(
  raw: string | null | undefined,
  allowDisplayName = false
): boolean {
  if (!raw || typeof raw !== "string") return false;
  if (/[\r\n\0]/.test(raw)) return false;
  const trimmed = raw.trim();
  if (SIMPLE_EMAIL_RE.test(trimmed)) return true;
  if (allowDisplayName && DISPLAY_EMAIL_RE.test(trimmed)) return true;
  return false;
}

export function loadContactBackendEnv(
  env: Record<string, string | undefined> = process.env
): ContactBackendEnv {
  const resendApiKey = env.RESEND_API_KEY?.trim() || null;
  const fromEmail = env.CONTACT_FROM_EMAIL?.trim() || null;
  const toEmail = env.CONTACT_TO_EMAIL?.trim() || null;
  const replyToEmail = env.CONTACT_REPLY_TO_EMAIL?.trim() || toEmail;

  const upstashRedisUrl = env.UPSTASH_REDIS_REST_URL?.trim() || null;
  const upstashRedisToken = env.UPSTASH_REDIS_REST_TOKEN?.trim() || null;
  const vercelEnv = env.VERCEL_ENV?.trim() || null;
  const siteUrl = env.NEXT_PUBLIC_SITE_URL?.trim() || null;
  const allowedOrigins = new Set<string>();

  for (const value of [siteUrl, ...(env.CONTACT_ALLOWED_ORIGIN?.split(",") ?? [])]) {
    const url = parseHttpOrigin(value);
    if (url && (vercelEnv !== "production" || url.protocol === "https:")) {
      allowedOrigins.add(url.origin);
    }
  }

  return {
    nodeEnv: env.NODE_ENV ?? "development",
    vercelEnv,
    siteUrl,
    resendApiKey,
    fromEmail,
    toEmail,
    replyToEmail,
    autoReplyEnabled: parseBool(env.CONTACT_AUTOREPLY_ENABLED, false),
    allowPreviewDelivery: parseBool(env.CONTACT_ALLOW_PREVIEW_DELIVERY, false),
    allowLocalDelivery: parseBool(env.CONTACT_ALLOW_LOCAL_DELIVERY, false),
    allowedOrigins: [...allowedOrigins],
    rateLimitEnabled: parseBool(env.CONTACT_RATE_LIMIT_ENABLED, true),
    rateLimitPerMinute: parsePositiveInt(env.CONTACT_RATE_LIMIT_PER_MINUTE, 3, 60),
    rateLimitPerHour: parsePositiveInt(env.CONTACT_RATE_LIMIT_PER_HOUR, 10, 300),
    autoReplyLimitPerHour: parsePositiveInt(env.CONTACT_AUTOREPLY_LIMIT_PER_HOUR, 2, 10),
    rateLimitFailClosed: parseBool(
      env.CONTACT_RATE_LIMIT_FAIL_CLOSED,
      vercelEnv === "production" || vercelEnv === "preview"
    ),
    identifierSalt: env.CONTACT_IDENTIFIER_SALT?.trim() || "portfolio-ephemeral-salt",
    upstashRedisUrl,
    upstashRedisToken,
    turnstileSecretKey: env.TURNSTILE_SECRET_KEY?.trim() || null,
  };
}

/**
 * Evaluates whether server-side Resend delivery is fully configured and permitted
 * in the current deployment environment.
 */
export function evaluateDeliveryConfig(config: ContactBackendEnv): ContactDeliveryConfigStatus {
  if (config.vercelEnv === "preview" && !config.allowPreviewDelivery) {
    return { ready: false, reason: "preview_disabled", missing: [] };
  }
  const hostedDelivery = config.vercelEnv === "production" || config.vercelEnv === "preview";
  if (!hostedDelivery && !config.allowLocalDelivery) {
    return { ready: false, reason: "local_disabled", missing: [] };
  }

  const missing: string[] = [];
  if (!config.resendApiKey) missing.push("RESEND_API_KEY");
  if (!config.fromEmail) missing.push("CONTACT_FROM_EMAIL");
  if (!config.toEmail) missing.push("CONTACT_TO_EMAIL");

  if (missing.length > 0) {
    return { ready: false, reason: "missing_credentials", missing };
  }

  if (
    !isValidConfiguredAddress(config.fromEmail, true) ||
    !isValidConfiguredAddress(config.toEmail, false) ||
    (config.replyToEmail && !isValidConfiguredAddress(config.replyToEmail, false))
  ) {
    return { ready: false, reason: "invalid_addresses", missing: [] };
  }

  if (hostedDelivery) {
    if (config.vercelEnv === "production" && !isProductionOriginConfigured(config.siteUrl ?? "")) {
      missing.push("NEXT_PUBLIC_SITE_URL");
    }
    if (!config.rateLimitEnabled) missing.push("CONTACT_RATE_LIMIT_ENABLED");
    if (!config.rateLimitFailClosed) missing.push("CONTACT_RATE_LIMIT_FAIL_CLOSED");
    if (parseHttpOrigin(config.upstashRedisUrl)?.protocol !== "https:") {
      missing.push("UPSTASH_REDIS_REST_URL");
    }
    if (!config.upstashRedisToken) missing.push("UPSTASH_REDIS_REST_TOKEN");
    if (config.identifierSalt.length < 32) missing.push("CONTACT_IDENTIFIER_SALT");
    if (missing.length > 0) {
      return { ready: false, reason: "unsafe_deployment_config", missing };
    }
  }

  return { ready: true };
}
