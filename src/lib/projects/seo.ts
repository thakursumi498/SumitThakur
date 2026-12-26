import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { buildCanonicalUrl, resolveRobotsDirectives } from "@/lib/seo/canonical";
import { absoluteUrl } from "@/lib/utils";
import type { Project } from "@/types";
import { getProjectTechnologies } from "./caseStudyContent";
import { getPublicProjectLinks } from "./validateProject";

/**
 * Generates dynamic Next.js Metadata for a published project case study route
 * (Prompt 17 Section 37 + Phase 9.1 Sections 08, 15, 20).
 *
 * Uses verified title/summary, canonical `/work/[slug]`, and explicit `project.seo.ogImage`
 * when configured; otherwise omits `openGraph.images` so Next.js 16 attaches the colocated
 * branded dynamic `/work/[slug]/opengraph-image` card automatically.
 */
export function buildProjectMetadata(project: Project): Metadata {
  const title = project.seo.title ?? project.title;
  const fullTitle = `${title} — ${siteConfig.name}`;
  const description = project.seo.description ?? project.summary;
  const canonicalPath = `/work/${project.slug}`;
  const rawCustomOgImage = project.seo.ogImage;
  const customOgImage =
    rawCustomOgImage && !rawCustomOgImage.src.startsWith("/images/demo/")
      ? rawCustomOgImage
      : undefined;

  const images = customOgImage
    ? [
        {
          url: customOgImage.src.startsWith("http")
            ? customOgImage.src
            : absoluteUrl(customOgImage.src),
          width: customOgImage.width,
          height: customOgImage.height,
          alt: customOgImage.alt,
        },
      ]
    : undefined;

  return {
    title,
    description,
    keywords: project.seo.keywords
      ? [...project.seo.keywords]
      : [project.title, project.primaryCategory, siteConfig.name],
    alternates: {
      canonical: canonicalPath,
    },
    robots: resolveRobotsDirectives({ routeIndexable: project.published }),
    openGraph: {
      type: "article",
      locale: siteConfig.seo.locale,
      url: buildCanonicalUrl(canonicalPath),
      siteName: siteConfig.name,
      title: fullTitle,
      description,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(images ? { images: images.map((img) => img.url) } : {}),
    },
  };
}

export interface ProjectJsonLd {
  "@context": "https://schema.org";
  "@type": Project["seo"]["schemaType"];
  name: string;
  description: string;
  url: string;
  applicationCategory?: string;
  genre?: string;
  image?: string;
  sameAs?: readonly string[];
  keywords?: string;
}

/**
 * Builds truthful Schema.org JSON-LD using ONLY verified properties (Prompt 17 Section 38).
 * Never emits fabricated ratings, reviews, pricing, awards, release dates, or user counts.
 */
export function buildProjectJsonLd(project: Project): ProjectJsonLd {
  const canonicalUrl = absoluteUrl(`/work/${project.slug}`);
  const publicLinks = getPublicProjectLinks(project).map((link) => link.url);
  const cover = project.seo.ogImage ?? project.assets.cover;
  const isAppType =
    project.seo.schemaType === "SoftwareApplication" || project.seo.schemaType === "WebApplication";

  const jsonLd: ProjectJsonLd = {
    "@context": "https://schema.org",
    "@type": project.seo.schemaType,
    name: project.title,
    description: project.seo.description ?? project.summary,
    url: canonicalUrl,
  };

  if (isAppType) {
    jsonLd.applicationCategory = project.primaryCategory;
  } else {
    jsonLd.genre = project.primaryCategory;
  }

  if (cover?.src) {
    jsonLd.image = cover.src.startsWith("http") ? cover.src : absoluteUrl(cover.src);
  }

  if (publicLinks.length > 0) {
    jsonLd.sameAs = publicLinks;
  }

  const technologies = new Set([
    ...project.technologies,
    ...getProjectTechnologies(project).map(({ name }) => name),
  ]);
  if (technologies.size > 0) jsonLd.keywords = [...technologies].join(", ");

  return jsonLd;
}

/**
 * Safely serializes JSON-LD to avoid HTML script-closing injection (`</script>`).
 */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
