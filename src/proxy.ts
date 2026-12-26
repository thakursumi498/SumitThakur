import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js 16 Proxy guard blocking internal development-only routes in production.
 * Scoped exclusively via matcher so static assets and public routes incur zero overhead.
 */
export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.rewrite(new URL("/__dev-route-disabled__", request.url), {
      status: 404,
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/design-system", "/design-system/:path*"],
};
