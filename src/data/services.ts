import "server-only";

import type { ServiceRecord } from "@/types/service";

/**
 * Canonical Server-Only Professional Services Registry (Prompt 28 Sections 7–8, 93–95).
 *
 * STRICT ZERO-FABRICATION & PUBLICATION GATING POLICY:
 * - Only entries with `publicationStatus: "published"` appear publicly on `/services`,
 *   Homepage `HomeServicesPreview`, `/sitemap.xml`, contact service options, or structured data.
 * - Candidate services below remain strictly `"pending-approval"` until Sumit Thakur directly
 *   confirms which commercial/collaboration services he genuinely offers, which deliverables
 *   apply, and which published case studies support each offering.
 * - Internal notes (`privateNotes`) never cross into client bundles.
 * - Non-authentic development fixtures for UI/motion testing live exclusively in
 *   `/design-system?section=services` (HTTP 404 in production).
 */
export const serviceRegistry: readonly ServiceRecord[] = [
  {
    id: "full-stack-development",
    slug: "full-stack-development",
    title: "Full-Stack Development",
    shortTitle: "Full-Stack",
    summary:
      "Building cohesive web applications across frontend interfaces, typed backend logic, and structured data layers.",
    description:
      "End-to-end engineering for web applications requiring clear interface craft, structured server routes, and maintainable relational data models.",
    category: "frontend",
    categoryLabel: "Web Engineering",
    displayOrder: 1,
    featured: true,
    publicationStatus: "pending-approval",
    privateNotes:
      "Awaiting owner confirmation of freelance/commercial availability, approved deliverables, and project stack evidence (docs/SERVICE_CONTENT_QUESTIONNAIRE.md).",
  },
  {
    id: "ai-intelligent-automation",
    slug: "ai-intelligent-automation",
    title: "AI & Intelligent Automation",
    shortTitle: "AI & Automation",
    summary:
      "Integrating practical language-model features, conversational workflows, and API-driven automation into real operations.",
    description:
      "Designing and building AI-assisted workflows, conversational interfaces, and webhook automation pipelines tailored to concrete operational problems.",
    category: "ai-ml",
    categoryLabel: "AI & Workflows",
    displayOrder: 2,
    featured: false,
    publicationStatus: "pending-approval",
    privateNotes:
      "Awaiting owner confirmation of AI service scope, approved deliverables, and verified project links.",
  },
  {
    id: "saas-digital-products",
    slug: "saas-digital-products",
    title: "SaaS & Digital Product Development",
    shortTitle: "Digital Products",
    summary:
      "Turning early product concepts into structured, usable web applications built for clear day-to-day workflows.",
    description:
      "Collaborating on MVP foundations, role-based application dashboards, onboarding flows, and iterative feature architecture.",
    category: "architecture",
    categoryLabel: "Product Engineering",
    displayOrder: 3,
    featured: false,
    publicationStatus: "pending-approval",
    privateNotes:
      "Awaiting owner confirmation of SaaS offering scope and approved project evidence.",
  },
  {
    id: "creative-web-development",
    slug: "creative-web-development",
    title: "Creative Web Development",
    shortTitle: "Creative Web",
    summary:
      "Crafting distinctive editorial websites where strong typography, responsive engineering, and restrained motion come together.",
    description:
      "Building personal portfolios, brand flagships, and interactive product pages with disciplined performance, accessibility, and GSAP/Lenis choreography.",
    category: "creative",
    categoryLabel: "Creative Frontend",
    displayOrder: 4,
    featured: false,
    publicationStatus: "pending-approval",
    privateNotes:
      "Awaiting owner confirmation of creative web offering and approved visual assets.",
  },
  {
    id: "backend-api-engineering",
    slug: "backend-api-engineering",
    title: "Backend & API Engineering",
    shortTitle: "Backend & APIs",
    summary:
      "Developing reliable server application logic, database schemas, and third-party API integrations supporting modern products.",
    description:
      "Structured REST APIs, typed validation boundaries, database modeling, and external webhook/service integrations built for clarity and maintainability.",
    category: "backend",
    categoryLabel: "Server Systems",
    displayOrder: 5,
    featured: false,
    publicationStatus: "pending-approval",
    privateNotes:
      "Awaiting owner confirmation on whether Backend & API Engineering should stand alone or merge with Full-Stack Development.",
  },
];
