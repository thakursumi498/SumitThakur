import { featureFlags } from "@/lib/interactions/feature-flags";
import type { NavigationAppearance, NavigationItem } from "@/types";

export const navigationItems: readonly NavigationItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
    description: "Editorial overview, selected work, and creative engineering positioning.",
    showInHeader: false,
    showInMenu: true,
    showInFooter: true,
  },
  {
    id: "work",
    label: "Work",
    href: "/work",
    description: "Selected software systems, SaaS platforms, and AI automation projects.",
    showInHeader: true,
    showInMenu: true,
    showInFooter: true,
  },
  {
    id: "about",
    label: "About",
    href: "/about",
    description: "Background, engineering philosophy, and academic foundation.",
    showInHeader: true,
    showInMenu: true,
    showInFooter: true,
  },
  {
    id: "experience",
    label: "Experience",
    href: "/experience",
    description: "Professional focus and selected engineering work.",
    showInHeader: false,
    showInMenu: true,
    showInFooter: true,
  },
  {
    id: "skills",
    label: "Skills",
    href: "/skills",
    description: "Technologies, engineering disciplines, and technical capabilities.",
    showInHeader: false,
    showInMenu: true,
    showInFooter: true,
  },
  {
    id: "services",
    label: "Services",
    href: "/services",
    description: "Full-stack engineering, AI automation, and SaaS architecture offerings.",
    showInHeader: false,
    showInMenu: true,
    showInFooter: true,
  },
  {
    id: "contact",
    label: "Contact",
    href: "/contact",
    description: "Start a conversation regarding roles, product builds, or collaborations.",
    showInHeader: true,
    showInMenu: true,
    showInFooter: true,
  },
  {
    id: "resume",
    label: "Resume",
    href: "/resume",
    description: "Structured engineering profile and downloadable curriculum vitae.",
    showInHeader: false,
    showInMenu: true,
    showInFooter: true,
  },
  ...(featureFlags.playgroundEnabled
    ? [
        {
          id: "playground",
          label: "Playground",
          href: "/playground",
          description:
            "Personal creative coding experiments in pointer physics, typography & WebGL.",
          showInHeader: false,
          showInMenu: true,
          showInFooter: false,
        } as const,
      ]
    : []),
] as const;

/** Minimal editorial desktop header: Work, About, Contact (Dennis Snellenberg restraint) */
export const headerNavigationItems = navigationItems.filter((item) => item.showInHeader);

/** Full navigation drawer primary links: Home, Work, About, Experience, Skills, Services, Contact */
export const menuPrimaryNavigationItems = navigationItems.filter(
  (item) => item.showInMenu && item.id !== "resume" && item.id !== "playground"
);

/** Secondary navigation drawer links: Resume & Creative Playground */
export const menuSecondaryNavigationItems = navigationItems.filter(
  (item) => item.id === "resume" || item.id === "playground"
);

/** Complete menu list (preserved for backwards compatibility) */
export const menuNavigationItems = navigationItems.filter((item) => item.showInMenu);

/** Footer links */
export const footerNavigationItems = navigationItems.filter((item) => item.showInFooter);

/**
 * Explicit page-level contextual navigation appearance map.
 * Avoids unreliable automatic background sampling. Update individual entries to
 * "light" or "grey-hero" as final page heroes are crafted in Phase 2–5 prompts.
 */
export const ROUTE_NAVIGATION_APPEARANCE: Record<string, NavigationAppearance> = {
  "/": "grey-hero",
  "/work": "light",
  "/about": "light",
  "/experience": "light",
  "/skills": "light",
  "/services": "light",
  "/contact": "dark",
  "/resume": "light",
  "/playground": "light",
  "/privacy": "light",
  "/design-system": "dark",
};

export const NAVIGATION_CONFIG = {
  controlsId: "global-navigation-dialog",
  scrollLockToken: "navigation-menu",
  /** Hysteresis thresholds prevent rapid floating-button flickering near header boundary */
  floatingShowThresholdPx: 140,
  floatingHideThresholdPx: 95,
  timings: {
    openDurationSec: 0.78,
    closeDurationSec: 0.56,
    backdropFadeSec: 0.42,
    linkStaggerSec: 0.052,
    floatingButtonSec: 0.42,
    reducedMotionFadeSec: 0.16,
  },
  curve: {
    viewBoxWidth: 100,
    viewBoxHeight: 100,
    desktopDepth: 96,
    mobileDepth: 48,
  },
} as const;
