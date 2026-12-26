import type { AvailabilityStatus } from "@/components/ui/StatusIndicator";
import {
  PERSONAL_INTEREST_CATEGORY_LABELS,
  personalIdentityConfig,
  VERIFIED_ABOUT_RELATED_ROUTES,
  WORKING_PRINCIPLE_CATEGORY_LABELS,
} from "@/config/personal";
import { personalProfile } from "@/config/profile";
import type {
  AboutConclusionPropsData,
  AboutPageChapter,
  FutureDirection,
  PersonalIdentityNarrative,
  PersonalInterest,
  PersonalPhilosophy,
  PersonalPhotography,
  PersonalStatement,
  PersonalValue,
  PublishedFutureDirection,
  PublishedPersonalContent,
  PublishedPersonalInterest,
  PublishedPersonalPhilosophy,
  PublishedPersonalPhoto,
  PublishedPersonalStatement,
  PublishedPersonalValue,
  PublishedWorkingPrinciple,
  RelatedExperienceRef,
  RelatedProjectRef,
  WorkingPrinciple,
} from "@/types/personal";
import {
  isApprovedForPublication,
  isApprovedPhotoForPublication,
  isSafeExternalHttpsUrl,
  isValidInternalRoute,
} from "./validatePersonalContent";

export interface BuildPersonalContentOptions {
  readonly philosophy: PersonalPhilosophy | null;
  readonly values: readonly PersonalValue[];
  readonly workingPrinciples: readonly WorkingPrinciple[];
  readonly beyondCodingHeader: PersonalIdentityNarrative | null;
  readonly interests: readonly PersonalInterest[];
  readonly photography: readonly PersonalPhotography[];
  readonly futureDirection: FutureDirection | null;
  readonly signatureStatement: PersonalStatement | null;
  readonly projectMap: ReadonlyMap<string, RelatedProjectRef>;
  readonly experienceMap: ReadonlyMap<string, RelatedExperienceRef>;
  /** Pure predicate verifying an approved local `/images/...` photo exists on disk */
  readonly assetExists?: (src: string) => boolean;
  /** Strictly false in production; true only inside dev playgrounds */
  readonly allowDevSpecimens?: boolean;
  /** Optional explicit availability override for dev playground demonstrations */
  readonly availabilityOverride?: {
    readonly status: AvailabilityStatus;
    readonly label?: string;
  };
}

function formatIndex(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function isEligibleRecord(
  record: { approvalStatus: string; published: boolean; devSpecimen?: boolean },
  allowDevSpecimens: boolean
): boolean {
  if (allowDevSpecimens && record.devSpecimen) {
    return record.approvalStatus === "published" && record.published === true;
  }
  return isApprovedForPublication(record);
}

function resolveProjects(
  ids: readonly string[] | undefined,
  projectMap: ReadonlyMap<string, RelatedProjectRef>
): readonly RelatedProjectRef[] {
  if (!ids || ids.length === 0) return [];
  const resolved: RelatedProjectRef[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) continue;
    const found = projectMap.get(id);
    if (found) {
      seen.add(id);
      resolved.push(found);
    }
  }
  return resolved;
}

function resolveExperiences(
  ids: readonly string[] | undefined,
  experienceMap: ReadonlyMap<string, RelatedExperienceRef>
): readonly RelatedExperienceRef[] {
  if (!ids || ids.length === 0) return [];
  const resolved: RelatedExperienceRef[] = [];
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) continue;
    const found = experienceMap.get(id);
    if (found) {
      seen.add(id);
      resolved.push(found);
    }
  }
  return resolved;
}

/**
 * Resolves only verified, approved, on-disk photography — stripping `privacyNotes`
 * and omitting missing files cleanly.
 */
export function getPersonalPhotography(
  records: readonly PersonalPhotography[],
  options?: {
    readonly assetExists?: (src: string) => boolean;
    readonly allowDevSpecimens?: boolean;
  }
): readonly PublishedPersonalPhoto[] {
  const allowDev = Boolean(options?.allowDevSpecimens);
  const exists = options?.assetExists ?? (() => true);

  return [...records]
    .filter((photo) => {
      if (!isApprovedPhotoForPublication(photo, allowDev)) return false;
      if (photo.src.startsWith("data:image/svg+xml")) {
        return allowDev && Boolean(photo.devSpecimen);
      }
      return exists(photo.src);
    })
    .sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))
    .map((photo) => ({
      id: photo.id,
      src: photo.src,
      alt: photo.alt,
      width: photo.width,
      height: photo.height,
      caption: photo.caption,
      category: photo.category,
      objectFit: photo.objectFit ?? "cover",
      objectPosition: photo.objectPosition ?? "50% 50%",
      photographerCredit: photo.photographerCredit,
      locationLabel: photo.locationLabel,
      captureDate: photo.captureDate,
      ...(allowDev && photo.devSpecimen ? { devSpecimen: true } : {}),
    }));
}

