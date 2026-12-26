import type {
  Project,
  ProjectAssets,
  ProjectInput,
  ProjectLinks,
  ProjectSeo,
  ProjectTheme,
} from "@/types";

export const DEFAULT_PROJECT_THEME: Readonly<ProjectTheme> = {
  background: "#FFFFFF",
  foreground: "#1C1D20",
  accent: "#455CE9",
  coverBackground: "#1C1D20",
  mediaBackground: "#F1F1F1",
  navigationTheme: "light",
  buttonTheme: "blue",
  textContrastMode: "dark-on-light",
};

export const DARK_PROJECT_THEME_PRESET: Readonly<ProjectTheme> = {
  background: "#1C1D20",
  foreground: "#FFFFFF",
  accent: "#455CE9",
  coverBackground: "#141517",
  mediaBackground: "#25262A",
  navigationTheme: "dark",
  buttonTheme: "blue",
  textContrastMode: "light-on-dark",
};

function normalizeAssets(input?: Partial<ProjectAssets>): ProjectAssets {
  return {
    thumbnail: input?.thumbnail ?? null,
    hoverPreview: input?.hoverPreview ?? null,
    cover: input?.cover ?? null,
    coverVideo: input?.coverVideo ?? null,
    logo: input?.logo ?? null,
    desktopScreenshots: input?.desktopScreenshots ? [...input.desktopScreenshots] : [],
    mobileScreenshots: input?.mobileScreenshots ? [...input.mobileScreenshots] : [],
    gallery: input?.gallery ? [...input.gallery] : [],
    videos: input?.videos ? [...input.videos] : [],
    architectureDiagrams: input?.architectureDiagrams ? [...input.architectureDiagrams] : [],
  };
}

function normalizeLinks(input?: ProjectLinks): ProjectLinks {
  return {
    ...(input?.live ? { live: { ...input.live } } : {}),
    ...(input?.demo ? { demo: { ...input.demo } } : {}),
    ...(input?.github ? { github: { ...input.github } } : {}),
    ...(input?.documentation ? { documentation: { ...input.documentation } } : {}),
    ...(input?.appStore ? { appStore: { ...input.appStore } } : {}),
    ...(input?.playStore ? { playStore: { ...input.playStore } } : {}),
    ...(input?.other && input.other.length > 0
      ? { other: input.other.map((item) => ({ ...item })) }
      : {}),
  };
}

function normalizeTheme(input?: Partial<ProjectTheme>): ProjectTheme {
  const base =
    input?.textContrastMode === "light-on-dark" || input?.navigationTheme === "dark"
      ? DARK_PROJECT_THEME_PRESET
      : DEFAULT_PROJECT_THEME;

  return {
    background: input?.background ?? base.background,
    foreground: input?.foreground ?? base.foreground,
    accent: input?.accent ?? base.accent,
    coverBackground: input?.coverBackground ?? base.coverBackground,
    mediaBackground: input?.mediaBackground ?? base.mediaBackground,
    navigationTheme: input?.navigationTheme ?? base.navigationTheme,
    buttonTheme: input?.buttonTheme ?? base.buttonTheme,
    textContrastMode: input?.textContrastMode ?? base.textContrastMode,
  };
}

function normalizeSeo(input: ProjectInput): ProjectSeo {
  return {
    title: input.seo?.title,
    description: input.seo?.description,
    ogImage: input.seo?.ogImage ?? input.assets?.cover ?? null,
    keywords: input.seo?.keywords ? [...input.seo.keywords] : undefined,
    schemaType: input.seo?.schemaType ?? "CreativeWork",
    lastModified: input.seo?.lastModified,
  };
}

/**
 * Normalizes a concise authored `ProjectInput` into the canonical JSON-serializable `Project`
 * record shared across Homepage Selected Work, Work Archive, Floating Previews, Case Studies,
 * Sitemap, and Next-Project navigation.
 *
 * Guarantees:
 * - Zero duplicated authoring inside individual project files.
 * - Optional unverified fields remain `undefined` / `null` / empty (never fabricated).
 * - Internal editorial notes are excluded from runtime client payloads.
 */
export function defineProject(input: ProjectInput): Project {
  const theme = normalizeTheme(input.theme);
  const assets = normalizeAssets(input.assets);
  const links = normalizeLinks(input.links);
  const seo = normalizeSeo(input);
  const technologies = input.technologies ? [...input.technologies] : [];
  const categories = [...input.categories];
  const sections = input.sections ? [...input.sections] : [];
  const relatedSlugs = input.relatedSlugs ? [...input.relatedSlugs] : [];
  const screenshots = [
    ...assets.desktopScreenshots,
    ...assets.mobileScreenshots,
    ...assets.gallery,
  ];

  const verifiedLiveUrl = links.live && links.live.visibility === "public" ? links.live.url : null;
  const verifiedGithubUrl =
    links.github && links.github.visibility === "public" ? links.github.url : null;

  return {
    id: input.id,
    slug: input.slug,
    title: input.title,
    subtitle: input.subtitle,
    summary: input.summary,
    description: input.description,
    primaryCategory: input.primaryCategory,
    categories,
    tags: input.tags ? [...input.tags] : [],
    role: input.role,
    services: input.services ? [...input.services] : [],
    technologies,
    client: input.client,
    year: input.year,
    duration: input.duration,
    projectType: input.projectType,
    industry: input.industry,
    featured: input.featured,
    published: input.published,
    displayOrder: input.displayOrder,
    status: input.status,
    caseStudyStatus: input.caseStudyStatus,
    theme,
    assets,
    coverConfig: { ...(input.cover ?? {}) },
    links,
    sections,
    features: input.features ? [...input.features] : [],
    technologyUses: input.technologyUses ? [...input.technologyUses] : [],
    nextProjectSlug: input.nextProjectSlug,
    relatedSlugs,
    seo,

    // Synchronized plain-object aliases for Homepage, Work Archive, and Media components
    name: input.title,
    shortDescription: input.summary,
    category: input.primaryCategory,
    filterCategories: categories,
    techStack: technologies,
    backgroundColor: theme.coverBackground,
    thumbnail: assets.thumbnail,
    hoverPreview: assets.hoverPreview,
    coverImage: assets.cover,
    screenshots,
    previews: {
      desktop: assets.desktopScreenshots[0] ?? null,
      mobile: assets.mobileScreenshots[0] ?? null,
    },
    order: input.displayOrder,
    caseStudyAvailable: input.published,
    contentStatus: input.caseStudyStatus === "complete" ? "verified" : "draft",
    yearMeta: {
      value: input.year ?? null,
      status: input.year ? "verified" : "draft",
    },
    roleMeta: {
      value: input.role ?? null,
      status: input.role ? "verified" : "draft",
    },
    liveUrlMeta: {
      value: verifiedLiveUrl,
      status: verifiedLiveUrl ? "verified" : "draft",
    },
    githubUrlMeta: {
      value: verifiedGithubUrl,
      status: verifiedGithubUrl ? "verified" : "draft",
    },
    projectStatusMeta: {
      value: input.status,
      status: input.status === "unknown" ? "draft" : "verified",
    },
  };
}
