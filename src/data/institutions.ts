import "server-only";
import type { AcademicInstitution, CredentialIssuer } from "@/types";

/**
 * Server-only Canonical Academic Institution & Credential Issuer Registries (Prompt 24 Sections 6 & 26).
 *
 * Strictly contains verified organizations only. Zero unapproved logos or example issuers.
 * See docs/ACADEMIC_CONTENT_INVENTORY.md and docs/CREDENTIAL_CONTENT_INVENTORY.md.
 */
export const academicInstitutions: readonly AcademicInstitution[] = [
  {
    id: "ggsipu",
    slug: "ggsipu",
    name: "Guru Gobind Singh Indraprastha University",
    institutionType: "university",
    location: "Delhi NCR, India",
    logo: null,
    contentStatus: "verified",
    publicationState: "published",
    published: true,
    approvedForPublication: true,
    internalNote:
      "Verified university name from siteConfig.education. Official website and approved logo pending owner confirmation.",
  },
];

export const credentialIssuers: readonly CredentialIssuer[] = [];
