import { personalProfile } from "@/config/profile";
import type { AboutPageConfig } from "@/types/profile";

/**
 * Centralized About Page presentation & motion configuration (Prompt 21 Section 55).
 *
 * Separates visual & motion settings from verified personal profile data in
 * `src/config/profile.ts`. Editorial headlines and narrative copy are explicitly
 * marked `contentStatus: "draft"` until owner approval is recorded.
 */
export const aboutConfig: AboutPageConfig = {
  headline: {
    text: "Engineering digital products with clarity and craft.",
    eyebrow: null,
    maxWidth: "78rem",
    contentStatus: "draft",
  },
  introduction: {
    eyebrow: personalProfile.professionalTitle,
    lead: personalProfile.shortIntroduction.value,
    paragraphs: [
      "My work spans full-stack architecture, interface engineering, and applied AI systems — uniting structured software design with refined visual execution so complex tools remain clear and effortless to use.",
    ],
    contentStatus: "draft",
  },
  globe: {
    enabled: true,
    desktopSize: 156,
    tabletSize: 120,
    mobileSize: 88,
    desktopGlobeSize: 72,
    tabletGlobeSize: 58,
    mobileGlobeSize: 44,
    background: "#455CE9",
    foreground: "#FFFFFF",
    rotationDuration: 11,
    rotationDirection: "clockwise",
    axialTilt: 14,
    scrollParallaxPx: 26,
  },
  actions: {
    fallbackAction: {
      label: "Explore my work",
      href: "/work",
      ariaLabel: "Explore my work — selected projects by Sumit Thakur",
      transitionTitle: "Work",
    },
    resumeLabelView: "View resume",
    resumeLabelDownload: "Download resume",
  },
  closing: {
    eyebrow: "Selected Work",
    note: "Explore engineered platforms, AI automation tools, and digital products in the archive.",
    actionLabel: "View all work",
    actionHref: "/work",
    actionTransitionTitle: "Work",
  },
  seo: {
    title: "About",
    description: `Learn more about ${personalProfile.fullName} — ${personalProfile.professionalTitle} based in ${personalProfile.location.display}, focused on full-stack engineering, AI & automation, and digital products.`,
    canonicalPath: "/about",
    contentStatus: "draft",
  },
  animation: {
    eyebrowDuration: 0.48,
    headlineDuration: 1.0,
    headlineStagger: 0.09,
    dividerDuration: 0.9,
    globeDuration: 0.8,
    introRevealDuration: 0.88,
    introLineStagger: 0.075,
    introBodyDuration: 0.7,
    introBodyOffsetPx: 20,
    portraitRevealDuration: 1.15,
    portraitInitialScale: 1.08,
    portraitParallaxDesktopPx: 48,
    portraitParallaxTabletPx: 24,
    portraitParallaxMobilePx: 0,
    portraitParallaxScrub: 0.95,
    portraitPointerMaxPx: 5,
    signatureDuration: 1.4,
    revealStart: "top 82%",
  },
};
