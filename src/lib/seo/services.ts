import type { Metadata } from "next";
import { personalProfile } from "@/config/profile";
import { servicesConfig } from "@/config/services";
import { siteConfig } from "@/config/site";
import { resolveRobotsDirectives } from "@/lib/seo/canonical";
import { buildPersonJsonLd } from "@/lib/seo/about";
import { absoluteUrl } from "@/lib/utils";
import type { PublishedServicesPageData } from "@/types/service";

/**
 * Generates truthful Next.js Metadata for `/services` (Prompt 28 Section 90).
 *
 * - Sets `robots.index = hasPublishedServices` so an unpublished services shell is not
 *   indexed as a thin commercial directory while owner approval is pending.
 * - Uses approved `/opengraph-image` and never includes unapproved offerings in metadata.
 */
export function buildServicesMetadata(data: PublishedServicesPageData): Metadata {
  const hasServices = data.services.length > 0;
  const fullTitle = `${servicesConfig.seo.title} — ${siteConfig.name}`;
  const description = hasServices
    ? servicesConfig.seo.publishedDescription
    : servicesConfig.seo.unpublishedDescription;
  const canonicalPath = servicesConfig.seo.canonicalPath;
  const images = [{ url: absoluteUrl("/opengraph-image"), alt: siteConfig.seo.ogImageAlt }];

  return {
    title: servicesConfig.seo.title,
    description,
    alternates: { canonical: canonicalPath },
    robots: resolveRobotsDirectives({ routeIndexable: hasServices }),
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
 * Builds truthful Schema.org `@graph` JSON-LD for `/services` (Prompt 28 Section 91).
 *
 * - Emits `BreadcrumbList` (`Home -> Services`).
 * - Emits `Service` entries ONLY for owner-approved published services using verified
 *   `Person` provider identity — zero invented pricing, address, phone, ratings, or
 *   fake Organization/LocalBusiness claims.
 */
export function buildServicesJsonLd(data: PublishedServicesPageData) {
  const person = buildPersonJsonLd(personalProfile);
  const { "@context": _omitContext, ...personNode } = person;
  void _omitContext;

  const serviceNodes = data.services.map((service) => ({
    "@type": "Service",
    name: service.title,
    description: service.summary,
    serviceType: service.categoryLabel,
    url: absoluteUrl(`${servicesConfig.seo.canonicalPath}#${service.anchorId}`),
    provider: {
      "@type": "Person",
      name: siteConfig.name,
      url: absoluteUrl("/about"),
    },
  }));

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
            name: "Services",
            item: absoluteUrl(servicesConfig.seo.canonicalPath),
          },
        ],
      },
      personNode,
      ...serviceNodes,
    ],
  };
}
