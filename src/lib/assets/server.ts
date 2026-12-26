import "server-only";

import { statSync } from "node:fs";
import path from "node:path";
import { demoAssetConfig, PORTFOLIO_ASSETS } from "@/config/assets";
import { getApprovedPortrait } from "@/config/profile";
import type { PortfolioAssetId, PortfolioAssetRecord } from "@/types/assets";
import type { CaseStudySection, ProjectImageAsset } from "@/types/case-study";
import type { PublishedPersonalPhoto } from "@/types/personal";
import type { PortraitAsset } from "@/types/profile";
import type { Project } from "@/types/project";
import type { ContactPortraitData } from "@/types/contact";
import { hasApprovedPortfolioAsset } from "./publication";

const PUBLIC_ROOT = path.join(process.cwd(), "public");
const assetsBySource = new Map(
  Object.values(PORTFOLIO_ASSETS).map((record) => [record.src, record])
);

function resolvePublicFileExists(webPath: string): boolean {
  if (!webPath.startsWith("/")) return false;
  const diskPath = path.join(PUBLIC_ROOT, webPath.slice(1));
  return statSync(diskPath, { throwIfNoEntry: false })?.isFile() ?? false;
}

/**
 * Server-side asset resolver implementing Demo Asset Mode with real-asset precedence.
 *
 * Use an approved real source, or the registered illustrative source in demo mode.
 */
export function resolveServerAsset(id: PortfolioAssetId): PortfolioAssetRecord | null {
  const record = PORTFOLIO_ASSETS[id];
  if (!record) return null;

  if (!record.isDemo) return hasApprovedPortfolioAsset(record) ? record : null;

  if (
    record.approvedForPublication &&
    demoAssetConfig.preferRealAssets &&
    resolvePublicFileExists(record.realSrc)
  ) {
    return {
      ...record,
      src: record.realSrc,
      isDemo: false,
      isConceptVisual: false,
    };
  }

  if (!demoAssetConfig.useDemoAssets) {
    return null;
  }

  return { ...record, approvedForPublication: false };
}

/**
 * Server-resolved About display portrait (prefers `public/images/real/about/about-portrait.webp`
 * when present, falling back to the temporary editorial demo portrait while `useDemoAssets` is true).
 */
export function resolveServerAboutPortrait(): PortraitAsset | null {
  const asset = resolveServerAsset("about-portrait");
  if (!asset) return null;

  return {
    src: asset.src,
    alt: asset.isDemo ? asset.alt : "Editorial portrait of Sumit Thakur",
    width: asset.width,
    height: asset.height,
    aspectRatio: "4:5",
    objectPosition: asset.focalPoint,
    mobileObjectPosition: asset.mobileFocalPoint ?? asset.focalPoint,
    treatment: "natural",
    caption: asset.isDemo ? "Illustrative portrait" : undefined,
    approvedForPublication: true,
    blurDataURL: asset.isDemo ? asset.blurDataURL : undefined,
    isDemo: asset.isDemo,
    isLcpCandidate: false,
  };
}

export function resolveServerApprovedAvatar(): ContactPortraitData | null {
  const avatar = resolveServerAsset("contact-avatar");
  if (avatar && !avatar.isDemo) {
    return {
      src: avatar.src,
      alt: avatar.alt,
      width: avatar.width,
      height: avatar.height,
      blurDataURL: avatar.blurDataURL,
      isDemo: false,
    };
  }

  const profilePortrait = getApprovedPortrait();
  const approvedProfile = profilePortrait?.isDemo ? null : profilePortrait;
  if (!approvedProfile) return null;

  return {
    src: approvedProfile.src,
    alt: approvedProfile.alt,
    width: approvedProfile.width,
    height: approvedProfile.height,
    blurDataURL: approvedProfile.blurDataURL,
    isDemo: false,
  };
}

/**
 * Server-resolved About studio photography (auto-upgrades any file placed under `public/images/real/about/`).
 */
