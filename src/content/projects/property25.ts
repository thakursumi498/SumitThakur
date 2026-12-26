import { toProjectImageAsset } from "@/lib/assets/registry";
import { defineProject } from "@/lib/projects/defineProject";
import type { CaseStudySection } from "@/types";

const thumb = toProjectImageAsset("property25-thumb", {
  objectFit: "cover",
  background: "#272624",
});
const cover = toProjectImageAsset("property25-cover", {
  objectFit: "cover",
  background: "#272624",
  caption: "Property25 architectural real estate marketplace — illustrative concept visual",
});
const desktopMain = toProjectImageAsset("property25-desktop-main", {
  objectFit: "cover",
  device: "desktop",
  caption: "Split-screen property search and neighborhood map explorer — temporary demo UI concept",
});
const desktopDetail = toProjectImageAsset("property25-desktop-detail", {
  objectFit: "cover",
  device: "desktop",
  caption:
    "Residence editorial gallery, specifications, and floor plan — temporary demo UI concept",
});
const mobileScreen = toProjectImageAsset("property25-mobile", {
  objectFit: "cover",
  device: "mobile",
  caption: "Mobile property card and private viewing request — temporary demo UI concept",
});

const visualSections: CaseStudySection[] = [];
if (desktopMain) {
  visualSections.push({
    id: "discovery-experience",
    type: "browser",
    eyebrow: "Marketplace Interface Concept",
    heading: "Architectural search and neighborhood map discovery",
    description:
      "Illustrative interface pairing editorial property photography with structured filter controls and map-synchronized listing pins.",
    screenshot: desktopMain,
    showToolbar: true,
    background: "#F1F1F1",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "01",
    mediaLabel: "Illustrative concept visual",
  });
}
if (desktopDetail && cover) {
  visualSections.push({
    id: "listing-perspectives",
    type: "asymmetric-media",
    eyebrow: "Property Presentation",
    heading: "Editorial residence details and spatial photography",
    layout: "large-left",
    images: [desktopDetail, cover],
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "02",
    mediaLabel: "Illustrative concept visuals",
  });
}
if (mobileScreen) {
  visualSections.push({
    id: "mobile-browsing",
    type: "phone",
    eyebrow: "Mobile Discovery",
    heading: "Seamless residence browsing and viewing inquiries",
    screens: [mobileScreen],
    composition: "single",
    frameColour: "charcoal",
    background: "#F1F1F1",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "03",
    mediaLabel: "Illustrative mobile concept",
  });
}

/**
 * Property25 — Canonical Project Entry
 *
 * Verified project identity paired with centralized temporary demo concept visuals
 * (replace files under `public/images/real/projects/property25/` once real screenshots are ready).
 */
export const property25Project = defineProject({
  id: "property25",
  slug: "property25",
  title: "Property25",
  summary: "A marketplace for real estate.",
  primaryCategory: "Marketplace",
  categories: ["full-stack", "web-development"],
  projectType: "Real Estate Marketplace",
  featured: true,
  published: true,
  displayOrder: 3,
  status: "unknown",
  caseStudyStatus: "partial",
  theme: {
    background: "#FFFFFF",
    foreground: "#1C1D20",
    accent: "#455CE9",
    coverBackground: "#272624",
    mediaBackground: "#F1F1F1",
    navigationTheme: "light",
    buttonTheme: "blue",
    textContrastMode: "dark-on-light",
  },
  assets: {
    thumbnail: thumb,
    hoverPreview: thumb,
    cover,
    desktopScreenshots: [desktopMain, desktopDetail].filter((item) => item !== null),
    mobileScreenshots: mobileScreen ? [mobileScreen] : [],
    gallery: [cover, desktopMain, desktopDetail].filter((item) => item !== null),
  },
  cover: {
    variant: "full-bleed",
    aspectRatio: "16:9",
    background: "#272624",
    enableReveal: true,
    enableLightbox: true,
  },
  links: {},
  sections: visualSections,
  relatedSlugs: ["portmic", "staffsphere"],
  seo: {
    schemaType: "WebApplication",
  },
});
