import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/**
 * Minimal operational health check (`GET /api/health`, Phase 10.1 Section 40).
 *
 * Performs zero external/third-party calls and exposes zero environment variables,
 * secret names, provider states, or internal infrastructure details.
 */
export function GET() {
  return NextResponse.json(
    { ok: true, status: "healthy" },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    }
  );
}
