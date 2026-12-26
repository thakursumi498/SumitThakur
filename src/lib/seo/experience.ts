import type { Metadata } from "next";
import { personalProfile } from "@/config/profile";
import { siteConfig } from "@/config/site";
import type { ExperiencePageData } from "@/lib/experience/registry";
import { resolveRobotsDirectives } from "@/lib/seo/canonical";
import { buildPersonJsonLd, type PersonJsonLd } from "@/lib/seo/about";
import { absoluteUrl } from "@/lib/utils";

/**
 * Generates truthful Next.js Metadata for `/experience` (Prompt 23 Section 82).
 * Avoids indexing an empty placeholder route (`robots.index = hasRoles`) until
 * verified professional history records are approved and published.
 */
export function buildExperienceMetadata(history: ExperiencePageData): Metadata {
  const hasRoles = history.roles.length > 0;
  const fullTitle = `Experience — ${siteConfig.name}`;
  const description = hasRoles
    ? `Explore the professional experience, technical contributions, and career journey of ${siteConfig.name}.`
    : `Explore the engineering focus and selected projects of ${siteConfig.name}, ${siteConfig.primaryRole}.`;
  const images = [{ url: absoluteUrl("/opengraph-image"), alt: siteConfig.seo.ogImageAlt }];

  return {
    title: "Experience",
    description,
    alternates: { canonical: "/experience" },
    robots: resolveRobotsDirectives({ routeIndexable: hasRoles }),
    openGraph: {
      title: fullTitle,
      description,
      images,
      url: absoluteUrl("/experience"),
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.seo.locale,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images,
    },
  };
}

/**
 * Builds the canonical Schema.org `Person` JSON-LD for `/experience` (Prompt 23 Section 83).
 * Reuses `buildPersonJsonLd()` so `/about` and `/experience` never declare conflicting entities.
 */
export function buildExperiencePersonJsonLd(history: ExperiencePageData): PersonJsonLd {
  return buildPersonJsonLd(personalProfile, history.roles);
}
