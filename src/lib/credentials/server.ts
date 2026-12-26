import "server-only";
import { statSync } from "node:fs";
import { join } from "node:path";
import { professionalCredentials } from "@/data/credentials";
import { credentialIssuers } from "@/data/institutions";
import type { PublishedCredential } from "@/types/credential";
import { getPublishedCredentials as selectPublishedCredentials } from "./getCredentials";

function publicAssetExists(src: string): boolean {
  if (!src.startsWith("/") || src.includes("..")) return false;
  return Boolean(statSync(join(process.cwd(), "public", src), { throwIfNoEntry: false })?.isFile());
}

/**
 * Server-only canonical credentials loader checking every local asset against public/
 * and stripping any devSpecimen flag before passing data to pages.
 */
export function getPublishedCredentials(): readonly PublishedCredential[] {
  const referenceMonth = new Date().toISOString().slice(0, 7);
  const items = selectPublishedCredentials(
    { issuers: credentialIssuers, credentials: professionalCredentials },
    referenceMonth,
    publicAssetExists
  );
  return items.map((cred) => ({
    ...cred,
    issuer: { ...cred.issuer, logo: cred.issuer.logo?.devSpecimen ? null : cred.issuer.logo },
    thumbnail: cred.thumbnail?.devSpecimen ? null : cred.thumbnail,
    previewAsset: cred.previewAsset?.devSpecimen ? null : cred.previewAsset,
    fullAsset: cred.fullAsset?.devSpecimen ? null : cred.fullAsset,
  }));
}
