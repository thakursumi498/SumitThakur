import { toProjectImageAsset } from "@/lib/assets/registry";
import { defineProject } from "@/lib/projects/defineProject";
import type { CaseStudySection } from "@/types";

const thumb = toProjectImageAsset("relay-thumb", {
  objectFit: "cover",
  background: "#1D222A",
});
const cover = toProjectImageAsset("relay-cover", {
  objectFit: "cover",
  background: "#1D222A",
  caption: "Relay WhatsApp automation & campaign architecture — illustrative concept visual",
});
const desktopMain = toProjectImageAsset("relay-desktop-main", {
  objectFit: "cover",
  device: "desktop",
  caption: "Visual trigger and template flow builder — temporary demo UI concept",
});
const desktopDetail = toProjectImageAsset("relay-desktop-detail", {
  objectFit: "cover",
  device: "desktop",
  caption: "Broadcast delivery management and live team inbox — temporary demo UI concept",
});
const mobileScreen = toProjectImageAsset("relay-mobile", {
  objectFit: "cover",
  device: "mobile",
  caption: "Automated customer WhatsApp thread — temporary demo UI concept",
});

const visualSections: CaseStudySection[] = [];
if (desktopMain) {
  visualSections.push({
    id: "automation-canvas",
    type: "laptop",
    eyebrow: "Workflow Architecture Concept",
    heading: "Node-based automation and trigger routing",
    description:
      "Illustrative interface exploring how business teams compose conditional WhatsApp triggers, template replies, and follow-up sequences visually.",
    screenshot: desktopMain,
    frameColour: "charcoal",
    background: "#1D222A",
    theme: "dark",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "01",
    mediaLabel: "Illustrative concept visual",
  });
}
if (desktopDetail && mobileScreen) {
  visualSections.push({
    id: "campaign-and-mobile",
    type: "multi-device",
    eyebrow: "Omnichannel Campaigns",
    heading: "Broadcast control paired with mobile conversation threads",
    composition: "browser-phone",
    primary: desktopDetail,
    phone: mobileScreen,
    frameColour: "charcoal",
    background: "#F1F1F1",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "02",
    mediaLabel: "Illustrative concept visual",
  });
}

/**
 * Relay — Canonical Project Entry
 *
 * Verified project identity paired with centralized temporary demo concept visuals
 * (replace files under `public/images/real/projects/relay/` once real screenshots are ready).
 */
export const relayProject = defineProject({
  id: "relay",
  slug: "relay",
  title: "Relay",
  summary: "A platform for WhatsApp business automation and campaigns.",
  primaryCategory: "AI & Automation",
  categories: ["ai-automation", "full-stack", "digital-products"],
  projectType: "Messaging & Automation Platform",
  featured: true,
  published: true,
  displayOrder: 2,
  status: "unknown",
  caseStudyStatus: "partial",
  theme: {
    background: "#FFFFFF",
    foreground: "#1C1D20",
    accent: "#455CE9",
    coverBackground: "#1D222A",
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
    variant: "editorial",
    aspectRatio: "16:9",
    background: "#1D222A",
    enableReveal: true,
    enableLightbox: true,
  },
  links: {},
  sections: visualSections,
  relatedSlugs: ["ai-voice-calling-agent", "staffsphere"],
  seo: {
    schemaType: "WebApplication",
  },
});
