import { siteConfig } from "@/config/site";
import { MOTION_TOKENS } from "@/lib/animations/config";
import type { NavigationAppearance } from "@/types/navigation";

export type HeroParallaxIntensity = "none" | "subtle" | "standard" | "cinematic";

export type HeroAvailabilityStatus =
  "available" | "selective" | "collaboration" | "unavailable" | "hidden";

export interface HeroPortraitConfig {
  /** Path inside /public (e.g. "/images/portraits/hero-portrait.webp"), or null until supplied */
  src: string | null;
  alt: string;
  width: number;
  height: number;
  desktopObjectPosition: string;
  mobileObjectPosition: string;
  /** Documented photographic spec shown only inside development placeholder */
  requiredSpec: string;
  assetPathHint: string;
}

export interface HeroMarqueeConfig {
  displayText: string;
  separator: string;
  desktopFontSize: string;
  mobileFontSize: string;
  baseSpeedPxPerSec: number;
  mobileSpeedPxPerSec: number;
  maxSpeedMultiplier: number;
  velocitySensitivity: number;
  directionLerpSec: number;
  velocityLerpSec: number;
  scrollDirectionAware: boolean;
  returnToBaseDirection: boolean;
  showPauseControl: boolean;
}

export interface HeroLocationConfig {
  prefix: string;
  /** Concise hero pill text (e.g. "India") */
  shortLabel: string;
  /** Full configured professional location (e.g. "Delhi NCR, India") */
  fullLabel: string;
  country: string;
  /** Backwards-compatible aliases */
  display: string;
  shortDisplay: string;
  showGlobe: boolean;
  showLocation: boolean;
}

export interface HeroGlobeConfig {
  size: number;
  mobileSize: number;
  strokeWidth?: number;
  strokeColor: string;
  sphereBackground: string;
  rotationDuration: number;
  rotationDirection: "clockwise" | "counter-clockwise";
  axialTilt: number;
  animationEnabled: boolean;
}

export interface HeroAvailabilityConfig {
  status: HeroAvailabilityStatus;
  label: string;
  visible: boolean;
  pulseEnabled: boolean;
}

export interface HeroDesignationConfig {
  primaryText: string;
  secondaryText: string;
  showArrow: boolean;
  arrowDirection: "down-right";
}

export interface HomepageIntroductionConfig {
  /** Editable draft primary editorial statement (no forced desktop <br> breaks) */
  statement: string;
  /** Editable draft concise supporting paragraph (35–60 words) */
  description: string;
  /** Optional restrained editorial eyebrow label (omitted by default per Dennis minimalism) */
  sectionLabel: string;
  showSectionLabel: boolean;
  /** Circular magnetic button text & route destination */
  actionLabel: string;
  actionAriaLabel: string;
  actionHref: string;
  /** Explicit editorial content status marker */
  contentStatus: "draft";
}

export interface HomepageIntroductionMotionConfig {
  /** Duration of each masked statement line reveal (seconds) */
  revealDuration: number;
  /** Stagger delay between consecutive statement lines (seconds) */
  lineStagger: number;
  /** ScrollTrigger viewport entry threshold */
  triggerPosition: string;
  /** Coordinated supporting paragraph start delay inside section timeline (seconds) */
  descriptionDelay: number;
  /** Supporting paragraph reveal duration (seconds) */
  descriptionDuration: number;
  /** Supporting paragraph vertical entrance travel (pixels) */
  descriptionDistancePx: number;
  /** Total vertical scroll parallax travel for circular button on desktop (pixels) */
  buttonParallaxPx: number;
  /** Magnetic pull configuration for the About Me circular CTA */
  magnetic: {
    outerStrength: number;
    innerStrength: number;
    maxOffsetPx: number;
    returnDuration: number;
  };
  /** Curved circular Electric Blue hover fill timing */
  curvedFill: {
    enterDuration: number;
    exitDuration: number;
    ease: string;
  };
}

export interface HomepageSelectedWorkConfig {
  sectionLabel: string;
  featuredProjectIds: readonly string[];
  maxFeaturedProjects: number;
  showProjectCategory: boolean;
  /** Strictly omitted unless verified project years exist */
  showProjectYear: boolean;
  moreWorkLabel: string;
  moreWorkHref: string;
  showProjectCount: boolean;
}

export interface HomepageProjectPreviewConfig {
  /** Desktop preview width in pixels (360–460px) */
  width: number;
  aspectRatio: number;
  /** Weighted GSAP quickTo cursor follow duration (seconds) */
  followDuration: number;
  enterDuration: number;
  exitDuration: number;
  /** Vertical image reel transition duration (seconds) */
  imageTransitionDuration: number;
  cursorSize: number;
  viewportPadding: number;
  topSafeOffset: number;
}

