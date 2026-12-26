import { siteConfig } from "@/config/site";
import type {
  IdentityDetailItem,
  PersonalProfile,
  PortraitAsset,
  ProfileAvailability,
  SignatureAsset,
} from "@/types/profile";
import type { SocialProfile } from "@/types/site";

function resolveProfileAvailability(): ProfileAvailability {
  const stateField = siteConfig.contact.availabilityState;
  const copyField = siteConfig.contact.availability;

  if (stateField.status !== "verified" || stateField.value === "unconfigured") {
    return {
      state: "unconfigured",
      label: null,
      status: "draft",
      visible: false,
    };
  }

  const label = copyField.status === "verified" && copyField.value ? copyField.value : null;

  return {
    state: stateField.value,
    label,
    status: "verified",
    visible: Boolean(label),
  };
}

/**
 * Centralized Personal Profile Source of Truth (Prompt 21 Section 4).
 *
 * Derives all core identity, location, education, social, contact, and resume
 * records directly from `siteConfig` so personal information is never duplicated
 * across competing registries. Unverified fields remain strictly flagged as
 * `"draft"` or `null` and are filtered out of public rendering.
 */
export const personalProfile: PersonalProfile = {
  fullName: siteConfig.name,
  displayName: siteConfig.name,
  firstName: siteConfig.firstName,
  lastName: siteConfig.lastName,
  brandSignature: siteConfig.brandSignature,
  professionalTitle: siteConfig.primaryRole,
  professionalPositioning: siteConfig.secondaryRoles,
  shortIntroduction: {
    value:
      "I’m Sumit Thakur — a software engineer and creative developer building full-stack platforms, intelligent automation, and modern web products from Delhi NCR.",
    status: "draft",
    note: "Editable draft grounded in verified positioning. Awaiting owner approval.",
  },
  longBiography: {
    value: [],
    status: "draft",
    note: "Reserved for Prompt 22 owner-approved long-form biography and career narrative.",
  },
  personalStatement: {
    value: null,
    status: "draft",
    note: "Editable draft: confirm authentic first-person statement via PERSONAL_CONTENT_QUESTIONNAIRE.md.",
  },
  currentFocus: {
    value: "Full-Stack, AI & Automation, SaaS",
    status: "verified",
    note: "Derived directly from verified siteConfig.secondaryRoles.",
  },
  languages: {
    value: [],
    status: "draft",
    note: "Editable draft: confirm public spoken languages before displaying.",
  },
  location: siteConfig.location,
  education: siteConfig.education,
  /**
   * Approved owner-supplied About portrait asset.
   * Synchronized with `PORTFOLIO_ASSETS["about-portrait"]` so `/about` and `Schema.org Person.image`
   * use Sumit Thakur's authentic photograph.
   */
  portrait: {
    src: "/images/real/about/about-portrait.webp",
    alt: "Editorial portrait of Sumit Thakur wearing glasses and a black button-down shirt beneath warm architectural lights",
    width: 682,
    height: 853,
    aspectRatio: "4:5",
    objectPosition: "50% 14%",
    mobileObjectPosition: "50% 12%",
    treatment: "natural",
    approvedForPublication: true,
    blurDataURL:
      "data:image/webp;base64,UklGRqIAAABXRUJQVlA4IJYAAABQBACdASoQABQAPsFOoEqnpCMhsAgA8BgJZgCdMoAlsA/RrV2ZzeEY0ylgAP6H0B8IwCq/WnbA5w8OOQ9DnFe0R1KsbLIdoqTAjMZ18sV8jyHKHvlSTBJTv3tRd7kCS97jiCn/1fy8O62QjZEdZYszQZkO3iInUC1Za6vAE4ykIJ2ZnMeLVEKnUeIHtgmGl0KOmCgAAAA=",
    isDemo: false,
    isLcpCandidate: false,
  },
  signature: {
    enabled: true,
    asset: null,
    fallbackMode: "wordmark",
    wordmarkText: siteConfig.name,
    animationEnabled: true,
  },
  availability: resolveProfileAvailability(),
  resume: {
    routeHref: "/resume",
    pdfPath: siteConfig.resume.pdfPath.value,
    externalUrl: null,
    lastUpdated: siteConfig.resume.lastUpdated.value,
    status: siteConfig.resume.pdfPath.status,
    approvedForPublicAction:
      siteConfig.resume.pdfPath.status === "verified" && Boolean(siteConfig.resume.pdfPath.value),
  },
  socialLinks: siteConfig.socials,
  professionalInterests: {
    value: [
      "Full-Stack Engineering",
      "Artificial Intelligence & Automation",
      "SaaS Product Architecture",
      "Creative Web Development",
    ],
    status: "verified",
    note: "Grounded in verified positioning in siteConfig.",
  },
  personalInterests: {
    value: [],
    status: "draft",
    note: "Reserved for Prompt 25 once owner-confirmed personal interests are supplied.",
  },
  publicContactInformation: {
    email: siteConfig.contact.email,
    phone: siteConfig.contact.phone,
  },
};

