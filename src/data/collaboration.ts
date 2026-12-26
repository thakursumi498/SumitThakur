import "server-only";

import type {
  CollaborationOpportunityRecord,
  EngagementModelRecord,
  ProjectSuitabilityRecord,
} from "@/types/collaboration";

/**
 * Canonical Server-Only Collaboration Opportunities, Engagement Models & Suitability Registry
 * (Prompt 30 Sections 40–45, 74–76).
 *
 * STRICT ZERO-FABRICATION POLICY:
 * - All candidate entries remain `"pending-approval"` until Sumit Thakur confirms real
 *   freelance, startup, employment, and collaboration preferences.
 * - Zero fake availability claims, retainers, rates, or response-time promises.
 */
export const collaborationOpportunitiesRegistry: readonly CollaborationOpportunityRecord[] = [
  {
    id: "independent-builds",
    slug: "independent-builds",
    title: "Independent Product Builds",
    summary: "Turning defined product ideas into structured, maintainable web applications.",
    description:
      "End-to-end technical execution for web applications, SaaS foundations, and editorial sites when scope and technical fit align.",
    displayOrder: 1,
    publicationStatus: "pending-approval",
    engagementType: "Defined-scope project",
    inquiryType: "service",
    ctaLabel: "Discuss a project",
    privateNotes: "Awaiting owner confirmation of freelance/project availability.",
  },
  {
    id: "startup-collaboration",
    slug: "startup-collaboration",
    title: "Startup & Product Collaboration",
    summary: "Partnering with early-stage founders and product builders on core software.",
    description:
      "Contributing full-stack engineering, AI workflow integration, and responsive frontend craft to early product iterations.",
    displayOrder: 2,
    publicationStatus: "pending-approval",
    engagementType: "Technical collaboration",
    inquiryType: "collaboration",
    ctaLabel: "Explore collaboration",
    privateNotes: "Awaiting owner confirmation of startup collaboration preferences.",
  },
  {
    id: "engineering-opportunities",
    slug: "engineering-opportunities",
    title: "Software Engineering Opportunities",
    summary: "Connecting with engineering teams building ambitious web and AI products.",
    description:
      "Open to hearing about high-craft software engineering roles, internships, or technical partnerships aligned with full-stack and AI engineering.",
    displayOrder: 3,
    publicationStatus: "pending-approval",
    engagementType: "Professional opportunity",
    inquiryType: "professional-opportunity",
    ctaLabel: "Share an opportunity",
    privateNotes: "Awaiting owner confirmation of employment / internship preferences.",
  },
];

export const engagementModelsRegistry: readonly EngagementModelRecord[] = [
  {
    id: "model-defined-scope",
    title: "Defined-Scope Build",
    summary: "Focused execution around an agreed set of deliverables and boundaries.",
    description:
      "Well suited to standalone editorial websites, initial MVP foundations, or well-scoped feature modules.",
    displayOrder: 1,
    publicationStatus: "pending-approval",
    inquiryType: "service",
    privateNotes: "Awaiting owner confirmation.",
  },
  {
    id: "model-product-contribution",
    title: "Existing Product Contribution",
    summary: "Integrating into an active repository to ship features or modernize interfaces.",
    description:
      "Practical when an existing web platform needs cleaner UI craft, typed server endpoints, or scoped workflow automation.",
    displayOrder: 2,
    publicationStatus: "pending-approval",
    inquiryType: "collaboration",
    privateNotes: "Awaiting owner confirmation.",
  },
];

export const projectSuitabilityRegistry: readonly ProjectSuitabilityRecord[] = [
  {
    id: "suit-idea",
    title: "An idea that needs clear technical direction",
    description:
      "Exploring architecture tradeoffs and turning early concepts into working software.",
    displayOrder: 1,
    publicationStatus: "pending-approval",
    privateNotes: "Awaiting owner confirmation.",
  },
  {
    id: "suit-product",
    title: "A web application ready for thoughtful execution",
    description:
      "Building responsive interfaces, APIs, and persistent workflows with maintainability in mind.",
    displayOrder: 2,
    publicationStatus: "pending-approval",
    privateNotes: "Awaiting owner confirmation.",
  },
];
