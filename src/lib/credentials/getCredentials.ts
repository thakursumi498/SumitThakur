import {
  CREDENTIAL_CATEGORY_LABELS,
  CREDENTIAL_TYPE_LABELS,
  CREDENTIAL_VERIFICATION_LABELS,
} from "@/config/credentials";
import type {
  CredentialCategoryId,
  CredentialCategoryWithCount,
  CredentialImageAsset,
  ProfessionalCredential,
  PublishedCredential,
} from "@/types/credential";
import { getCredentialValidity } from "./getCredentialValidity";
import {
  isCredentialItemPublic,
  validateCredentials,
  type CredentialRegistry,
} from "./validateCredential";

function compareCredentials(a: ProfessionalCredential, b: ProfessionalCredential): number {
  if (a.issueDate !== b.issueDate) return a.issueDate > b.issueDate ? -1 : 1;
  if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
  return a.id.localeCompare(b.id);
}

function resolveAsset(
  asset: CredentialImageAsset | null | undefined,
  assetExists?: (src: string) => boolean
): CredentialImageAsset | null {
  if (!asset || !asset.approvedForPublication) return null;
  if (asset.devSpecimen) return asset;
  if (assetExists && !assetExists(asset.src)) return null;
  return asset;
}

/**
 * Pure canonical credential selector returning strictly allowlisted public items.
 * Never exposes private evidenceReference or internalNote.
 */
export function getPublishedCredentials(
  registry: CredentialRegistry,
  referenceMonth: string,
  assetExists?: (src: string) => boolean
): readonly PublishedCredential[] {
  const errors = validateCredentials(registry, referenceMonth);
  if (errors.length > 0) {
    throw new Error(`Invalid credentials registry:\n${errors.join("\n")}`);
  }

  const issuerMap = new Map(registry.issuers.map((i) => [i.id, i]));

  return [...registry.credentials]
    .filter(isCredentialItemPublic)
    .sort(compareCredentials)
    .map((cred): PublishedCredential => {
      const rawIssuer = issuerMap.get(cred.issuerId)!;
      const issuerLogo =
        rawIssuer.logo &&
        rawIssuer.logo.approvedForPublication &&
        (rawIssuer.logo.devSpecimen || !assetExists || assetExists(rawIssuer.logo.src))
          ? rawIssuer.logo
          : null;

      const thumbnail = resolveAsset(cred.thumbnail, assetExists);
      const previewAsset = resolveAsset(cred.previewAsset, assetExists) ?? thumbnail;
      const fullAsset = resolveAsset(cred.fullAsset, assetExists) ?? previewAsset;
      const documentAsset =
        cred.documentAsset &&
        cred.documentAsset.approvedForPublication &&
        (!assetExists || assetExists(cred.documentAsset.href))
          ? cred.documentAsset
          : null;

      return {
        id: cred.id,
        slug: cred.slug,
        title: cred.title,
        issuer: {
          id: rawIssuer.id,
          slug: rawIssuer.slug,
          name: rawIssuer.name,
          ...(rawIssuer.website ? { website: rawIssuer.website } : {}),
          logo: issuerLogo,
          ...(rawIssuer.description ? { description: rawIssuer.description } : {}),
        },
        credentialType: cred.credentialType,
        credentialTypeLabel: CREDENTIAL_TYPE_LABELS[cred.credentialType],
        categoryIds: [...new Set(cred.categoryIds)],
        issueDate: cred.issueDate,
        ...(cred.expirationDate ? { expirationDate: cred.expirationDate } : {}),
        validity: getCredentialValidity(cred, referenceMonth),
        ...(cred.credentialId ? { credentialId: cred.credentialId } : {}),
        ...(cred.credentialUrl ? { credentialUrl: cred.credentialUrl } : {}),
        ...(cred.description ? { description: cred.description } : {}),
        skills: [...(cred.skills ?? [])],
        thumbnail,
        previewAsset,
        fullAsset,
        documentAsset,
        verificationStatus: cred.verificationStatus,
        verificationLabel: CREDENTIAL_VERIFICATION_LABELS[cred.verificationStatus],
        ...(cred.verificationCheckedAt
          ? { verificationCheckedAt: cred.verificationCheckedAt }
          : {}),
        ...(cred.credentialLevel ? { credentialLevel: cred.credentialLevel } : {}),
        featured: cred.featured,
      };
    });
}

export function getFeaturedCredentials(
  credentials: readonly PublishedCredential[]
): readonly PublishedCredential[] {
  const featured = credentials.filter((c) => c.featured);
  return featured.length > 0 ? featured : credentials;
}

export function getCredentialById(
  credentials: readonly PublishedCredential[],
  id: string
): PublishedCredential | null {
  return credentials.find((c) => c.id === id) ?? null;
}

export function getCredentialsByCategory(
  credentials: readonly PublishedCredential[],
  category: "all" | CredentialCategoryId
): readonly PublishedCredential[] {
  if (category === "all") return credentials;
  return credentials.filter((c) => c.categoryIds.includes(category));
}

/**
 * Dynamically derives active credential categories & counts strictly from published credentials.
 * Never emits empty categories.
 */
export function getCredentialCategoryCounts(
  credentials: readonly PublishedCredential[]
): readonly CredentialCategoryWithCount[] {
  if (credentials.length === 0) return [];
  const counts = new Map<CredentialCategoryId, number>();
  for (const cred of credentials) {
    for (const cat of cred.categoryIds) {
      counts.set(cat, (counts.get(cat) ?? 0) + 1);
    }
  }
  const derived: CredentialCategoryWithCount[] = [
    { id: "all", label: "All", count: credentials.length },
  ];
  for (const [id, label] of Object.entries(CREDENTIAL_CATEGORY_LABELS) as [
    CredentialCategoryId,
    string,
  ][]) {
    const count = counts.get(id) ?? 0;
    if (count > 0) {
      derived.push({ id, label, count });
    }
  }
  return derived;
}
