import "server-only";
import { statSync } from "node:fs";
import { join } from "node:path";
import { biographyConfig } from "@/config/biography";
import { biographyChapters, biographyDarkStatement } from "@/data/biography";
import type { PublishedBiographyData } from "@/types/biography";
import { buildPublishedBiography } from "./getPublishedChapters";

function existsInPublic(assetPath: string): boolean {
  if (!assetPath.startsWith("/")) return false;
  return Boolean(
    statSync(join(process.cwd(), "public", assetPath), { throwIfNoEntry: false })?.isFile()
  );
}

/**
 * Authoritative server-only biography loader for `/about`.
 * Validates local files against `/public` and guarantees zero draft chapters or
 * internal verification notes reach client bundles.
 */
export function getPublishedBiography(): PublishedBiographyData {
  return buildPublishedBiography(biographyChapters, {
    config: biographyConfig,
    darkStatement: biographyDarkStatement,
    allowDevDataUri: false,
    mediaExists: existsInPublic,
  });
}