export interface HomepageProjectMotionConfig {
  titleHoverOffsetPx: number;
  categoryHoverOffsetPx: number;
  hoverDurationSec: number;
  rowRevealDuration: number;
  rowRevealStagger: number;
  rowRevealDistancePx: number;
  magneticStrength: number;
  magneticInnerStrength: number;
  magneticMaxOffsetPx: number;
}

export interface HomepageHeroConfig {
  displayName: string;
  accessibleHeading: string;
  designationLines: readonly [string, string];
  designation: HeroDesignationConfig;
  location: HeroLocationConfig;
  globe: HeroGlobeConfig;
  availability: HeroAvailabilityConfig;
  portrait: HeroPortraitConfig;
  marquee: HeroMarqueeConfig;
  backgroundColor: string;
  navigationAppearance: NavigationAppearance;
  showAvailability: boolean;
  availabilityText: string | null;
  hero: {
    locationPosition: "left-flush";
    designationPosition: "right-mid";
    mobileLayout: "unobstructed-bottom-bar";
    motionPreferences: "respect-reduced-motion-and-pause";
  };
  animation: {
    enablePointerParallax: boolean;
    enableScrollParallax: boolean;
    portraitParallaxIntensity: HeroParallaxIntensity;
    entranceDurationSec: number;
    mobileMotionProfile: "simplified";
    reducedMotionFallback: "static";
  };
}

function resolveVerifiedAvailability(): HeroAvailabilityConfig {
  const stateField = siteConfig.contact.availabilityState;
  const copyField = siteConfig.contact.availability;

  if (stateField.status !== "verified" || stateField.value === "unconfigured") {
    return {
      status: "hidden",
      label: "",
      visible: false,
      pulseEnabled: false,
    };
  }

  const mappedStatus: HeroAvailabilityStatus =
    stateField.value === "available-work"
      ? "available"
      : stateField.value === "selected-projects"
        ? "selective"
        : stateField.value === "open-collaboration"
          ? "collaboration"
          : "unavailable";

  const fallbackLabels: Record<Exclude<HeroAvailabilityStatus, "hidden">, string> = {
    available: "Available for work",
    selective: "Available for selected projects",
    collaboration: "Open to collaborations",
    unavailable: "Currently unavailable",
  };

  const label =
    copyField.status === "verified" && copyField.value
      ? copyField.value
      : fallbackLabels[mappedStatus];

  return {
    status: mappedStatus,
    label,
    visible: true,
    pulseEnabled: mappedStatus !== "unavailable",
  };
}

const resolvedAvailability = resolveVerifiedAvailability();

/**
 * Centralized, strongly typed Homepage Hero configuration (Prompts 11–13).
 * Sources all personal identity, location, and availability data from `siteConfig`
 * and motion defaults from `MOTION_TOKENS`. Never invents unverified availability claims.
 */
export const homepageHeroConfig: HomepageHeroConfig = {
  displayName: siteConfig.name,
  accessibleHeading: `${siteConfig.name} — ${siteConfig.primaryRole}`,
  designationLines: ["Software Engineer", "& Creative Developer"],
  designation: {
    primaryText: "Software Engineer",
    secondaryText: "& Creative Developer",
    showArrow: true,
    arrowDirection: "down-right",
  },
  location: {
    prefix: "Located in",
    shortLabel: siteConfig.location.shortDisplay,
    fullLabel: siteConfig.location.display,
    country: siteConfig.location.country,
    display: siteConfig.location.display,
    shortDisplay: siteConfig.location.shortDisplay,
    showGlobe: true,
    showLocation: true,
  },
  globe: {
    size: 40,
    mobileSize: 26,
    strokeColor: "#FFFFFF",
    sphereBackground: "#999D9E",
    rotationDuration: 11,
    rotationDirection: "clockwise",
    axialTilt: 14,
    animationEnabled: true,
  },
  availability: resolvedAvailability,
  portrait: {
    src: "/images/real/profile/hero-portrait.webp",
    alt: `Portrait of ${siteConfig.name}, ${siteConfig.primaryRole}`,
    width: 682,
    height: 853,
    desktopObjectPosition: "50% 14%",
    mobileObjectPosition: "50% 12%",
    requiredSpec: "1200 × 1500+ px (4:5) · WebP / AVIF · Neutral studio backdrop",
    assetPathHint: "public/images/real/profile/hero-portrait.webp",
  },
  marquee: {
    displayText: siteConfig.name,
    separator: "—",
    desktopFontSize: "clamp(7.25rem, 17.5vw, 22.5rem)",
    mobileFontSize: "clamp(4.5rem, 20vw, 8.25rem)",
    baseSpeedPxPerSec: MOTION_TOKENS.marquee.heroSpeedPxPerSec,
    mobileSpeedPxPerSec: MOTION_TOKENS.marquee.heroMobileSpeedPxPerSec,
    maxSpeedMultiplier: MOTION_TOKENS.marquee.maxSpeedMultiplier,
    velocitySensitivity: MOTION_TOKENS.marquee.velocitySensitivity,
    directionLerpSec: MOTION_TOKENS.marquee.directionLerpSec,
    velocityLerpSec: MOTION_TOKENS.marquee.velocityLerpSec,
    scrollDirectionAware: true,
    returnToBaseDirection: true,
    showPauseControl: true,
  },
  backgroundColor: "#999D9E",
  navigationAppearance: "grey-hero",
  showAvailability: resolvedAvailability.visible,
  availabilityText: resolvedAvailability.visible ? resolvedAvailability.label : null,
  hero: {
    locationPosition: "left-flush",
    designationPosition: "right-mid",
    mobileLayout: "unobstructed-bottom-bar",
    motionPreferences: "respect-reduced-motion-and-pause",
  },
  animation: {
    enablePointerParallax: true,
    enableScrollParallax: true,
    portraitParallaxIntensity: "standard",
    entranceDurationSec: 1.15,
    mobileMotionProfile: "simplified",
    reducedMotionFallback: "static",
  },
};

