import { toProjectImageAsset } from "@/lib/assets/registry";
import { defineProject } from "@/lib/projects/defineProject";
import type { CaseStudySection } from "@/types";

const thumb = toProjectImageAsset("portmic-thumb", {
  objectFit: "cover",
  background: "#262328",
});
const cover = toProjectImageAsset("portmic-cover", {
  objectFit: "cover",
  background: "#262328",
  caption: "Portmic broadcast studio atmosphere and booking concept — illustrative visual",
});
const desktopMain = toProjectImageAsset("portmic-desktop-main", {
  objectFit: "cover",
  device: "desktop",
  caption: "Studio directory and hourly session reservation flow — temporary demo UI concept",
});
const desktopDetail = toProjectImageAsset("portmic-desktop-detail", {
  objectFit: "cover",
  device: "desktop",
  caption: "Post-production audio editing timeline and studio equipment specs — temporary demo UI",
});
const mobileScreen = toProjectImageAsset("portmic-mobile", {
  objectFit: "cover",
  device: "mobile",
  caption: "Mobile acoustic studio slot selector — temporary demo UI concept",
});

const visualSections: CaseStudySection[] = [];
if (desktopMain) {
  visualSections.push({
    id: "studio-booking",
    type: "laptop",
    eyebrow: "Booking Platform Concept",
    heading: "Recording studio discovery and session scheduling",
    description:
      "Illustrative product screens exploring frictionless podcast room selection, transparent studio gear specs, and time-slot booking.",
    screenshot: desktopMain,
    frameColour: "space-grey",
    background: "#F1F1F1",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "01",
    mediaLabel: "Illustrative concept visual",
  });
}
const galleryImages = [desktopDetail, cover, desktopMain].filter((item) => item !== null);
if (galleryImages.length >= 2) {
  visualSections.push({
    id: "production-gallery",
    type: "gallery",
    eyebrow: "Production Ecosystem",
    heading: "Post-production workflows and studio environments",
    images: galleryImages,
    showThumbnails: true,
    showCounter: true,
    loop: true,
    aspectRatio: "16:9",
    enableReveal: true,
    enableLightbox: true,
  });
}
if (mobileScreen) {
  visualSections.push({
    id: "mobile-reservation",
    type: "phone",
    eyebrow: "Creator Mobile Flow",
    heading: "Instant acoustic booth booking on mobile",
    screens: [mobileScreen],
    composition: "single",
    frameColour: "charcoal",
    background: "#262328",
    theme: "dark",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "02",
    mediaLabel: "Illustrative mobile concept",
  });
}

/**
 * Portmic — Canonical Project Entry
 *
 * Verified project identity paired with centralized temporary demo concept visuals
 * (replace files under `public/images/real/projects/portmic/` once real screenshots are ready).
 */
export const portmicProject = defineProject({
  id: "portmic",
  slug: "portmic",
  title: "Portmic",
  summary: "A platform for podcast services and bookings.",
  primaryCategory: "Service Platform",
  categories: ["web-development", "digital-products"],
  projectType: "Service & Booking Platform",
  featured: false,
  published: true,
  displayOrder: 5,
  status: "unknown",
  caseStudyStatus: "partial",
  theme: {
    background: "#FFFFFF",
    foreground: "#1C1D20",
    accent: "#455CE9",
    coverBackground: "#262328",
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
    gallery: galleryImages,
  },
  cover: {
    variant: "editorial",
    aspectRatio: "16:9",
    background: "#262328",
    enableReveal: true,
    enableLightbox: true,
  },
  links: {},
  sections: visualSections,
  relatedSlugs: ["property25", "oops-we-did-it"],
  seo: {
    schemaType: "WebApplication",
  },
});
