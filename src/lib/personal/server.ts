import "server-only";

import fs from "node:fs";
import path from "node:path";
import {
  beyondCodingNarrativeRecord,
  futureDirectionRecord,
  personalInterestRecords,
  personalPhilosophyRecord,
  personalPhotographyRecords,
  personalValuesRecords,
  signatureStatementRecord,
  workingPrincipleRecords,
} from "@/data/personal";
import { getProfessionalHistory } from "@/lib/experience/server";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import type {
  PublishedPersonalContent,
  RelatedExperienceRef,
  RelatedProjectRef,
} from "@/types/personal";
import { buildPublishedPersonalContent } from "./getPublishedPersonalContent";

const PUBLIC_ROOT = path.resolve(process.cwd(), "public");

function publicPhotoExists(src: string): boolean {
  if (!src.startsWith("/images/") || src.includes("..") || src.includes("\0")) {
    return false;
  }
  const absPath = path.resolve(PUBLIC_ROOT, src.slice(1));
  if (!absPath.startsWith(PUBLIC_ROOT + path.sep)) {
    return false;
  }
  try {
    return fs.statSync(absPath).isFile();
  } catch {
    return false;
  }
}

/**
 * Server-only canonical loader for all Prompt 25 Personal Identity sections on `/about`.
 * Validates local assets against `public/` via `fs.statSync`, strips all internal review &
 * privacy notes, rejects `devSpecimen` fixtures, and binds verified project & experience links.
 */
export function getPublishedPersonalContent(): PublishedPersonalContent {
  const projects = getPublishedProjects();
  const projectMap = new Map<string, RelatedProjectRef>(
    projects.map((p) => [
      p.id,
      {
        id: p.id,
        slug: p.slug,
        title: p.title,
        category: p.primaryCategory,
        href: `/work/${p.slug}`,
      },
    ])
  );

  // Also index by slug for convenience while keeping canonical ID lookup primary
  for (const p of projects) {
    if (!projectMap.has(p.slug)) {
      projectMap.set(p.slug, {
        id: p.id,
        slug: p.slug,
        title: p.title,
        category: p.primaryCategory,
        href: `/work/${p.slug}`,
      });
    }
  }

  const history = getProfessionalHistory();
  const experienceMap = new Map<string, RelatedExperienceRef>(
    history.roles.map((r) => [
      r.id,
      {
        id: r.id,
        anchor: r.anchor,
        roleTitle: r.roleTitle,
        companyName: r.company.name,
        href: `/experience#${r.anchor}`,
      },
    ])
  );

  return buildPublishedPersonalContent({
    philosophy: personalPhilosophyRecord,
    values: personalValuesRecords,
    workingPrinciples: workingPrincipleRecords,
    beyondCodingHeader: beyondCodingNarrativeRecord,
    interests: personalInterestRecords,
    photography: personalPhotographyRecords,
    futureDirection: futureDirectionRecord,
    signatureStatement: signatureStatementRecord,
    projectMap,
    experienceMap,
    assetExists: publicPhotoExists,
    allowDevSpecimens: false,
  });
}