export function getPersonalValues(
  records: readonly PersonalValue[],
  projectMap: ReadonlyMap<string, RelatedProjectRef>,
  experienceMap: ReadonlyMap<string, RelatedExperienceRef>,
  allowDevSpecimens = false
): readonly PublishedPersonalValue[] {
  const seenIds = new Set<string>();
  return [...records]
    .filter((item) => {
      if (!isEligibleRecord(item, allowDevSpecimens)) return false;
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
      return Boolean(item.title.trim() && item.shortStatement.trim());
    })
    .sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))
    .map((item, idx) => {
      const relatedProjects = resolveProjects(item.relatedProjectIds, projectMap);
      const relatedExperiences = resolveExperiences(item.relatedExperienceIds, experienceMap);
      const hasExpandableDetails = Boolean(
        item.description?.trim() ||
        item.practicalApplication?.trim() ||
        relatedProjects.length > 0 ||
        relatedExperiences.length > 0
      );
      return {
        id: item.id,
        slug: item.slug,
        formattedNumber: formatIndex(idx),
        title: item.title,
        shortStatement: item.shortStatement,
        description: item.description,
        practicalApplication: item.practicalApplication,
        hasExpandableDetails,
        relatedProjects,
        relatedExperiences,
      };
    });
}

export function getWorkingPrinciples(
  records: readonly WorkingPrinciple[],
  projectMap: ReadonlyMap<string, RelatedProjectRef>,
  allowDevSpecimens = false
): readonly PublishedWorkingPrinciple[] {
  const seenIds = new Set<string>();
  return [...records]
    .filter((item) => {
      if (!isEligibleRecord(item, allowDevSpecimens)) return false;
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
      return Boolean(item.title.trim() && item.description.trim());
    })
    .sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))
    .map((item, idx) => ({
      id: item.id,
      formattedNumber: formatIndex(idx),
      title: item.title,
      description: item.description,
      category: item.category,
      categoryLabel: WORKING_PRINCIPLE_CATEGORY_LABELS[item.category],
      practicalExample: item.practicalExample,
      relatedProjects: resolveProjects(item.relatedProjectIds, projectMap),
    }));
}

export function getPersonalInterests(
  records: readonly PersonalInterest[],
  photoMap: ReadonlyMap<string, PublishedPersonalPhoto>,
  projectMap: ReadonlyMap<string, RelatedProjectRef>,
  allowDevSpecimens = false
): readonly PublishedPersonalInterest[] {
  const seenIds = new Set<string>();
  return [...records]
    .filter((item) => {
      if (!isEligibleRecord(item, allowDevSpecimens)) return false;
      if (seenIds.has(item.id)) return false;
      seenIds.add(item.id);
      return Boolean(item.title.trim());
    })
    .sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))
    .map((item, idx) => {
      const externalLink =
        item.optionalExternalLink && isSafeExternalHttpsUrl(item.optionalExternalLink.href)
          ? {
              label: item.optionalExternalLink.label,
              href: item.optionalExternalLink.href,
            }
          : null;

      return {
        id: item.id,
        slug: item.slug,
        formattedNumber: formatIndex(idx),
        title: item.title,
        category: item.category,
        categoryLabel: PERSONAL_INTEREST_CATEGORY_LABELS[item.category],
        shortDescription: item.shortDescription,
        description: item.description,
        photo: item.imageId ? (photoMap.get(item.imageId) ?? null) : null,
        externalLink,
        relatedProjects: resolveProjects(item.relatedProjectIds, projectMap),
      };
    });
}

export function resolveAvailabilityForConclusion(override?: {
  readonly status: AvailabilityStatus;
  readonly label?: string;
}): { readonly status: AvailabilityStatus; readonly label?: string } {
  if (override) {
    return override;
  }
  // Never claim availability unless explicitly verified in centralized personalProfile.
  if (!personalProfile.availability.visible || personalProfile.availability.status !== "verified") {
    return { status: "hidden" };
  }
  return {
    status: personalProfile.availability.state,
    label: personalProfile.availability.label ?? undefined,
  };
}

