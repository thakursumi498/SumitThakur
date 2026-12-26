import { TECHNOLOGIES, type TechnologyId } from "@/config/technologies";
import type { ContentStatus, SkillGroup } from "@/types";

export interface TechnologyItem {
  id: string;
  name: string;
  categoryId: TechnologyCategoryId;
  shortMark: string;
}

export type TechnologyCategoryId =
  "frontend" | "backend" | "database" | "ai-automation" | "cloud-deployment";

export interface TechnologyCategoryGroup {
  id: TechnologyCategoryId;
  index: string;
  title: string;
  items: readonly TechnologyItem[];
  contentStatus: ContentStatus;
}

function fromCanonical(id: TechnologyId, categoryId: TechnologyCategoryId): TechnologyItem {
  const entry = TECHNOLOGIES[id];
  return {
    id: entry.id,
    name: entry.name,
    categoryId,
    shortMark: entry.shortName,
  };
}

/**
 * Editable candidate technology catalog derived directly from the single canonical
 * vocabulary in `src/config/technologies.ts` (eliminating duplicate definitions).
 * Marked `contentStatus: "draft"` — public Skills rendering consumes `src/data/technologies.ts`.
 */
export const technologyCategories: readonly TechnologyCategoryGroup[] = [
  {
    id: "frontend",
    index: "01",
    title: "Frontend",
    contentStatus: "draft",
    items: [
      fromCanonical("react", "frontend"),
      fromCanonical("nextjs", "frontend"),
      fromCanonical("typescript", "frontend"),
      fromCanonical("tailwindcss", "frontend"),
      fromCanonical("javascript", "frontend"),
    ],
  },
  {
    id: "backend",
    index: "02",
    title: "Backend",
    contentStatus: "draft",
    items: [
      fromCanonical("nodejs", "backend"),
      fromCanonical("express", "backend"),
      fromCanonical("python", "backend"),
      fromCanonical("fastapi", "backend"),
    ],
  },
  {
    id: "database",
    index: "03",
    title: "Database",
    contentStatus: "draft",
    items: [
      fromCanonical("mongodb", "database"),
      fromCanonical("postgresql", "database"),
      fromCanonical("redis", "database"),
    ],
  },
  {
    id: "ai-automation",
    index: "04",
    title: "AI & Automation",
    contentStatus: "draft",
    items: [fromCanonical("openai-api", "ai-automation"), fromCanonical("n8n", "ai-automation")],
  },
  {
    id: "cloud-deployment",
    index: "05",
    title: "Cloud & Deployment",
    contentStatus: "draft",
    items: [
      fromCanonical("docker", "cloud-deployment"),
      fromCanonical("vercel", "cloud-deployment"),
      fromCanonical("github", "cloud-deployment"),
    ],
  },
];

export const allCandidateTechnologies: readonly TechnologyItem[] = technologyCategories.flatMap(
  (group) => group.items
);

/**
 * High-level positioning capability groups aligned with Sumit Thakur's verified positioning
 * in `siteConfig`. Used by the `/resume` scaffold until the dedicated Resume prompt.
 */
export const skillGroups: readonly SkillGroup[] = [
  {
    id: "frontend-creative",
    title: "Frontend & Creative Engineering",
    description:
      "Editorial interfaces, responsive typography, motion systems, and component-driven web applications.",
    items: [
      "Component & Interface Engineering",
      "Responsive Editorial Layouts",
      "Motion & Interaction Craft",
      "Accessibility & Core Web Vitals",
    ],
    contentStatus: "draft",
  },
  {
    id: "fullstack-saas",
    title: "Full-Stack & SaaS Product Architecture",
    description:
      "End-to-end digital product systems built for clarity, operational reliability, and maintainability.",
    items: [
      "Full-Stack Web Applications",
      "Typed API & Data Boundaries",
      "Multi-Role SaaS Workflows",
      "Structured Production Tooling",
    ],
    contentStatus: "draft",
  },
  {
    id: "ai-automation",
    title: "AI & Automation Systems",
    description:
      "Applied conversational AI, business messaging automation, and intelligent workflow orchestration.",
    items: [
      "Conversational AI Workflows",
      "Messaging & Campaign Automation",
      "Applied AI & ML Foundations",
      "API & Webhook Orchestration",
    ],
    contentStatus: "draft",
  },
];
