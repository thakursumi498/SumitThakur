import type { AboutRelatedDestination } from "@/types/personal";
import type { TechnologyUsageStatus } from "@/types/technology";

/**
 * Centralized Skills & Technologies Page Configuration & Motion Tokens
 * (Prompt 26 Sections 83–84).
 *
 * Content-dependent sections automatically omit themselves when zero owner-approved
 * records exist — setting `enabled: true` never renders empty grids or placeholder cards.
 */
export const skillsConfig = {
  hero: {
    enabled: true,
    theme: "light" as const,
    eyebrow: "Skills & Technologies",
    headline: "The tools behind the things I build.",
    supportingStatement:
      "A focused overview of the engineering disciplines, tools, and architectures behind full-stack software, applied AI automation, and crafted web experiences.",
    showTechnologyCount: true,
  },
  featured: {
    enabled: true,
    eyebrow: "My Primary Stack",
    headline: "The technologies I build with.",
    supportingStatement:
      "Core languages, frameworks, and tools selected for clarity, reliability, and maintainability.",
    maximumItems: 8,
  },
  explorer: {
    enabled: true,
    eyebrow: "Technology Ecosystem",
    headline: "Explore my stack.",
    supportingStatement:
      "Filter by discipline, search by name or alias, and inspect verified project usage.",
    defaultView: "grid" as const,
    searchEnabled: true,
    categoryFilterEnabled: true,
    usageFilterEnabled: true,
    urlStateEnabled: true,
    detailsEnabled: true,
  },
  technologyCard: {
    monochromeDefault: true,
    brandColorOnHover: true,
    magneticEnabled: false,
  },
  capabilities: {
    enabled: true,
    theme: "dark" as const,
    eyebrow: "Beyond The Tools",
    headline: "What I do with technology.",
    supportingStatement:
      "Tools matter most in service of real systems — dependable interfaces, clean server boundaries, and practical automation.",
  },
  currentlyExploring: {
    enabled: true,
    eyebrow: "Always Learning",
    headline: "What I’m exploring next.",
    supportingStatement:
      "Technologies and paradigms currently under active exploration — clearly separated from established project tools.",
    requiresApprovedContent: true,
  },
  marquee: {
    enabled: false,
    speed: 40,
  },
  homePreview: {
    enabled: true,
    eyebrow: "Tools of the Craft",
    headline: "Built with curiosity. Powered by technology.",
    supportingStatement:
      "Selected core technologies used across full-stack applications, AI systems, and modern web interfaces.",
    ctaLabel: "Explore my skills",
    ctaHref: "/skills",
    maximumItems: 8,
  },
  conclusion: {
    enabled: true,
    theme: "dark" as const,
    sectionLabel: "From Technology To Impact",
    headline: "Good tools. Better ideas.",
    supportingStatement:
      "Explore how engineering decisions and modern software tools come together across real digital products.",
    primaryCtaLabel: "Explore my work",
    primaryCtaHref: "/work",
    primaryCtaTransitionTitle: "Work",
  },
  seo: {
    title: "Skills & Technologies",
    description:
      "Explore the technologies, engineering disciplines, and capabilities behind Sumit Thakur’s full-stack software, AI automation, and web products.",
    canonicalPath: "/skills",
  },
} as const;

export const skillsMotionConfig = {
  heroHeadlineDuration: 1.05,
  heroHeadlineStagger: 0.1,
  heroDescriptionDuration: 0.7,
  heroDividerDuration: 0.8,
  technologyRevealDuration: 0.75,
  technologyRevealStagger: 0.06,
  technologyHoverDuration: 0.35,
  technologyHoverScale: 1.08,
  technologyHoverY: -4,
  filterTransitionDuration: 0.55,
  viewTransitionDuration: 0.62,
  cardEnterScale: 0.96,
  detailsEnterDuration: 0.48,
  detailsExitDuration: 0.34,
  detailsContentStagger: 0.055,
  capabilityRevealDuration: 0.8,
  capabilityRevealStagger: 0.1,
  marqueeSpeed: 40,
  conclusionHeadlineDuration: 1.0,
} as const;

/**
 * Qualitative usage labels — strictly excludes numerical percentages or mastery rankings.
 */
export const TECHNOLOGY_USAGE_LABELS: Readonly<Record<TechnologyUsageStatus, string | null>> = {
  primary: "Primary stack",
  regular: "Regular use",
  "project-based": "Used in projects",
  familiar: "Familiar with",
  exploring: "Currently exploring",
  unknown: null,
};

/**
 * Verified related destinations for SkillsConclusion (excludes unfinished Services page).
 */
export const SKILLS_CONCLUSION_RELATED_LINKS: readonly AboutRelatedDestination[] = [
  {
    id: "work",
    label: "Work archive",
    description: "Inspect full-stack platforms, AI agents, and digital products.",
    href: "/work",
    transitionTitle: "Work",
  },
  {
    id: "about",
    label: "About Sumit",
    description: "Background, academic foundation, and engineering perspective.",
    href: "/about",
    transitionTitle: "About",
  },
  {
    id: "experience",
    label: "Experience",
    description: "Career overview, technical focus, and project links.",
    href: "/experience",
    transitionTitle: "Experience",
  },
  {
    id: "contact",
    label: "Get in touch",
    description: "Start a direct conversation about roles, builds, or collaborations.",
    href: "/contact",
    transitionTitle: "Contact",
  },
] as const;
