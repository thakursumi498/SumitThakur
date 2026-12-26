import type { MetadataRoute } from "next";
import { resolveIndexingEnabled } from "@/config/seo";
import { buildCanonicalUrl } from "@/lib/seo/canonical";

/**
 * Environment-aware robots.txt (Phase 9.1 Sections 17–18).
 *
 * - Production (`indexingEnabled === true`): allows crawling public routes (and essential CSS/JS),
 *   disallows `/api/` and dev-only `/design-system`, and advertises `/sitemap.xml`.
 * - Preview / Noindex (`indexingEnabled === false`): preserves crawl access to public routes so
 *   crawlers can read `<meta name="robots" content="noindex, nofollow">` and `X-Robots-Tag`
 *   directives reliably (per Google Search Central guidance), while omitting the sitemap URL.
 */
export default function robots(): MetadataRoute.Robots {
  const indexingEnabled = resolveIndexingEnabled();

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/design-system"],
      },
    ],
    ...(indexingEnabled ? { sitemap: buildCanonicalUrl("/sitemap.xml") } : {}),
  };
}