export function resolvePublicAboutConclusion(options?: {
  readonly precedingSurface?: "light" | "off-white";
  readonly availabilityOverride?: {
    readonly status: AvailabilityStatus;
    readonly label?: string;
  };
}): AboutConclusionPropsData {
  const cfg = personalIdentityConfig.conclusion;
  const availability = resolveAvailabilityForConclusion(options?.availabilityOverride);
  const contactHref = isValidInternalRoute(cfg.contactHref) ? cfg.contactHref : "/contact";
  const relatedLinks = VERIFIED_ABOUT_RELATED_ROUTES.filter((dest) =>
    isValidInternalRoute(dest.href)
  );

  return {
    sectionLabel: cfg.sectionLabel,
    headline: cfg.headline,
    supportingStatement: cfg.supportingStatement,
    contactLabel: cfg.contactLabel,
    contactHref,
    contactTransitionTitle: cfg.contactTransitionTitle,
    availabilityStatus: availability.status,
    availabilityLabel: availability.label,
    relatedLinks,
    curveEnabled: cfg.curveEnabled,
    precedingSurface: options?.precedingSurface ?? "light",
    contentStatus: "verified",
  };
}

export function buildPublishedPersonalContent(
  options: BuildPersonalContentOptions
): PublishedPersonalContent {
  const allowDev = Boolean(options.allowDevSpecimens);

  const photography = getPersonalPhotography(options.photography, {
    assetExists: options.assetExists,
    allowDevSpecimens: allowDev,
  });
  const photoMap = new Map(photography.map((p) => [p.id, p]));

  let philosophy: PublishedPersonalPhilosophy | null = null;
  if (
    personalIdentityConfig.philosophy.enabled &&
    options.philosophy &&
    isEligibleRecord(options.philosophy, allowDev)
  ) {
    const p = options.philosophy;
    const manifesto = (p.manifesto ?? [])
      .filter((m) => m.approvalStatus === "published" && m.published && Boolean(m.statement.trim()))
      .sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))
      .map((m, idx) => ({
        id: m.id,
        formattedNumber: formatIndex(idx),
        statement: m.statement,
      }));

    philosophy = {
      id: p.id,
      sectionLabel: p.sectionLabel || personalIdentityConfig.philosophy.defaultEyebrow,
      headline: p.headline,
      supportingParagraphs: p.supportingParagraphs.filter((s) => Boolean(s.trim())),
      highlightedStatement:
        p.highlightedStatement && p.highlightedStatement.text.trim()
          ? {
              text: p.highlightedStatement.text,
              supportingNote: p.highlightedStatement.supportingNote,
              enableScrollEmphasis:
                p.highlightedStatement.enableScrollEmphasis ??
                personalIdentityConfig.philosophy.scrollEmphasisEnabled,
            }
          : null,
      manifesto,
      engineeringPhilosophy:
        p.engineeringPhilosophy &&
        p.engineeringPhilosophy.approvalStatus === "published" &&
        p.engineeringPhilosophy.published
          ? p.engineeringPhilosophy
          : null,
      creativePhilosophy:
        p.creativePhilosophy &&
        p.creativePhilosophy.approvalStatus === "published" &&
        p.creativePhilosophy.published
          ? p.creativePhilosophy
          : null,
      problemSolvingPhilosophy:
        p.problemSolvingPhilosophy &&
        p.problemSolvingPhilosophy.approvalStatus === "published" &&
        p.problemSolvingPhilosophy.published
          ? p.problemSolvingPhilosophy
          : null,
      relatedProjects: resolveProjects(p.relatedProjectIds, options.projectMap),
    };
  }

  const values = personalIdentityConfig.values.enabled
    ? getPersonalValues(options.values, options.projectMap, options.experienceMap, allowDev)
    : [];

  const workingPrinciples = personalIdentityConfig.workingPrinciples.enabled
    ? getWorkingPrinciples(options.workingPrinciples, options.projectMap, allowDev)
    : [];

  const interests = personalIdentityConfig.interests.enabled
    ? getPersonalInterests(options.interests, photoMap, options.projectMap, allowDev)
    : [];

  const beyondCodingHeader =
    personalIdentityConfig.beyondCoding.enabled &&
    options.beyondCodingHeader &&
    isEligibleRecord(options.beyondCodingHeader, allowDev)
      ? {
          eyebrow:
            options.beyondCodingHeader.eyebrow ||
            personalIdentityConfig.beyondCoding.defaultEyebrow,
          headline:
            options.beyondCodingHeader.headline ||
            personalIdentityConfig.beyondCoding.defaultHeadline,
          supportingCopy: options.beyondCodingHeader.supportingCopy,
        }
      : interests.length > 0
        ? {
            eyebrow: personalIdentityConfig.beyondCoding.defaultEyebrow,
            headline: personalIdentityConfig.beyondCoding.defaultHeadline,
            supportingCopy: personalIdentityConfig.beyondCoding.defaultSupportingCopy,
          }
        : null;

  let futureDirection: PublishedFutureDirection | null = null;
  if (
    personalIdentityConfig.futureDirection.enabled &&
    options.futureDirection &&
    isEligibleRecord(options.futureDirection, allowDev)
  ) {
    const fd = options.futureDirection;
    const ambitions = (fd.ambitions ?? [])
      .filter((a) => isEligibleRecord(a, allowDev) && Boolean(a.title.trim()))
      .sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id))
      .map((a, idx) => ({
        id: a.id,
        formattedNumber: formatIndex(idx),
        title: a.title,
        description: a.description,
        category: a.category,
      }));

    futureDirection = {
      id: fd.id,
      sectionLabel: fd.sectionLabel || personalIdentityConfig.futureDirection.defaultEyebrow,
      headline: fd.headline,
      supportingParagraphs: fd.supportingParagraphs.filter((s) => Boolean(s.trim())),
      ambitions,
      photo: fd.photoId ? (photoMap.get(fd.photoId) ?? null) : null,
    };
  }

  let signatureStatement: PublishedPersonalStatement | null = null;
  if (
    personalIdentityConfig.signatureStatement.enabled &&
    options.signatureStatement &&
    isEligibleRecord(options.signatureStatement, allowDev) &&
    options.signatureStatement.statement.trim()
  ) {
    const st = options.signatureStatement;
    signatureStatement = {
      id: st.id,
      statement: st.statement,
      accentLine: st.accentLine,
      showSignature: st.showSignature ?? true,
      alignment: st.alignment ?? personalIdentityConfig.signatureStatement.alignment,
    };
  }

  // Determine surface immediately preceding the dark AboutConclusion curve so zero seam appears.
  const precedingSurface: "light" | "off-white" =
    !signatureStatement && futureDirection ? "off-white" : "light";

  const conclusion = resolvePublicAboutConclusion({
    precedingSurface,
    availabilityOverride: options.availabilityOverride,
  });

  return {
    philosophy,
    values,
    workingPrinciples,
    beyondCodingHeader,
    interests,
    photography,
    futureDirection,
    signatureStatement,
    conclusion,
  };
}