/**
 * Centralized, strongly typed Homepage Section 03 (Personal Introduction) configuration (Prompt 14).
 * Copy is marked as editable draft content grounded strictly in Sumit Thakur's verified disciplines
 * (Full-Stack, AI, Intelligent Automation, SaaS, Creative Development) — zero invented metrics.
 */
export const homepageIntroductionConfig: HomepageIntroductionConfig = {
  statement:
    "I build digital experiences where engineering meets creativity. Turning complex ideas into intelligent, meaningful digital products.",
  description:
    "I combine software engineering, AI, automation, and creative development to build digital products that are functional, intuitive, and thoughtfully designed. From web experiences to intelligent systems, my focus is on making technology work beautifully.",
  sectionLabel: "Introduction",
  showSectionLabel: false,
  actionLabel: "About me",
  actionAriaLabel: `About me — ${siteConfig.name}`,
  actionHref: "/about",
  contentStatus: "draft",
};

/**
 * Centralized motion tokens for Section 03 (Personal Introduction) reveals, magnetic pull,
 * curved circular fill, and subtle desktop button scroll parallax (Prompt 14).
 */
export const homepageIntroductionMotionConfig: HomepageIntroductionMotionConfig = {
  revealDuration: 0.85,
  lineStagger: 0.085,
  triggerPosition: "top 80%",
  descriptionDelay: 0.14,
  descriptionDuration: 0.72,
  descriptionDistancePx: 22,
  buttonParallaxPx: 52,
  magnetic: {
    outerStrength: 0.36,
    innerStrength: 0.18,
    maxOffsetPx: 22,
    returnDuration: 0.62,
  },
  curvedFill: {
    enterDuration: 0.5,
    exitDuration: 0.46,
    ease: "power3.inOut",
  },
};

/**
 * Centralized Homepage Section 04 (Selected Work) configuration (Prompt 15).
 * Featured selection is configuration-driven; years stay hidden while unverified.
 */
export const homepageSelectedWorkConfig: HomepageSelectedWorkConfig = {
  sectionLabel: "Recent Work",
  featuredProjectIds: ["staffsphere", "relay", "property25", "ai-voice-calling-agent"],
  maxFeaturedProjects: 4,
  showProjectCategory: true,
  showProjectYear: false,
  moreWorkLabel: "More work",
  moreWorkHref: "/work",
  showProjectCount: true,
};

/**
 * Floating cursor-following project preview timing & viewport geometry (Prompt 15).
 * Weighted `followDuration` (0.45s) contrasts subtly against the View cursor's
 * nimble `0.16s` follow for organic 2-layer depth.
 */
export const homepageProjectPreviewConfig: HomepageProjectPreviewConfig = {
  width: 400,
  aspectRatio: 4 / 3,
  followDuration: 0.45,
  enterDuration: 0.42,
  exitDuration: 0.3,
  imageTransitionDuration: 0.52,
  cursorSize: 84,
  viewportPadding: 24,
  topSafeOffset: 88,
};

/**
 * Editorial project row hover & scroll reveal tokens (Prompt 15).
 */
export const homepageProjectMotionConfig: HomepageProjectMotionConfig = {
  titleHoverOffsetPx: 14,
  categoryHoverOffsetPx: 8,
  hoverDurationSec: 0.4,
  rowRevealDuration: 0.72,
  rowRevealStagger: 0.085,
  rowRevealDistancePx: 22,
  magneticStrength: 0.32,
  magneticInnerStrength: 0.16,
  magneticMaxOffsetPx: 16,
};
