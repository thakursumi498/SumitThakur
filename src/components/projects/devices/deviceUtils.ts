import type { ProjectImageAsset } from "@/types";

/**
 * Resolves a screen aspect ratio from the real screenshot, clamped to a plausible device range so
 * screenshots are never stretched and frames never distort.
 */
export function resolveScreenRatio(
  asset: Pick<ProjectImageAsset, "width" | "height">,
  fallback: number,
  min: number,
  max: number
): string {
  if (!(asset.width > 0) || !(asset.height > 0)) return String(fallback);
  const ratio = asset.width / asset.height;
  return String(Math.min(max, Math.max(min, ratio)));
}
