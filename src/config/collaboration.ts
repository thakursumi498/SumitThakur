import type { ContactInquiryType } from "@/types/contact-inquiry";

export const CONTACT_INQUIRY_TYPE_LABELS: Readonly<Record<ContactInquiryType, string>> = {
  service: "Service Inquiry",
  collaboration: "Technical Collaboration",
  "professional-opportunity": "Professional Opportunity",
  general: "General Inquiry",
};

/**
 * Centralized Collaboration Opportunities & Contact Transition config (Prompt 30 Sections 40–60).
 */
export const collaborationConfig = {
  enabled: true,
  sectionAnchor: "collaboration",
  opportunities: {
    eyebrow: "Ways to Work Together",
    headline: "Different ideas.\nDifferent possibilities.",
    supportingCopy:
      "Every collaboration depends on goals, timing, and technical fit. Start a conversation to explore what makes sense.",
  },
  engagementModels: {
    eyebrow: "Engagement Formats",
    headline: "Flexible ways\nto collaborate.",
  },
  suitability: {
    eyebrow: "Project Contexts",
    headline: "Where I can add\nmeaningful value.",
  },
  skillsConclusion: {
    eyebrow: "Beyond the Stack",
    headline: "Technology is only\npart of the story.",
    supportingCopy:
      "The right tools matter most when paired with clear product thinking, maintainable systems, and thoughtful execution.",
  },
} as const;

export const collaborationMotionConfig = {
  collaborationRowDuration: 0.75,
  collaborationRowStagger: 0.08,
  contactHeadingDuration: 1.1,
  contactHeadingStagger: 0.1,
  contactButtonDuration: 0.8,
  contactButtonInitialScale: 0.85,
  contactButtonParallax: 35,
  magneticDisplacement: 20,
  magneticInnerDisplacement: 7,
} as const;
