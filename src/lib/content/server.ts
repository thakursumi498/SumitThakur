import "server-only";

import { PORTFOLIO_ASSETS } from "@/config/assets";
import { availabilityConfig } from "@/config/availability";
import { navigationItems } from "@/config/navigation";
import { personalProfile } from "@/config/profile";
import { resumeConfig } from "@/config/resume";
import { seoConfig } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { PROJECT_REGISTRY } from "@/content/projects";
import { professionalCredentials } from "@/data/credentials";
import { educationRecords } from "@/data/education";
import { experiences, organizations } from "@/data/experience";
import { PLAYGROUND_EXPERIMENTS } from "@/data/experiments";
import { academicInstitutions } from "@/data/institutions";
import { serviceRegistry } from "@/data/services";
import { ownerApprovedTechnologies } from "@/data/technologies";
import { testimonialsRegistry, type TestimonialRecord } from "@/data/testimonials";
import type { ProfessionalExperience } from "@/types/experience";
import type { ServiceRecord } from "@/types/service";
import type { TechnologyRecord } from "@/types/technology";
import { buildContentCompletenessReport, type CompletenessOptions } from "./completeness";
import { createLocalContentProvider } from "./provider";
import {
  filterApprovedTestimonials,
  filterVisibleExperienceEntries,
  filterVisibleServices,
  filterVisibleSkills,
} from "./selectors";
import type {
  ContentCompletenessReport,
  ContentValidationReport,
  PortfolioContentBundle,
} from "./types";
import { validatePortfolioContentBundle, type ValidateContentOptions } from "./validators";

/**
 * Server-only loader aggregating all canonical local TypeScript registries into one
 * validated `PortfolioContentBundle` without exposing server-only data to client bundles.
 */
export function getLivePortfolioContentBundle(): PortfolioContentBundle {
  return {
    site: siteConfig,
    profile: personalProfile,
    availability: availabilityConfig,
    assets: PORTFOLIO_ASSETS,
    projects: PROJECT_REGISTRY,
    experiences,
    organizations,
    education: educationRecords,
    institutions: academicInstitutions,
    certifications: professionalCredentials,
    skills: ownerApprovedTechnologies,
    services: serviceRegistry,
    testimonials: testimonialsRegistry,
    resume: resumeConfig,
    navigation: navigationItems,
    experiments: PLAYGROUND_EXPERIMENTS,
    seo: seoConfig,
  };
}

/** Validates the live repository content bundle against Zod schemas, cross-refs, disk files, and security rules. */
export function validateLivePortfolioContent(
  options?: ValidateContentOptions
): ContentValidationReport {
  return validatePortfolioContentBundle(getLivePortfolioContentBundle(), options);
}

/** Builds the live Content Completeness & Launch Readiness Report across all portfolio domains. */
export function getLivePortfolioCompletenessReport(
  options?: CompletenessOptions
): ContentCompletenessReport {
  return buildContentCompletenessReport(getLivePortfolioContentBundle(), options);
}

export function getApprovedTestimonials(): readonly TestimonialRecord[] {
  return filterApprovedTestimonials(testimonialsRegistry);
}

export function getVisibleSkills(): readonly TechnologyRecord[] {
  return filterVisibleSkills(ownerApprovedTechnologies);
}

export function getVisibleServices(): readonly ServiceRecord[] {
  return filterVisibleServices(serviceRegistry);
}

export function getExperienceEntries(): readonly ProfessionalExperience[] {
  return filterVisibleExperienceEntries(experiences);
}

/** Default read-only content provider backed by local TypeScript registries (Section 34). */
export const localContentProvider = createLocalContentProvider(getLivePortfolioContentBundle);
