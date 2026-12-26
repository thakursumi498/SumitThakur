import { NextResponse } from "next/server";
import { processContactSubmission } from "@/lib/contact/backend/service";
import { resolveContactServiceOptions } from "@/lib/contact/contactConfig";
import { getPublishedServicesPageData } from "@/lib/services/server";

/**
 * Node.js runtime guarantees native `node:crypto` HMAC hashing and official Resend SDK support.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Production-oriented Contact Inquiry Submission Endpoint (`POST /api/contact`, Phase 7.3).
 *
 * Delegates all request parsing, origin/CSRF checks, size limits, honeypot evaluation,
 * distributed rate limiting, optional Turnstile verification, discriminated Zod validation,
 * idempotency deduplication, safe email template rendering, Resend dispatch, and privacy-safe
 * structured logging to `processContactSubmission`.
 */
export async function POST(request: Request) {
  const servicesData = getPublishedServicesPageData();
  const activeServiceOptions = resolveContactServiceOptions(servicesData.services);

  const result = await processContactSubmission(request, {
    serviceOptions: activeServiceOptions,
  });

  return NextResponse.json(result.body, {
    status: result.status,
    headers: result.headers,
  });
}
