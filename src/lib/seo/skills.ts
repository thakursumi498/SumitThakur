import type { Metadata } from "next";
import { personalProfile } from "@/config/profile";
import { siteConfig } from "@/config/site";
import { skillsConfig } from "@/config/skills";
import { resolveRobotsDirectives } from "@/lib/seo/canonical";
import { buildPersonJsonLd } from "@/lib/seo/about";
import { absoluteUrl } from "@/lib/utils";
import type { PublishedSkillsPageData } from "@/types/technology";

/**
 * Generates truthful Next.js Metadata for `/skills` (Prompt 26 Section 86).
 *
 * Uses the existing approved `/opengraph-image`, avoids stuffing metadata with
 * unverified technology keywords, and keeps canonical URL strictly `/skills`
 * (ignoring client-side explorer filter query parameters).
 */
export function buildSkillsMetadata(data: PublishedSkillsPageData): Metadata {
  const fullTitle = `${skillsConfig.seo.title} — ${siteConfig.name}`;
  const description = skillsConfig.seo.description;
  const canonicalPath = skillsConfig.seo.canonicalPath;
  const images = [{ url: absoluteUrl("/opengraph-image"), alt: siteConfig.seo.ogImageAlt }];

  // Only include owner-approved published technology names in keywords when present
  const approvedKeywords =
    data.technologies.length > 0
      ? [
          siteConfig.name,
          siteConfig.primaryRole,
          ...data.technologies.slice(0, 10).map((tech) => tech.name),
        ]
      : [siteConfig.name, siteConfig.primaryRole, ...siteConfig.secondaryRoles];

  return {
    title: skillsConfig.seo.title,
    description,
    keywords: approvedKeywords,
    alternates: {
      canonical: canonicalPath,
    },
    robots: resolveRobotsDirectives(),
    openGraph: {
      type: "website",
      locale: siteConfig.seo.locale,
      url: absoluteUrl(canonicalPath),
      siteName: siteConfig.name,
      title: fullTitle,
      description,
      images,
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
 * Builds canonical Schema.org `@graph` JSON-LD for `/skills`:
 * - `BreadcrumbList` (`Home -> Skills`)
 * - Single canonical `Person` entity reusing `buildPersonJsonLd()` with ONLY
 *   owner-approved published technology names appended to `knowsAbout`.
 */
export function buildSkillsJsonLd(data: PublishedSkillsPageData) {
  const person = buildPersonJsonLd(personalProfile, [], {
    approvedTechnologies: data.technologies.map((tech) => tech.name),
  });
  const { "@context": _omitContext, ...personNode } = person;
  void _omitContext;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: absoluteUrl("/"),
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Skills",
            item: absoluteUrl(skillsConfig.seo.canonicalPath),
          },
        ],
      },
      personNode,
    ],
  };
}
