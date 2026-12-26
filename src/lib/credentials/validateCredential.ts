import {
  CREDENTIAL_CATEGORY_LABELS,
  CREDENTIAL_TYPE_LABELS,
  CREDENTIAL_VERIFICATION_LABELS,
} from "@/config/credentials";
import { parseEmploymentDate } from "@/lib/experience/dates";
import { isSafeExternalUrl } from "@/lib/projects/validateProject";
import type {
  CredentialImageAsset,
  CredentialIssuer,
  ProfessionalCredential,
} from "@/types/credential";

export interface CredentialRegistry {
  issuers: readonly CredentialIssuer[];
  credentials: readonly ProfessionalCredential[];
}

const VALID_STATES = new Set(["draft", "review", "approved", "published"]);
const VALID_VALIDITY_TYPES = new Set(["expires", "no-expiration", "unknown"]);
const isSlug = (value: string) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
const isText = (value?: string | null) => typeof value === "string" && value.trim().length > 0;

export function isCredentialItemPublic(item: {
  contentStatus: string;
  publicationState: string;
  published: boolean;
  approvedForPublication: boolean;
}): boolean {
  return (
    item.contentStatus === "verified" &&
    item.publicationState === "published" &&
    item.published === true &&
    item.approvedForPublication === true
  );
}

function validateCredentialImage(
  asset: CredentialImageAsset,
  slug: string,
  label: string,
  issue: (msg: string) => void
) {
  const validSrc = asset.devSpecimen
    ? asset.src.startsWith("data:image/svg+xml")
    : new RegExp(
        `^/images/credentials/${isSlug(slug) ? slug : ""}/[a-z0-9-]+[.](webp|png|jpg|jpeg)$`
      ).test(asset.src);
  if (
    !asset.approvedForPublication ||
    !isText(asset.alt) ||
    !Number.isInteger(asset.width) ||
    !Number.isInteger(asset.height) ||
    asset.width < 1 ||
    asset.height < 1 ||
    !validSrc
  ) {
    issue(`invalid ${label} image asset path, dimensions, or alt text`);
  }
}

export function validateCredentials(
  registry: CredentialRegistry,
  referenceMonth: string
): string[] {
  const errors: string[] = [];
  const issuers = new Map<string, CredentialIssuer>();
  const ids = new Set<string>();
  const slugs = new Set<string>();

  if (!parseEmploymentDate(referenceMonth)?.month) {
    errors.push("referenceMonth must use YYYY-MM");
  }

  for (const issuer of registry.issuers) {
    if (!isSlug(issuer.id) || issuers.has(issuer.id)) {
      errors.push(`${issuer.id}: invalid or duplicate issuer ID`);
    }
    if (!isSlug(issuer.slug)) errors.push(`${issuer.id}: invalid issuer slug`);
    if (!VALID_STATES.has(issuer.publicationState)) {
      errors.push(`${issuer.id}: invalid issuer publicationState`);
    }
    if (issuer.published && !isCredentialItemPublic(issuer)) {
      errors.push(`${issuer.id}: published issuer must be verified, approved, and state=published`);
    }
    issuers.set(issuer.id, issuer);
    if (!isCredentialItemPublic(issuer)) continue;
    if (!isText(issuer.name)) errors.push(`${issuer.id}: issuer name required`);
    if (
      issuer.website !== undefined &&
      (!issuer.website.startsWith("https://") || !isSafeExternalUrl(issuer.website))
    ) {
      errors.push(`${issuer.id}: invalid HTTPS issuer website`);
    }
  }

  for (const cred of registry.credentials) {
    const issue = (msg: string) => errors.push(`${cred.id}: ${msg}`);
    if (!isSlug(cred.id) || ids.has(cred.id)) issue("invalid or duplicate credential ID");
    if (!isSlug(cred.slug) || slugs.has(cred.slug)) issue("invalid or duplicate credential slug");
    ids.add(cred.id);
    slugs.add(cred.slug);

    if (!VALID_STATES.has(cred.publicationState)) issue("invalid publicationState");
    if (cred.published && !isCredentialItemPublic(cred)) {
      issue("published credential must be verified, approved, and state=published");
    }
    if (!isCredentialItemPublic(cred)) continue;

    const issuer = issuers.get(cred.issuerId);
    if (!issuer || !isCredentialItemPublic(issuer)) issue("unknown or unpublished issuerId");
    if (!isText(cred.title)) issue("credential title required");
    if (!Object.hasOwn(CREDENTIAL_TYPE_LABELS, cred.credentialType)) {
      issue("invalid credentialType");
    }
    if (!Object.hasOwn(CREDENTIAL_VERIFICATION_LABELS, cred.verificationStatus)) {
      issue("invalid verificationStatus");
    }
    if (!VALID_VALIDITY_TYPES.has(cred.validityType)) issue("invalid validityType");

    if (!cred.categoryIds.length) {
      issue("at least one valid credential category is required");
    }
    for (const cat of cred.categoryIds) {
      if (!Object.hasOwn(CREDENTIAL_CATEGORY_LABELS, cat)) {
        issue(`unknown credential category ${cat}`);
      }
    }

    const parsedIssue = parseEmploymentDate(cred.issueDate);
    if (!parsedIssue) {
      issue("valid issueDate (YYYY or YYYY-MM) required");
    } else if (cred.issueDate > (parsedIssue.month ? referenceMonth : referenceMonth.slice(0, 4))) {
      issue("future issueDate is invalid");
    }

    if (cred.validityType === "expires") {
      const parsedExp = parseEmploymentDate(cred.expirationDate);
      if (!parsedExp) {
        issue("expirationDate required when validityType is expires");
      } else if (parsedIssue && cred.expirationDate! < cred.issueDate) {
        issue("expirationDate cannot precede issueDate");
      }
    }

    if (
      cred.credentialUrl !== undefined &&
      (!cred.credentialUrl.startsWith("https://") || !isSafeExternalUrl(cred.credentialUrl))
    ) {
      issue("unsafe or non-HTTPS credentialUrl");
    }
    if (cred.verificationStatus === "verification-link-available" && !cred.credentialUrl) {
      issue("verification-link-available requires a valid HTTPS credentialUrl");
    }

    if (cred.thumbnail) validateCredentialImage(cred.thumbnail, cred.slug, "thumbnail", issue);
    if (cred.previewAsset) validateCredentialImage(cred.previewAsset, cred.slug, "preview", issue);
    if (cred.fullAsset) validateCredentialImage(cred.fullAsset, cred.slug, "full", issue);

    if (cred.documentAsset) {
      const validHref = /^\/documents\/credentials\/[a-z0-9-]+[.](pdf|png|webp)$/i.test(
        cred.documentAsset.href
      );
      if (!cred.documentAsset.approvedForPublication || !validHref) {
        issue("invalid or unapproved credential documentAsset");
      }
    }
  }

  return errors;
}
