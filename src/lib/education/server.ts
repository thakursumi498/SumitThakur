import "server-only";
import { statSync } from "node:fs";
import { join } from "node:path";
import { educationRecords } from "@/data/education";
import { academicInstitutions } from "@/data/institutions";
import type { PublishedEducationRecord } from "@/types/education";
import { getPublishedEducationRecords as selectPublishedEducation } from "./getEducationRecords";

function publicAssetExists(src: string): boolean {
  if (!src.startsWith("/") || src.includes("..")) return false;
  return Boolean(statSync(join(process.cwd(), "public", src), { throwIfNoEntry: false })?.isFile());
}

/**
 * Server-only canonical education loader verifying institution logos exist on disk
 * and stripping any devSpecimen flag before passing data to pages.
 */
export function getPublishedEducationRecords(): readonly PublishedEducationRecord[] {
  const records = selectPublishedEducation(
    { institutions: academicInstitutions, records: educationRecords },
    publicAssetExists
  );
  return records.map((rec) => ({
    ...rec,
    institution: {
      ...rec.institution,
      logo: rec.institution.logo?.devSpecimen ? null : rec.institution.logo,
    },
  }));
}