export function resolveServerAboutPhotography(): readonly PublishedPersonalPhoto[] {
  const workspace = resolveServerAsset("about-workspace");
  const craft = resolveServerAsset("about-craft-detail");
  const photos: PublishedPersonalPhoto[] = [];

  if (workspace) {
    photos.push({
      id: workspace.id,
      src: workspace.src,
      alt: workspace.alt,
      width: workspace.width,
      height: workspace.height,
      caption: workspace.isDemo
        ? "Studio desk composition — temporary editorial demonstration visual"
        : undefined,
      category: "workspace",
      objectFit: "cover",
      objectPosition: workspace.focalPoint,
      blurDataURL: workspace.isDemo ? workspace.blurDataURL : undefined,
      isDemo: workspace.isDemo,
    });
  }

  if (craft) {
    photos.push({
      id: craft.id,
      src: craft.src,
      alt: craft.alt,
      width: craft.width,
      height: craft.height,
      caption: craft.isDemo
        ? "Wireframe craft & architecture study — temporary editorial demonstration visual"
        : undefined,
      category: "creative-process",
      objectFit: "cover",
      objectPosition: craft.focalPoint,
      blurDataURL: craft.isDemo ? craft.blurDataURL : undefined,
      isDemo: craft.isDemo,
    });
  }

  return photos;
}

function upgradeImageAssetIfRealExists(
  asset: ProjectImageAsset | null | undefined
): ProjectImageAsset | null {
  if (!asset) return null;
  if (!demoAssetConfig.preferRealAssets) return asset;

  const registered = assetsBySource.get(asset.src);
  const approved = registered?.approvedForPublication ? resolveServerAsset(registered.id) : null;
  if (approved && !approved.isDemo && approved.src !== asset.src) {
    return {
      ...asset,
      src: approved.src,
      alt: approved.alt,
      width: approved.width,
      height: approved.height,
      objectPosition: approved.focalPoint,
      isDemo: false,
      blurDataURL: undefined,
    };
  }

  return asset;
}

function upgradeSectionMedia(section: CaseStudySection): CaseStudySection {
  switch (section.type) {
    case "single-image":
      return { ...section, image: upgradeImageAssetIfRealExists(section.image) ?? section.image };
    case "image-grid":
    case "gallery":
    case "asymmetric-media":
      return {
        ...section,
        images: section.images.map((img) => upgradeImageAssetIfRealExists(img) ?? img),
      };
    case "laptop":
    case "browser":
    case "tablet":
      return {
        ...section,
        screenshot: upgradeImageAssetIfRealExists(section.screenshot) ?? section.screenshot,
      };
    case "phone":
      return {
        ...section,
        screens: section.screens.map((img) => upgradeImageAssetIfRealExists(img) ?? img),
      };
    case "multi-device":
      return {
        ...section,
        primary: upgradeImageAssetIfRealExists(section.primary) ?? section.primary,
        secondary: section.secondary
          ? (upgradeImageAssetIfRealExists(section.secondary) ?? section.secondary)
          : undefined,
        tablet: section.tablet
          ? (upgradeImageAssetIfRealExists(section.tablet) ?? section.tablet)
          : undefined,
        phone: section.phone
          ? (upgradeImageAssetIfRealExists(section.phone) ?? section.phone)
          : undefined,
      };
    case "full-width-media":
      return {
        ...section,
        image: section.image
          ? (upgradeImageAssetIfRealExists(section.image) ?? section.image)
          : undefined,
      };
    case "feature-media":
      return { ...section, image: upgradeImageAssetIfRealExists(section.image) ?? section.image };
    default:
      return section;
  }
}

/**
 * Substitutes approved project imagery throughout the rendered case study and archive.
 */
export function resolveServerProjectAssets(project: Project): Project {
  if (!demoAssetConfig.preferRealAssets) return project;

  const thumbnail = upgradeImageAssetIfRealExists(project.assets.thumbnail);
  const hoverPreview = upgradeImageAssetIfRealExists(project.assets.hoverPreview);
  const cover = upgradeImageAssetIfRealExists(project.assets.cover);
  const desktopScreenshots = project.assets.desktopScreenshots.map(
    (img) => upgradeImageAssetIfRealExists(img) ?? img
  );
  const mobileScreenshots = project.assets.mobileScreenshots.map(
    (img) => upgradeImageAssetIfRealExists(img) ?? img
  );
  const gallery = project.assets.gallery.map((img) => upgradeImageAssetIfRealExists(img) ?? img);

  return {
    ...project,
    assets: {
      ...project.assets,
      thumbnail,
      hoverPreview,
      cover,
      desktopScreenshots,
      mobileScreenshots,
      gallery,
    },
    thumbnail,
    hoverPreview,
    coverImage: cover,
    screenshots: [...desktopScreenshots, ...mobileScreenshots, ...gallery],
    previews: {
      desktop: desktopScreenshots[0] ?? null,
      mobile: mobileScreenshots[0] ?? null,
    },
    sections: project.sections.map(upgradeSectionMedia),
  };
}
