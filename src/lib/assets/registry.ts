import { demoAssetConfig, PORTFOLIO_ASSETS } from "@/config/assets";
import type { PortfolioAssetId, PortfolioAssetRecord } from "@/types/assets";
import type { ProjectImageAsset } from "@/types/case-study";
import type { PublishedPersonalPhoto } from "@/types/personal";
import type { PortraitAsset } from "@/types/profile";

/**
 * Retrieves a single asset record from the centralized portfolio asset registry.
 * Returns `null` when Demo Asset Mode is disabled (`demoAssetConfig.useDemoAssets === false`)
 * and the asset is still a temporary demo asset.
 */
export function getPortfolioAsset(id: PortfolioAssetId): PortfolioAssetRecord | null {
  const record = PORTFOLIO_ASSETS[id];
  if (!record) return null;
  if (record.isDemo && !demoAssetConfig.useDemoAssets) {
    return null;
  }
  return record;
}

/**
 * Converts a centralized asset entry into a validated `ProjectImageAsset` with intrinsic
 * dimensions, responsive fit defaults, and instant WebP `blurDataURL` placeholder.
 */
export function toProjectImageAsset(
  id: PortfolioAssetId,
  overrides: Partial<Omit<ProjectImageAsset, "src" | "width" | "height">> = {}
): ProjectImageAsset | null {
  const asset = getPortfolioAsset(id);
  if (!asset) return null;

  return {
    id: overrides.id ?? asset.id,
    src: asset.src,
    alt: overrides.alt ?? asset.alt,
    width: asset.width,
    height: asset.height,
    objectPosition: overrides.objectPosition ?? asset.focalPoint,
    blurDataURL: asset.blurDataURL,
    isDemo: asset.isDemo,
    ...overrides,
  };
}

/**
 * Builds the temporary editorial portrait object for the About page display frame when
 * `personalProfile.portrait` is still `null` (preserving `Schema.org Person.image === undefined`
 * so a temporary studio model is never misrepresented as Sumit Thakur in structured data).
 */
export function getDemoAboutPortrait(): PortraitAsset | null {
  const asset = getPortfolioAsset("about-portrait");
  if (!asset) return null;

  return {
    src: asset.src,
    alt: asset.alt,
    width: asset.width,
    height: asset.height,
    aspectRatio: "4:5",
    objectPosition: asset.focalPoint,
    mobileObjectPosition: asset.mobileFocalPoint ?? asset.focalPoint,
    treatment: "natural",
    caption: "Editorial studio visual — temporary placeholder portrait",
    approvedForPublication: true,
    blurDataURL: asset.blurDataURL,
    isDemo: true,
    isLcpCandidate: false,
  };
}

/**
 * Builds the two temporary editorial studio photographs for the About page's visual gallery
 * when zero owner-supplied authentic lifestyle photographs are published yet.
 */
export function getDemoAboutPhotography(): readonly PublishedPersonalPhoto[] {
  const workspace = getPortfolioAsset("about-workspace");
  const craft = getPortfolioAsset("about-craft-detail");
  const photos: PublishedPersonalPhoto[] = [];

  if (workspace) {
    photos.push({
      id: workspace.id,
      src: workspace.src,
      alt: workspace.alt,
      width: workspace.width,
      height: workspace.height,
      caption: "Studio desk composition — temporary editorial demonstration visual",
      category: "workspace",
      objectFit: "cover",
      objectPosition: workspace.focalPoint,
      blurDataURL: workspace.blurDataURL,
      isDemo: true,
    });
  }

  if (craft) {
    photos.push({
      id: craft.id,
      src: craft.src,
      alt: craft.alt,
      width: craft.width,
      height: craft.height,
      caption: "Wireframe craft & architecture study — temporary editorial demonstration visual",
      category: "creative-process",
      objectFit: "cover",
      objectPosition: craft.focalPoint,
      blurDataURL: craft.blurDataURL,
      isDemo: true,
    });
  }

  return photos;
}

/**
 * Returns a flat read-only inventory of all registered assets (for audits, docs, and dev tools).
 */
export function getDemoAssetsInventory(): readonly PortfolioAssetRecord[] {
  return Object.values(PORTFOLIO_ASSETS);
}
