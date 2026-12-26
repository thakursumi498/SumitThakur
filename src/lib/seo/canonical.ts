import type { Metadata } from "next";
import { resolveIndexingEnabled, seoConfig } from "@/config/seo";
import { getBaseUrl } from "@/lib/utils";

/**
 * Normalizes internal route paths for deterministic canonical URLs (Phase 9.1 Section 15):
 * - Always begins with a single `/`
 * - Strips query parameters and `#hash` fragments so filter/prefill URLs canonicalize cleanly
 * - Enforces no trailing slash on non-root routes (`/` remains `/`)
 */
export function normalizeCanonicalPath(rawPath = "/"): string {
  const withoutHash = rawPath.split("#")[0] ?? "/";
  const withoutQuery = withoutHash.split("?")[0] ?? "/";
  const trimmed = withoutQuery.trim();

  if (!trimmed || trimmed === "/") {
    return "/";
  }

  const collapsed = `/${trimmed.replace(/^\/+/, "").replace(/\/{2,}/g, "/")}`;
  const withoutTrailing = collapsed.replace(/\/+$/, "");
  return withoutTrailing || "/";
}

/**
 * Produces an absolute canonical URL from a normalized internal path and the configured origin.
 */
export function buildCanonicalUrl(path = "/", baseUrl = getBaseUrl()): string {
  const origin = baseUrl.replace(/\/+$/, "");
  const normalized = normalizeCanonicalPath(path);
  return `${origin}${normalized}`;
}

/**
 * Computes consistent robots metadata honoring both environment-level indexing controls
 * (e.g., Vercel Preview deployments) and route-level visibility policies.
 */
export function resolveRobotsDirectives(options?: {
  readonly routeIndexable?: boolean;
  readonly follow?: boolean;
  readonly envIndexingEnabled?: boolean;
}): NonNullable<Metadata["robots"]> {
  const envEnabled = options?.envIndexingEnabled ?? resolveIndexingEnabled();
  const routeIndexable = options?.routeIndexable ?? true;
  const follow = options?.follow ?? true;

  if (!envEnabled) {
    return {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    };
  }

  return {
    index: routeIndexable,
    follow,
  };
}

export interface BuildRouteMetadataOptions {
  /** Short page title (rendered through `titleTemplate`, e.g. `"Selected Work"` -> `"Selected Work — Sumit Thakur"`) */
  readonly title: string;
  /** Optional explicit absolute title bypassing `titleTemplate` (used on homepage `/`) */
  readonly absoluteTitle?: string;
  readonly description: string;
  readonly canonicalPath: string;
  readonly openGraphType?: "website" | "article" | "profile";
  readonly keywords?: readonly string[];
  readonly routeIndexable?: boolean;
  readonly follow?: boolean;
  /**
   * Leave omitted when the route defines a colocated `opengraph-image.tsx` so Next.js 16
   * attaches the generated route-specific OG & Twitter image automatically.
   */
  readonly ogImages?: NonNullable<NonNullable<Metadata["openGraph"]>["images"]>;
}

/**
 * Shared route metadata builder enforcing consistent canonicals, OG/Twitter cards,
 * and environment-aware indexing directives across all public routes.
 */
export function buildRouteMetadata(options: BuildRouteMetadataOptions): Metadata {
  const canonicalPath = normalizeCanonicalPath(options.canonicalPath);
  const fullTitle = options.absoluteTitle ?? `${options.title} — ${seoConfig.siteName}`;
  const robots = resolveRobotsDirectives({
    routeIndexable: options.routeIndexable ?? true,
    follow: options.follow ?? true,
  });

  return {
    title: options.absoluteTitle ? { absolute: options.absoluteTitle } : options.title,
    description: options.description,
    ...(options.keywords && options.keywords.length > 0 ? { keywords: [...options.keywords] } : {}),
    alternates: {
      canonical: canonicalPath,
    },
    robots,
    openGraph: {
      type: options.openGraphType ?? "website",
      locale: seoConfig.locale,
      url: buildCanonicalUrl(canonicalPath),
      siteName: seoConfig.siteName,
      title: fullTitle,
      description: options.description,
      ...(options.ogImages ? { images: options.ogImages } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: options.description,
    },
  };
}
