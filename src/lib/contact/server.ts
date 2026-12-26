import "server-only";

import { contactConfig } from "@/config/contact";
import { siteConfig } from "@/config/site";
import { resolveServerApprovedAvatar, resolveServerProjectAssets } from "@/lib/assets/server";
import { evaluateDeliveryConfig, loadContactBackendEnv } from "@/lib/contact/backend/config";
import {
  getVerifiedContactDetails,
  getVerifiedSocialLinks,
  resolveContactServiceOptions,
  resolveInitialContactSelection,
} from "@/lib/contact/contactConfig";
import { parseContactInquiryContext } from "@/lib/contact/inquiryContext";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { getPublishedServicesPageData } from "@/lib/services/server";
import { getPublishedSkillsData } from "@/lib/technologies/server";
import type { ContactPageData } from "@/types/contact";
import type { ServiceCapabilitySource } from "@/types/service";
import type { TechnologyRelatedProject } from "@/types/technology";

export interface RawContactSearchParams {
  readonly service?: string;
  readonly type?: string;
  readonly source?: string;
  readonly project?: string;
  readonly capability?: string;
}

/**
 * Checks whether Resend email delivery environment variables are valid & permitted
 * for the current deployment environment (blocks Preview deployments by default).
 * Exposes strictly a boolean — never leaks credentials or addresses.
 */
export function isContactDeliveryConfigured(): boolean {
  return evaluateDeliveryConfig(loadContactBackendEnv()).ready;
}

/**
 * Server-side loader assembling verified contact details, centralized portrait asset,
 * active service options, provisional budget ranges, and validated URL inquiry context.
 */
export function getContactPageData(rawParams?: RawContactSearchParams): ContactPageData {
  const servicesData = getPublishedServicesPageData();
  const skillsData = getPublishedSkillsData();
  const projectsList = getPublishedProjects().map(resolveServerProjectAssets);

  const publishedProjects = new Map<string, TechnologyRelatedProject>();
  for (const project of projectsList) {
    const summary: TechnologyRelatedProject = {
      id: project.id,
      slug: project.slug,
      title: project.title,
      category: project.primaryCategory,
      href: `/work/${project.slug}`,
      thumbnailSrc: project.assets.thumbnail?.src ?? project.assets.cover?.src ?? null,
    };
    publishedProjects.set(project.slug, summary);
    publishedProjects.set(project.id, summary);
  }

  const publishedCapabilities = new Map<string, ServiceCapabilitySource>(
    skillsData.capabilities.map((cap) => [
      cap.id,
      { id: cap.id, title: cap.title, description: cap.description },
    ])
  );

  const inquiryContext = parseContactInquiryContext({
    rawParams,
    publishedServices: servicesData.services,
    publishedProjects,
    publishedCapabilities,
  });

  const serviceOptions = resolveContactServiceOptions(servicesData.services);
  const initialSelection = resolveInitialContactSelection({
    rawParams,
    serviceOptions,
    inquiryContext,
  });

  return {
    portrait: resolveServerApprovedAvatar(),
    details: getVerifiedContactDetails(siteConfig),
    socials: getVerifiedSocialLinks(siteConfig),
    serviceOptions,
    budgetOptions: contactConfig.budget.enabled ? contactConfig.budget.options : [],
    timelineOptions: contactConfig.timeline.enabled ? contactConfig.timeline.options : [],
    employmentTypes: contactConfig.employmentTypes,
    workArrangements: contactConfig.workArrangements,
    collaborationTypes: contactConfig.collaborationTypes,
    initialSelection,
    deliveryConfigured: isContactDeliveryConfigured(),
  };
}
