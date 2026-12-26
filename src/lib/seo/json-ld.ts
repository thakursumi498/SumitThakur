import { seoConfig } from "@/config/seo";
import { personalProfile } from "@/config/profile";
import { buildProjectJsonLd, serializeJsonLd } from "@/lib/projects/seo";
import { buildPersonJsonLd, type PersonJsonLd } from "@/lib/seo/about";
import { buildCanonicalUrl, normalizeCanonicalPath } from "@/lib/seo/canonical";
import type { Project } from "@/types";

export { serializeJsonLd };

export interface BreadcrumbItemInput {
  readonly name: string;
  readonly path: string;
}

export function getWebsiteEntityId(baseUrl?: string): string {
  return `${buildCanonicalUrl("/", baseUrl)}#website`;
}

export function getPersonEntityId(baseUrl?: string): string {
  return `${buildCanonicalUrl("/", baseUrl)}#person`;
}

export function getBreadcrumbEntityId(path: string, baseUrl?: string): string {
  const url = buildCanonicalUrl(path, baseUrl);
  return `${url}#breadcrumb`;
}

/**
 * Builds a clean Schema.org `BreadcrumbList` node matching real site navigation hierarchy
 * (Phase 9.1 Section 28).
 */
export function buildBreadcrumbJsonLd(items: readonly BreadcrumbItemInput[], baseUrl?: string) {
  const lastPath = items[items.length - 1]?.path ?? "/";
  return {
    "@type": "BreadcrumbList" as const,
    "@id": getBreadcrumbEntityId(lastPath, baseUrl),
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem" as const,
      position: idx + 1,
      name: item.name,
      item: buildCanonicalUrl(item.path, baseUrl),
    })),
  };
}

/**
 * Builds the canonical Schema.org `WebSite` entity (Phase 9.1 Section 25).
 * Strictly omits fake `SearchAction` markup since the portfolio has no site search route.
 */
export function buildWebsiteJsonLd(baseUrl?: string) {
  const rootUrl = buildCanonicalUrl("/", baseUrl);
  return {
    "@type": "WebSite" as const,
    "@id": getWebsiteEntityId(baseUrl),
    name: seoConfig.siteName,
    url: rootUrl,
    description: seoConfig.defaultDescription,
    inLanguage: seoConfig.language,
    publisher: {
      "@id": getPersonEntityId(baseUrl),
    },
    author: {
      "@id": getPersonEntityId(baseUrl),
    },
  };
}

/**
 * Strips `@context` from a standalone JSON-LD entity and assigns a stable `@id`
 * so `@graph` bundles remain valid without duplicate contexts or conflicting entities.
 */
export function toGraphPersonNode(person: PersonJsonLd, baseUrl?: string) {
  const { "@context": _omitContext, ...rest } = person;
  void _omitContext;
  return {
    "@id": getPersonEntityId(baseUrl),
    ...rest,
  };
}

/**
 * Homepage `@graph` structured data combining canonical `WebSite` + verified `Person`.
 */
export function buildHomePageJsonLd(baseUrl?: string) {
  const person = buildPersonJsonLd(personalProfile);
  return {
    "@context": "https://schema.org" as const,
    "@graph": [buildWebsiteJsonLd(baseUrl), toGraphPersonNode(person, baseUrl)],
  };
}

/**
 * About page `ProfilePage` structured data wrapping verified `Person` as `mainEntity`
 * + `BreadcrumbList` (`Home > About`) per Google Search documentation (Phase 9.1 Section 24).
 */
export function buildAboutProfilePageJsonLd(person: PersonJsonLd, baseUrl?: string) {
  const aboutUrl = buildCanonicalUrl("/about", baseUrl);
  return {
    "@context": "https://schema.org" as const,
    "@graph": [
      {
        "@type": "ProfilePage" as const,
        "@id": `${aboutUrl}#profilepage`,
        url: aboutUrl,
        name: `About ${seoConfig.siteName}`,
        description: person.description,
        inLanguage: seoConfig.language,
        isPartOf: { "@id": getWebsiteEntityId(baseUrl) },
        mainEntity: { "@id": getPersonEntityId(baseUrl) },
      },
      toGraphPersonNode(person, baseUrl),
      buildBreadcrumbJsonLd(
        [
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ],
        baseUrl
      ),
    ],
  };
}

export interface WorkCollectionItemInput {
  readonly slug: string;
  readonly name?: string;
  readonly title?: string;
  readonly summary?: string;
  readonly shortDescription?: string;
}

/**
 * Work archive `CollectionPage` + `ItemList` + `BreadcrumbList` structured data
 * linking directly to every published project's canonical URL.
 */
export function buildWorkCollectionJsonLd(
  projects: readonly WorkCollectionItemInput[],
  baseUrl?: string
) {
  const workUrl = buildCanonicalUrl("/work", baseUrl);
  return {
    "@context": "https://schema.org" as const,
    "@graph": [
      {
        "@type": "CollectionPage" as const,
        "@id": `${workUrl}#collection`,
        url: workUrl,
        name: `Selected Work — ${seoConfig.siteName}`,
        description:
          "Explore selected development projects, software applications, and technical case studies by Sumit Thakur.",
        inLanguage: seoConfig.language,
        isPartOf: { "@id": getWebsiteEntityId(baseUrl) },
        mainEntity: {
          "@type": "ItemList" as const,
          numberOfItems: projects.length,
          itemListElement: projects.map((project, idx) => ({
            "@type": "ListItem" as const,
            position: idx + 1,
            name: project.title ?? project.name ?? project.slug,
            description: project.summary ?? project.shortDescription ?? "",
            url: buildCanonicalUrl(`/work/${project.slug}`, baseUrl),
          })),
        },
      },
      buildBreadcrumbJsonLd(
        [
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
        ],
        baseUrl
      ),
    ] as const,
  };
}

/**
 * Dynamic project case study `@graph` combining verified project schema (`CreativeWork` /
 * `WebApplication` / `SoftwareApplication`) with `creator` entity reference and
 * `BreadcrumbList` (`Home > Work > Project Title`).
 */
export function buildProjectPageJsonLd(project: Project, baseUrl?: string) {
  const baseProject = buildProjectJsonLd(project);
  const { "@context": _omitContext, ...projectBody } = baseProject;
  void _omitContext;
  const projectPath = normalizeCanonicalPath(`/work/${project.slug}`);

  return {
    "@context": "https://schema.org" as const,
    "@graph": [
      {
        "@id": `${buildCanonicalUrl(projectPath, baseUrl)}#project`,
        ...projectBody,
        creator: {
          "@type": "Person" as const,
          "@id": getPersonEntityId(baseUrl),
          name: seoConfig.authorName,
          url: buildCanonicalUrl("/about", baseUrl),
        },
        isPartOf: { "@id": getWebsiteEntityId(baseUrl) },
      },
      buildBreadcrumbJsonLd(
        [
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: project.title, path: projectPath },
        ],
        baseUrl
      ),
    ] as const,
  };
}

/**
 * Lightweight standalone breadcrumb `@graph` for secondary pages (`/contact`, `/resume`, `/playground`).
 */
export function buildPageBreadcrumbJsonLd(pageName: string, pagePath: string, baseUrl?: string) {
  return {
    "@context": "https://schema.org" as const,
    "@graph": [
      buildBreadcrumbJsonLd(
        [
          { name: "Home", path: "/" },
          { name: pageName, path: pagePath },
        ],
        baseUrl
      ),
    ],
  };
}
