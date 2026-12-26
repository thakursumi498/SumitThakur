export type FAQPublicationStatus = "draft" | "pending-approval" | "published" | "archived";

export type FAQCategoryId =
  | "general"
  | "services"
  | "technical"
  | "process"
  | "collaboration"
  | "delivery-support"
  | "commercial";

export interface FAQCategoryRecord {
  readonly id: FAQCategoryId;
  readonly label: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly displayOrder: number;
}

export interface FAQCategoryCount {
  readonly id: FAQCategoryId;
  readonly label: string;
  readonly shortLabel: string;
  readonly count: number;
}

/**
 * Exhaustive 8-variant discriminated union for structured FAQ answer content (Prompt 30 Section 8).
 * Strictly avoids raw HTML / `dangerouslySetInnerHTML`.
 */
export type FAQAnswerBlock =
  | { readonly type: "paragraph"; readonly text: string }
  | { readonly type: "unordered-list"; readonly items: readonly string[] }
  | { readonly type: "ordered-list"; readonly items: readonly string[] }
  | {
      readonly type: "internal-link";
      readonly label: string;
      readonly href: string;
      readonly transitionTitle?: string;
    }
  | { readonly type: "external-link"; readonly label: string; readonly href: string }
  | { readonly type: "related-service"; readonly serviceId: string; readonly label?: string }
  | { readonly type: "related-project"; readonly projectId: string; readonly label?: string }
  | { readonly type: "related-process-stage"; readonly stageId: string; readonly label?: string };

export interface FAQItemRecord {
  readonly id: string;
  readonly slug: string;
  readonly question: string;
  readonly answer: readonly FAQAnswerBlock[];
  readonly categoryId: FAQCategoryId;
  readonly displayOrder: number;
  readonly publicationStatus: FAQPublicationStatus;
  readonly shortAnswer?: string;
  readonly keywords?: readonly string[];
  readonly relatedServiceIds?: readonly string[];
  readonly relatedCapabilityIds?: readonly string[];
  readonly relatedTechnologyIds?: readonly string[];
  readonly relatedProjectIds?: readonly string[];
  readonly relatedProcessStageIds?: readonly string[];
  readonly featured?: boolean;
  readonly lastReviewedAt?: string;
  readonly devSpecimen?: boolean;
  readonly privateNotes?: string;
}

export interface PublishedFAQResolvedLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly transitionTitle?: string;
  readonly external?: boolean;
  readonly kind: "service" | "project" | "process" | "internal" | "external";
}

export type PublishedFAQAnswerBlock =
  | { readonly type: "paragraph"; readonly text: string }
  | { readonly type: "unordered-list"; readonly items: readonly string[] }
  | { readonly type: "ordered-list"; readonly items: readonly string[] }
  | { readonly type: "link"; readonly link: PublishedFAQResolvedLink };

export interface PublishedFAQItem {
  readonly id: string;
  readonly slug: string;
  readonly anchorId: string;
  readonly formattedNumber: string;
  readonly question: string;
  readonly answer: readonly PublishedFAQAnswerBlock[];
  readonly searchableText: string;
  readonly categoryId: FAQCategoryId;
  readonly categoryLabel: string;
  readonly displayOrder: number;
  readonly shortAnswer?: string;
  readonly keywords: readonly string[];
  readonly relatedServiceIds: readonly string[];
  readonly relatedLinks: readonly PublishedFAQResolvedLink[];
  readonly featured: boolean;
}

export interface PublishedFAQSectionData {
  readonly items: readonly PublishedFAQItem[];
  readonly categories: readonly FAQCategoryCount[];
  readonly totalPublishedCount: number;
  readonly showCategories: boolean;
  readonly showSearch: boolean;
}

export type FAQAccordionMode = "single" | "multiple";

export interface FAQAccordionState {
  readonly expandedIds: readonly string[];
}

export type FAQAccordionAction =
  | { readonly type: "toggle"; readonly faqId: string; readonly mode: FAQAccordionMode }
  | { readonly type: "expand"; readonly faqId: string; readonly mode: FAQAccordionMode }
  | { readonly type: "collapse"; readonly faqId: string }
  | { readonly type: "collapse-all" }
  | { readonly type: "prune"; readonly visibleIds: ReadonlySet<string> };

export interface FAQValidationIssue {
  readonly scope: "faq" | "answer-block" | "category";
  readonly recordId: string;
  readonly field: string;
  readonly message: string;
  readonly severity: "error" | "warning";
}
