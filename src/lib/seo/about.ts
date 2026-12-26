import type { Metadata } from "next";
import { aboutConfig } from "@/config/about";
import { getApprovedPortrait, getVerifiedPublicSocials, personalProfile } from "@/config/profile";
import { siteConfig } from "@/config/site";
import { buildCanonicalUrl, resolveRobotsDirectives } from "@/lib/seo/canonical";
import { absoluteUrl } from "@/lib/utils";
import type { PersonalProfile } from "@/types/profile";

/**
 * Generates truthful Next.js Metadata for `/about` (Prompt 21 Section 57).
 * Uses verified personal identity and attaches Open Graph / Twitter imagery
 * ONLY when an approved portrait asset exists.
 */
export function buildAboutMetadata(profile: PersonalProfile = personalProfile): Metadata {
  const fullTitle = `${aboutConfig.seo.title} — ${profile.fullName}`;
  const description = aboutConfig.seo.description;
  const canonicalPath = aboutConfig.seo.canonicalPath;
  const approvedPortrait = getApprovedPortrait(profile);

  const images = approvedPortrait
    ? [
        {
          url: approvedPortrait.src.startsWith("http")
            ? approvedPortrait.src
            : absoluteUrl(approvedPortrait.src),
          width: approvedPortrait.width,
          height: approvedPortrait.height,
          alt: approvedPortrait.alt,
        },
      ]
    : undefined;

  return {
    title: aboutConfig.seo.title,
    description,
    keywords: [
      profile.fullName,
      profile.professionalTitle,
      ...profile.professionalPositioning,
      profile.location.city,
      profile.location.country,
    ],
    alternates: {
      canonical: canonicalPath,
    },
    robots: resolveRobotsDirectives(),
    openGraph: {
      type: "profile",
      firstName: profile.firstName,
      lastName: profile.lastName,
      locale: siteConfig.seo.locale,
      url: buildCanonicalUrl(canonicalPath),
      siteName: profile.fullName,
      title: fullTitle,
      description,
      ...(images ? { images } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(images ? { images: images.map((img) => img.url) } : {}),
    },
  };
}

export interface PersonOrganizationJsonLd {
  "@type": "Organization";
  name: string;
  url?: string;
}

export interface PersonOccupationJsonLd {
  "@type": "Role";
  roleName: string;
  startDate: string;
  endDate?: string;
}

export interface PersonCredentialJsonLd {
  "@type": "EducationalOccupationalCredential";
  name: string;
  credentialCategory: string;
  recognizedBy?: {
    "@type": "Organization";
    name: string;
    url?: string;
  };
}

export interface PersonAlumniJsonLd {
  "@type": "CollegeOrUniversity" | "EducationalOrganization";
  name: string;
  url?: string;
}

export interface PersonJsonLd {
  "@context": "https://schema.org";
  "@type": "Person";
  name: string;
  url: string;
  jobTitle: string;
  description: string;
  image?: string;
  sameAs?: readonly string[];
  knowsAbout?: readonly string[];
  worksFor?: readonly PersonOrganizationJsonLd[];
  hasOccupation?: readonly PersonOccupationJsonLd[];
  hasCredential?: readonly PersonCredentialJsonLd[];
  award?: readonly string[];
  address?: {
    "@type": "PostalAddress";
    addressLocality: string;
    addressCountry: string;
  };
  alumniOf?: PersonAlumniJsonLd | readonly PersonAlumniJsonLd[];
}

export interface PersonExperienceSummary {
  readonly roleTitle: string;
  readonly company: {
    readonly id: string;
    readonly name: string;
    readonly website?: string;
  };
  readonly period: {
    readonly startDate: string;
    readonly isCurrent: boolean;
    readonly endDate?: string;
  };
}

export interface PersonAcademicSummary {
  readonly institution: {
    readonly id: string;
    readonly name: string;
    readonly institutionType: string;
    readonly website?: string;
  };
}

export interface PersonCredentialSummary {
  readonly title: string;
  readonly credentialTypeLabel: string;
  readonly issuer: {
    readonly name: string;
    readonly website?: string;
  };
}

export interface PersonAwardSummary {
  readonly title: string;
}

/**
 * Builds a single truthful Schema.org `Person` JSON-LD entity using ONLY verified
 * properties (Prompts 21, 23, and 24).
 *
 * Strictly omits unverified employers, former employers from `worksFor`, `JobPosting`,
 * private credential IDs, private contact info, unapproved imagery, and unverified URLs.
 */
export function buildPersonJsonLd(
  profile: PersonalProfile = personalProfile,
  publishedRoles: readonly PersonExperienceSummary[] = [],
  academicContext?: {
    readonly education?: readonly PersonAcademicSummary[];
    readonly credentials?: readonly PersonCredentialSummary[];
    readonly awards?: readonly PersonAwardSummary[];
    readonly approvedTechnologies?: readonly string[];
  }
): PersonJsonLd {
  const approvedPortrait = getApprovedPortrait(profile);
  const verifiedSocials = getVerifiedPublicSocials(profile)
    .map((social) => social.href)
    .filter((href): href is string => Boolean(href));

  const jsonLd: PersonJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.fullName,
    url: absoluteUrl(aboutConfig.seo.canonicalPath),
    jobTitle: profile.professionalTitle,
    description: aboutConfig.seo.description,
  };

  if (approvedPortrait) {
    jsonLd.image = approvedPortrait.src.startsWith("http")
      ? approvedPortrait.src
      : absoluteUrl(approvedPortrait.src);
  }

  if (verifiedSocials.length > 0) {
    jsonLd.sameAs = verifiedSocials;
  }

  const knowsAboutSet = new Set<string>();
  if (
    profile.professionalInterests.status === "verified" &&
    profile.professionalInterests.value.length > 0
  ) {
    for (const item of profile.professionalInterests.value) {
      knowsAboutSet.add(item);
    }
  }
  if (academicContext?.approvedTechnologies && academicContext.approvedTechnologies.length > 0) {
    for (const tech of academicContext.approvedTechnologies) {
      knowsAboutSet.add(tech);
    }
  }
  if (knowsAboutSet.size > 0) {
    jsonLd.knowsAbout = Array.from(knowsAboutSet);
  }

  // Strictly attach `worksFor` ONLY for verified ongoing (`isCurrent === true`) employers.
  const currentEmployersMap = new Map<string, PersonOrganizationJsonLd>();
  for (const role of publishedRoles) {
    if (!role.period.isCurrent) continue;
    if (!currentEmployersMap.has(role.company.id)) {
      currentEmployersMap.set(role.company.id, {
        "@type": "Organization",
        name: role.company.name,
        ...(role.company.website ? { url: role.company.website } : {}),
      });
    }
  }
  if (currentEmployersMap.size > 0) {
    jsonLd.worksFor = Array.from(currentEmployersMap.values());
  }

  if (publishedRoles.length > 0) {
    jsonLd.hasOccupation = publishedRoles.map((role) => ({
      "@type": "Role",
      roleName: role.roleTitle,
      startDate: role.period.startDate,
      ...(!role.period.isCurrent && role.period.endDate ? { endDate: role.period.endDate } : {}),
    }));
  }

  if (academicContext?.credentials && academicContext.credentials.length > 0) {
    jsonLd.hasCredential = academicContext.credentials.map((cred) => ({
      "@type": "EducationalOccupationalCredential",
      name: cred.title,
      credentialCategory: cred.credentialTypeLabel,
      recognizedBy: {
        "@type": "Organization",
        name: cred.issuer.name,
        ...(cred.issuer.website ? { url: cred.issuer.website } : {}),
      },
    }));
  }

  if (academicContext?.awards && academicContext.awards.length > 0) {
    jsonLd.award = academicContext.awards.map((a) => a.title);
  }

  if (profile.location.status === "verified") {
    jsonLd.address = {
      "@type": "PostalAddress",
      addressLocality: profile.location.city,
      addressCountry: "IN",
    };
  }

  if (academicContext?.education && academicContext.education.length > 0) {
    const alumniMap = new Map<string, PersonAlumniJsonLd>();
    for (const rec of academicContext.education) {
      if (!alumniMap.has(rec.institution.id)) {
        alumniMap.set(rec.institution.id, {
          "@type":
            rec.institution.institutionType === "university" ||
            rec.institution.institutionType === "college"
              ? "CollegeOrUniversity"
              : "EducationalOrganization",
          name: rec.institution.name,
          ...(rec.institution.website ? { url: rec.institution.website } : {}),
        });
      }
    }
    const alumniList = Array.from(alumniMap.values());
    jsonLd.alumniOf = alumniList.length === 1 ? alumniList[0] : alumniList;
  } else if (profile.education.status === "verified" && profile.education.institution) {
    jsonLd.alumniOf = {
      "@type": "CollegeOrUniversity",
      name: profile.education.institution,
    };
  }

  return jsonLd;
}
