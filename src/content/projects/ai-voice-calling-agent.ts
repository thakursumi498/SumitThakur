import { toProjectImageAsset } from "@/lib/assets/registry";
import { defineProject } from "@/lib/projects/defineProject";
import type { CaseStudySection } from "@/types";

const thumb = toProjectImageAsset("ai-voice-thumb", {
  objectFit: "cover",
  background: "#1C2026",
});
const cover = toProjectImageAsset("ai-voice-cover", {
  objectFit: "cover",
  background: "#1C2026",
  caption: "AI Voice Calling Agent acoustic synthesis & transcript system — illustrative concept",
});
const desktopMain = toProjectImageAsset("ai-voice-desktop-main", {
  objectFit: "cover",
  device: "desktop",
  caption:
    "Live voice call monitor, audio telemetry, and turn-by-turn transcript — temporary demo UI",
});
const desktopDetail = toProjectImageAsset("ai-voice-desktop-detail", {
  objectFit: "cover",
  device: "desktop",
  caption: "Agent prompt editor, voice persona tuning, and webhook routing — temporary demo UI",
});
const mobileScreen = toProjectImageAsset("ai-voice-mobile", {
  objectFit: "cover",
  device: "mobile",
  caption: "Mobile active voice call waveform and real-time transcript — temporary demo UI",
});

const visualSections: CaseStudySection[] = [];
if (desktopMain && mobileScreen) {
  visualSections.push({
    id: "live-call-console",
    type: "multi-device",
    eyebrow: "Conversational Telemetry Concept",
    heading: "Real-time call console and mobile voice handoff",
    description:
      "Illustrative interface concept highlighting low-latency call monitoring, live speaker transcripts, and clean mobile call controls.",
    composition: "laptop-phone",
    primary: desktopMain,
    phone: mobileScreen,
    frameColour: "charcoal",
    background: "#1C2026",
    theme: "dark",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "01",
    mediaLabel: "Illustrative concept visual",
  });
}
if (desktopDetail) {
  visualSections.push({
    id: "prompt-studio",
    type: "browser",
    eyebrow: "Agent Configuration",
    heading: "System prompt routing and webhook call-flow studio",
    screenshot: desktopDetail,
    showToolbar: true,
    background: "#F1F1F1",
    enableReveal: true,
    enableLightbox: true,
    mediaNumber: "02",
    mediaLabel: "Illustrative concept visual",
  });
}

/**
 * AI Voice Calling Agent — Canonical Project Entry
 *
 * Verified project identity paired with centralized temporary demo concept visuals
 * (replace files under `public/images/real/projects/ai-voice-agent/` once real screenshots are ready).
 */
export const aiVoiceCallingAgentProject = defineProject({
  id: "ai-voice-calling-agent",
  slug: "ai-voice-calling-agent",
  title: "AI Voice Calling Agent",
  summary: "Conversational AI for automating business calls.",
  primaryCategory: "Conversational AI",
  categories: ["ai-automation"],
  projectType: "Conversational AI System",
  featured: true,
  published: true,
  displayOrder: 4,
  status: "unknown",
  caseStudyStatus: "partial",
  theme: {
    background: "#FFFFFF",
    foreground: "#1C1D20",
    accent: "#455CE9",
    coverBackground: "#1C2026",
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
    background: "#1C2026",
    enableReveal: true,
    enableLightbox: true,
  },
  links: {},
  sections: visualSections,
  relatedSlugs: ["relay", "oops-we-did-it"],
  seo: {
    schemaType: "SoftwareApplication",
  },
});
