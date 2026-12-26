import { toProjectImageAsset } from "@/lib/assets/registry";
import { defineProject } from "@/lib/projects/defineProject";
import type { CaseStudySection } from "@/types";

const thumb = toProjectImageAsset("staffsphere-thumb", {
  objectFit: "cover",
  background: "#22242A",
});
const cover = toProjectImageAsset("staffsphere-cover", {
  objectFit: "cover",
  background: "#22242A",
  caption: "StaffSphere enterprise workforce suite — illustrative concept visual",
});
const desktopMain = toProjectImageAsset("staffsphere-desktop-main", {
  objectFit: "cover",
  device: "desktop",
  caption: "Directory, attendance overview, and workforce analytics — temporary demo UI concept",
});
const desktopDetail = toProjectImageAsset("staffsphere-desktop-detail", {
  objectFit: "cover",
  device: "desktop",
  caption: "Team scheduling timeline and leave approvals — temporary demo UI concept",
});
const mobileScreen = toProjectImageAsset("staffsphere-mobile", {
  objectFit: "cover",
  device: "mobile",
  caption: "Employee shift check-in and mobile schedule — temporary demo UI concept",
});

const visualSections: CaseStudySection[] = [];
if (desktopMain && mobileScreen) {
  visualSections.push({
    id: "workforce-suite",
    type: "multi-device",
    eyebrow: "Product Interface Concept",
    heading: "Desktop operations paired with employee mobile flows",
    description:
      "Illustrative concept views demonstrating how workforce directories, attendance metrics, and daily mobile check-ins stay unified across screen sizes.",
    composition: "laptop-phone",
    primary: desktopMain,
    phone: mobileScreen,
    frameColour: "space-grey",
    background: "#F1F1F1",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "01",
    mediaLabel: "Illustrative concept visual",
  });
}
if (desktopDetail) {
  visualSections.push({
    id: "scheduling-view",
    type: "browser",
    eyebrow: "Workforce Scheduling",
    heading: "Shift planning and approval timelines",
    screenshot: desktopDetail,
    showToolbar: true,
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "02",
    mediaLabel: "Illustrative concept visual",
  });
}

/**
 * StaffSphere — Canonical Project Entry
 *
 * Verified project identity paired with centralized temporary demo concept visuals
 * (replace files under `public/images/real/projects/staffsphere/` once real screenshots are ready).
 */
export const staffsphereProject = defineProject({
  id: "staffsphere",
  slug: "staffsphere",
  title: "StaffSphere",
  summary: "A human resources and workforce management platform for enterprises.",
  primaryCategory: "Enterprise SaaS",
  categories: ["full-stack", "digital-products"],
  projectType: "Enterprise SaaS Platform",
  featured: true,
  published: true,
  displayOrder: 1,
  status: "unknown",
  caseStudyStatus: "partial",
  theme: {
    background: "#FFFFFF",
    foreground: "#1C1D20",
    accent: "#455CE9",
    coverBackground: "#22242A",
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
    variant: "contained",
    aspectRatio: "16:9",
    background: "#22242A",
    enableReveal: true,
    enableLightbox: true,
  },
  links: {},
  sections: visualSections,
  relatedSlugs: ["relay", "property25"],
  seo: {
    schemaType: "WebApplication",
  },
});
