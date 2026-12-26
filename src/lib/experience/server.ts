import "server-only";
import { statSync } from "node:fs";
import { join } from "node:path";
import { getVerifiedResumeDestination } from "@/config/profile";
import { experiences, organizations, professionalHistoryComplete } from "@/data/experience";
import { getExperiencePageData } from "./registry";

function existsInPublic(path: string) {
  return statSync(join(process.cwd(), "public", path), { throwIfNoEntry: false })?.isFile();
}

export function getProfessionalHistory() {
  const month = new Date().toISOString().slice(0, 7);
  const history = getExperiencePageData(
    { experiences, organizations, historyComplete: professionalHistoryComplete },
    month
  );
  for (const { company } of history.roles) {
    if (company.logo && (company.logo.devSpecimen || !existsInPublic(company.logo.src))) {
      company.logo = undefined;
    }
  }
  return history;
}

export function getPublicResume() {
  const destination = getVerifiedResumeDestination();
  if (!destination) return null;
  if (
    destination.isDownload &&
    (!/^\/documents\/[a-z0-9_-]+\.pdf$/i.test(destination.href) ||
      !existsInPublic(destination.href))
  )
    return null;
  return destination;
}
