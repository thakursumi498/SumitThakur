import { toProjectImageAsset } from "@/lib/assets/registry";
import { defineProject } from "@/lib/projects/defineProject";
import type { CaseStudySection } from "@/types";

const thumb = toProjectImageAsset("oops-thumb", {
  objectFit: "cover",
  background: "#1F2024",
});
const cover = toProjectImageAsset("oops-cover", {
  objectFit: "cover",
  background: "#1F2024",
  caption: "Oops We Did It monochrome Swiss brand direction — illustrative concept visual",
});
const desktopMain = toProjectImageAsset("oops-desktop-main", {
  objectFit: "cover",
  device: "desktop",
  caption: "Flagship editorial landing experience and grid composition — temporary demo UI concept",
});
const desktopDetail = toProjectImageAsset("oops-desktop-detail", {
  objectFit: "cover",
  device: "desktop",
  caption: "Brand identity guidelines, grid rhythm, and design tokens — temporary demo concept",
});
const mobileScreen = toProjectImageAsset("oops-mobile", {
  objectFit: "cover",
  device: "mobile",
  caption: "Mobile Swiss typographic brand landing view — temporary demo UI concept",
});

const visualSections: CaseStudySection[] = [];
if (desktopMain && mobileScreen) {
  visualSections.push({
    id: "brand-system-overview",
    type: "multi-device",
    eyebrow: "Digital Identity Concept",
    heading: "Swiss editorial typography across desktop and mobile",
    description:
      "Illustrative brand touchpoints pairing bold monochrome typography, structured hairline grids, and restrained electric-blue focus accents.",
    composition: "browser-phone",
    primary: desktopMain,
    phone: mobileScreen,
    frameColour: "charcoal",
    background: "#F1F1F1",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "01",
    mediaLabel: "Illustrative concept visual",
  });
}
if (desktopDetail) {
  visualSections.push({
    id: "design-token-specimen",
    type: "full-width-media",
    eyebrow: "Visual Architecture",
    heading: "Identity guidelines and typographic system specimen",
    image: desktopDetail,
    layout: "contained",
    aspectRatio: "16:9",
    background: "#1F2024",
    theme: "dark",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "02",
    mediaLabel: "Illustrative concept visual",
  });
}

/**
 * Oops We Did It — Canonical Project Entry
 *
 * Verified project identity paired with centralized temporary demo concept visuals
 * (replace files under `public/images/real/projects/oops-we-did-it/` once real visuals are ready).
 */
export const oopsWeDidItProject = defineProject({
  id: "oops-we-did-it",
  slug: "oops-we-did-it",
  title: "Oops We Did It",
  summary: "A brand focused on technology and digital solutions.",
  primaryCategory: "Digital Brand",
  categories: ["web-development", "digital-products"],
  projectType: "Technology & Digital Solutions Brand",
  featured: false,
  published: true,
  displayOrder: 6,
  status: "unknown",
  caseStudyStatus: "partial",
  theme: {
    background: "#FFFFFF",
    foreground: "#1C1D20",
    accent: "#455CE9",
    coverBackground: "#1F2024",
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
    background: "#1F2024",
    enableReveal: true,
    enableLightbox: true,
  },
  links: {},
  sections: visualSections,
  relatedSlugs: ["portmic", "ai-voice-calling-agent"],
  seo: {
    schemaType: "CreativeWork",
  },
});
