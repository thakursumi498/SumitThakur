import { availabilityConfig, type AvailabilityConfig } from "@/config/availability";
import { navigationItems } from "@/config/navigation";
import { getVerifiedPublicSocials, personalProfile } from "@/config/profile";
import { getEnabledPlaygroundExperiments, type PlaygroundExperiment } from "@/data/experiments";
import type { TestimonialRecord } from "@/data/testimonials";
import { getPortfolioAsset } from "@/lib/assets/registry";
import {
  getFeaturedProjects,
  getProjectBySlug,
  getProjectsByCategory,
  getPublishedProjectBySlug,
  getPublishedProjects,
  getRelatedProjects,
  getSelectedWorkProjects,
} from "@/lib/projects";
import type { PortfolioAssetId, PortfolioAssetRecord } from "@/types/assets";
import type { NavigationItem } from "@/types";
import type { PersonalProfile } from "@/types/profile";
import type { ServiceRecord } from "@/types/service";
import type { SocialProfile } from "@/types/site";
import type { TechnologyRecord } from "@/types/technology";
import type { ProfessionalExperience } from "@/types/experience";

/**
 * Pure unified content selector facade (Phase 9.5 Section 31).
 *
 * Re-exports and composes canonical domain selectors without duplicating filtering logic
 * or importing server-only modules into client bundles.
 */
export {
  getFeaturedProjects,
  getProjectBySlug,
  getProjectsByCategory,
  getPublishedProjectBySlug,
  getPublishedProjects,
  getRelatedProjects,
  getSelectedWorkProjects,
};

/** Returns a registered asset strictly when approved (or demo-mode allowed). */
export function getApprovedAsset(
  id: PortfolioAssetId,
  options?: { readonly allowDemo?: boolean }
): PortfolioAssetRecord | null {
  const asset = getPortfolioAsset(id);
  if (!asset) return null;
  if (options?.allowDemo === false && (!asset.approvedForPublication || asset.isDemo)) {
    return null;
  }
  return asset;
}

/** Returns ONLY verified public social profiles with safe HTTPS URLs. */
export function getPublicSocialLinks(
  profile: PersonalProfile = personalProfile
): readonly SocialProfile[] {
  return getVerifiedPublicSocials(profile);
}

/** Returns the single authoritative availability state derived from `siteConfig`. */
export function getCurrentAvailability(): AvailabilityConfig {
  return availabilityConfig;
}

/** Returns active public navigation items (automatically respecting feature flags). */
export function getPublicNavigation(): readonly NavigationItem[] {
  return navigationItems;
}

/** Returns enabled creative playground experiments. */
export function getEnabledExperiments(): readonly PlaygroundExperiment[] {
  return getEnabledPlaygroundExperiments();
}

/** Filters testimonials strictly to published entries with both written permission and owner approval. */
export function filterApprovedTestimonials(
  records: readonly TestimonialRecord[]
): readonly TestimonialRecord[] {
  return [...records]
    .filter(
      (item) =>
        item.status === "published" &&
        item.publicationPermission === true &&
        item.approvedForPublication === true &&
        item.quote.trim().length > 0
    )
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

/** Pure selector returning published, owner-approved skills sorted deterministically. */
export function filterVisibleSkills(
  records: readonly TechnologyRecord[]
): readonly TechnologyRecord[] {
  return [...records]
    .filter((item) => item.published === true && item.approvalStatus === "published")
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

/** Pure selector returning published, owner-approved services sorted deterministically. */
export function filterVisibleServices(records: readonly ServiceRecord[]): readonly ServiceRecord[] {
  return [...records]
    .filter((item) => item.publicationStatus === "published")
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

/** Pure selector returning published, verified career entries sorted deterministically. */
export function filterVisibleExperienceEntries(
  records: readonly ProfessionalExperience[]
): readonly ProfessionalExperience[] {
  return [...records]
    .filter(
      (item) =>
        item.published === true &&
        item.contentStatus === "verified" &&
        (item.publicationState === undefined || item.publicationState === "published")
    )
    .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
}