/** Returns the About portrait ONLY when an actual asset exists and is explicitly approved for publication. */
export function getApprovedPortrait(
  profile: PersonalProfile = personalProfile
): PortraitAsset | null {
  if (!profile.portrait || !profile.portrait.approvedForPublication || !profile.portrait.src) {
    return null;
  }
  return profile.portrait;
}

/** Returns the handwritten signature asset ONLY when explicitly approved for publication. */
export function getApprovedSignatureAsset(
  profile: PersonalProfile = personalProfile
): SignatureAsset | null {
  const asset = profile.signature.asset;
  if (!profile.signature.enabled || !asset || !asset.approvedForPublication) {
    return null;
  }
  if (asset.assetType === "stroke-svg") {
    if (!asset.strokePaths || asset.strokePaths.length === 0) return null;
  } else if (!asset.src) {
    return null;
  }
  return asset;
}

/** Returns ONLY verified public social profiles with safe HTTPS URLs. */
export function getVerifiedPublicSocials(
  profile: PersonalProfile = personalProfile
): readonly SocialProfile[] {
  return profile.socialLinks.filter(
    (social) =>
      social.status === "verified" &&
      typeof social.href === "string" &&
      /^https:\/\//i.test(social.href)
  );
}

/**
 * Returns minimal verified public identity details for the About page.
 * Never exposes private addresses, age, date of birth, or unverified availability/employers.
 */
export function getPublicIdentityDetails(
  profile: PersonalProfile = personalProfile
): readonly IdentityDetailItem[] {
  const items: IdentityDetailItem[] = [];

  if (profile.location.status === "verified" && profile.location.display) {
    items.push({
      id: "location",
      label: "Location",
      value: profile.location.display,
      status: "verified",
    });
  }

  if (profile.currentFocus?.status === "verified" && profile.currentFocus.value) {
    items.push({
      id: "focus",
      label: "Focus",
      value: profile.currentFocus.value,
      status: "verified",
    });
  }

  if (profile.availability.visible && profile.availability.label) {
    items.push({
      id: "availability",
      label: "Availability",
      value: profile.availability.label,
      status: "verified",
    });
  }

  if (profile.languages?.status === "verified" && profile.languages.value.length > 0) {
    items.push({
      id: "languages",
      label: "Languages",
      value: profile.languages.value.join(", "),
      status: "verified",
    });
  }

  return items;
}

/**
 * Resolves a verified public resume destination if approved; otherwise returns null
 * so UI never displays a broken "Download resume" link pointing to a nonexistent file.
 */
export function getVerifiedResumeDestination(profile: PersonalProfile = personalProfile): {
  href: string;
  isDownload: boolean;
  isExternal: boolean;
} | null {
  if (!profile.resume.approvedForPublicAction) {
    return null;
  }

  if (profile.resume.pdfPath && profile.resume.pdfPath.startsWith("/")) {
    return {
      href: profile.resume.pdfPath,
      isDownload: true,
      isExternal: false,
    };
  }

  if (profile.resume.externalUrl && /^https:\/\//i.test(profile.resume.externalUrl)) {
    return {
      href: profile.resume.externalUrl,
      isDownload: false,
      isExternal: true,
    };
  }

  return {
    href: profile.resume.routeHref,
    isDownload: false,
    isExternal: false,
  };
}
