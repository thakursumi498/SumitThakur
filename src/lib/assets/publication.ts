import type { PortfolioAssetRecord } from "@/types/assets";

export function hasApprovedPortfolioAsset(
  asset: PortfolioAssetRecord,
  replacementExists = false
): boolean {
  return asset.approvedForPublication && (!asset.isDemo || replacementExists);
}
