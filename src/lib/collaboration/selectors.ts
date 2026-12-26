import { buildContactInquiryHref } from "@/lib/contact/inquiryContext";
import type {
  CollaborationOpportunityRecord,
  CollaborationPublicationStatus,
  CollaborationValidationIssue,
  EngagementModelRecord,
  ProjectSuitabilityRecord,
  PublishedCollaborationOpportunity,
  PublishedCollaborationSectionData,
  PublishedEngagementModel,
  PublishedProjectSuitabilityItem,
} from "@/types/collaboration";
import type { PublishedService } from "@/types/service";
import type { TechnologyRelatedProject } from "@/types/technology";

const KEBAB_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_STATUSES = new Set<CollaborationPublicationStatus>([
  "draft",
  "pending-approval",
  "published",
  "archived",
]);

const PROHIBITED_COLLAB_CLAIMS: readonly RegExp[] = [
  /\bguaranteed response\b/i,
  /\bfixed hourly rate\b/i,
  /\bunlimited support\b/i,
  /\bminimum budget\b/i,
];

function isPublishable(
  item: { readonly publicationStatus: string; readonly devSpecimen?: boolean },
  allowDev = false
): boolean {
  if (item.publicationStatus !== "published") return false;
  if (item.devSpecimen && !allowDev) return false;
  return true;
}

function sortByOrder<T extends { readonly displayOrder: number; readonly id: string }>(
  items: readonly T[]
): T[] {
  return [...items].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id));
}

export function validateCollaborationRegistry(input: {
  readonly opportunities: readonly CollaborationOpportunityRecord[];
  readonly engagementModels?: readonly EngagementModelRecord[];
  readonly suitabilityItems?: readonly ProjectSuitabilityRecord[];
  readonly knownServiceIds?: ReadonlySet<string>;
  readonly knownProjectIds?: ReadonlySet<string>;
}): readonly CollaborationValidationIssue[] {
  const issues: CollaborationValidationIssue[] = [];
  const oppIds = new Set<string>();
  const oppSlugs = new Set<string>();

  for (const opp of input.opportunities) {
    if (oppIds.has(opp.id)) {
      issues.push({
        scope: "opportunity",
        recordId: opp.id,
        field: "id",
        message: `Duplicate collaboration opportunity ID '${opp.id}'.`,
        severity: "error",
      });
    }
    oppIds.add(opp.id);

    if (!KEBAB_SLUG_RE.test(opp.slug)) {
      issues.push({
        scope: "opportunity",
        recordId: opp.id,
        field: "slug",
        message: `Opportunity slug '${opp.slug}' must be kebab-case.`,
        severity: "error",
      });
    }
    if (oppSlugs.has(opp.slug)) {
      issues.push({
        scope: "opportunity",
        recordId: opp.id,
        field: "slug",
        message: `Duplicate opportunity slug '${opp.slug}'.`,
        severity: "error",
      });
    }
    oppSlugs.add(opp.slug);

    if (!VALID_STATUSES.has(opp.publicationStatus)) {
      issues.push({
        scope: "opportunity",
        recordId: opp.id,
        field: "publicationStatus",
        message: `Unsupported publicationStatus '${opp.publicationStatus}'.`,
        severity: "error",
      });
    }

    const copy = `${opp.summary} ${opp.description}`;
    for (const pat of PROHIBITED_COLLAB_CLAIMS) {
      if (pat.test(copy)) {
        issues.push({
          scope: "opportunity",
          recordId: opp.id,
          field: "description",
          message: `Unsupported commercial claim matched '${pat.source}'.`,
          severity: "error",
        });
      }
    }

    if (input.knownServiceIds) {
      for (const sid of opp.relatedServiceIds ?? []) {
        if (!input.knownServiceIds.has(sid)) {
          issues.push({
            scope: "opportunity",
            recordId: opp.id,
            field: "relatedServiceIds",
            message: `Unknown service reference '${sid}'.`,
            severity: "warning",
          });
        }
      }
    }
    if (input.knownProjectIds) {
      for (const pid of opp.relatedProjectIds ?? []) {
        if (!input.knownProjectIds.has(pid)) {
          issues.push({
            scope: "opportunity",
            recordId: opp.id,
            field: "relatedProjectIds",
            message: `Unknown project reference '${pid}'.`,
            severity: "warning",
          });
        }
      }
    }
  }

  return issues;
}

export function buildCollaborationSectionData(input: {
  readonly opportunities: readonly CollaborationOpportunityRecord[];
  readonly engagementModels?: readonly EngagementModelRecord[];
  readonly suitabilityItems?: readonly ProjectSuitabilityRecord[];
  readonly publishedServices?: ReadonlyMap<string, PublishedService>;
  readonly publishedProjects?: ReadonlyMap<string, TechnologyRelatedProject>;
  readonly allowDevSpecimens?: boolean;
}): PublishedCollaborationSectionData {
  const allowDev = Boolean(input.allowDevSpecimens);

  const opportunities: PublishedCollaborationOpportunity[] = sortByOrder(
    input.opportunities.filter((o) => isPublishable(o, allowDev))
  ).map((opp, idx) => {
    const primarySvc = opp.relatedServiceIds?.[0]
      ? input.publishedServices?.get(opp.relatedServiceIds[0])
      : undefined;

    return {
      id: opp.id,
      slug: opp.slug,
      formattedNumber: String(idx + 1).padStart(2, "0"),
      title: opp.title,
      summary: opp.summary,
      description: opp.description,
      engagementType: opp.engagementType,
      suitableFor: opp.suitableFor ?? [],
      relatedProjects: (opp.relatedProjectIds ?? [])
        .map((pid) => input.publishedProjects?.get(pid))
        .filter((p): p is TechnologyRelatedProject => Boolean(p)),
      inquiryType: opp.inquiryType,
      ctaLabel: opp.ctaLabel ?? "Start a conversation",
      contactHref: buildContactInquiryHref({
        serviceSlug: primarySvc?.slug,
        inquiryType: opp.inquiryType,
        sourcePage: "services",
      }),
    };
  });

  const engagementModels: PublishedEngagementModel[] = sortByOrder(
    (input.engagementModels ?? []).filter((m) => isPublishable(m, allowDev))
  ).map((m, idx) => ({
    id: m.id,
    formattedNumber: String(idx + 1).padStart(2, "0"),
    title: m.title,
    summary: m.summary,
    description: m.description,
    contactHref: buildContactInquiryHref({
      inquiryType: m.inquiryType,
      sourcePage: "services",
    }),
  }));

  const suitabilityItems: PublishedProjectSuitabilityItem[] = sortByOrder(
    (input.suitabilityItems ?? []).filter((s) => isPublishable(s, allowDev))
  ).map((s, idx) => {
    const svc = s.relatedServiceId ? input.publishedServices?.get(s.relatedServiceId) : undefined;
    return {
      id: s.id,
      formattedNumber: String(idx + 1).padStart(2, "0"),
      title: s.title,
      description: s.description,
      contactHref: buildContactInquiryHref({
        serviceSlug: svc?.slug,
        inquiryType: svc ? "service" : "collaboration",
        sourcePage: "services",
      }),
    };
  });

  return {
    opportunities,
    engagementModels,
    suitabilityItems,
    hasPublishedContent:
      opportunities.length > 0 || engagementModels.length > 0 || suitabilityItems.length > 0,
  };
}