export interface AboutRenderedSectionsFlags {
  readonly hasIntroduction: boolean;
  readonly hasBiography: boolean;
  readonly hasPhilosophy: boolean;
  readonly hasValues: boolean;
  readonly hasExperience: boolean;
  readonly hasEducation: boolean;
  readonly hasCredentials: boolean;
  readonly hasRecognition: boolean;
  readonly hasBeyondCoding: boolean;
  readonly hasFuture: boolean;
  readonly hasConclusion: boolean;
}

/**
 * Derives concise, accurate About page chapter navigation items exclusively from sections
 * that actually render in the DOM (Prompt 25 Sections 63–64).
 */
export function deriveAboutPageChapters(
  flags: AboutRenderedSectionsFlags
): readonly AboutPageChapter[] {
  const candidates: Array<{ id: string; label: string; active: boolean }> = [
    { id: "about-profile", label: "Introduction", active: flags.hasIntroduction },
    { id: "about-biography", label: "My story", active: flags.hasBiography },
    { id: "philosophy", label: "Philosophy", active: flags.hasPhilosophy },
    { id: "values", label: "Principles", active: flags.hasValues },
    { id: "experience-preview", label: "Experience", active: flags.hasExperience },
    { id: "education", label: "Education", active: flags.hasEducation },
    { id: "certifications", label: "Credentials", active: flags.hasCredentials },
    { id: "recognition", label: "Recognition", active: flags.hasRecognition },
    { id: "beyond-coding", label: "Beyond coding", active: flags.hasBeyondCoding },
    { id: "future", label: "Looking ahead", active: flags.hasFuture },
    { id: "connect", label: "Connect", active: flags.hasConclusion },
  ];

  return candidates
    .filter((item) => item.active)
    .map((item, idx) => ({
      id: item.id,
      formattedNumber: formatIndex(idx),
      label: item.label,
    }));
}
