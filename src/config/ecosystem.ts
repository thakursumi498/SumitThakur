import { siteConfig } from "@/config/site";
import type { EcosystemRelationshipType, OrbitRingSpec } from "@/types/ecosystem";

export const RELATIONSHIP_TYPE_LABELS: Readonly<Record<EcosystemRelationshipType, string>> = {
  "used-together": "Used together",
  "framework-of": "Framework built on",
  "runtime-for": "Runtime for",
  "integrates-with": "Integrates with",
  "supports-capability": "Supports capability",
  "used-in-project": "Shared in project",
  "related-technology": "Related technology",
};

export const ORBIT_RING_SPECS: readonly OrbitRingSpec[] = [
  {
    index: 0,
    id: "inner",
    label: "Featured core",
    radiusFactor: 0.22,
    durationSec: 65,
    direction: 1,
  },
  {
    index: 1,
    id: "middle",
    label: "Supporting stack",
    radiusFactor: 0.35,
    durationSec: 90,
    direction: -1,
  },
  {
    index: 2,
    id: "outer",
    label: "Ecosystem & tools",
    radiusFactor: 0.46,
    durationSec: 115,
    direction: 1,
  },
] as const;

/**
 * Centralized Interactive Technology Ecosystem configuration (Prompt 27 Section 87).
 */
export const ecosystemConfig = {
  enabled: true,
  sectionId: "ecosystem",
  defaultDesktopView: "orbit" as const,
  defaultMobileView: "list" as const,
  maximumDesktopNodes: 20,
  maximumTabletNodes: 14,
  maximumMobileNodes: 8,
  maximumVisibleConnections: 32,
  minimumNodesToRender: 2,
  centerNode: {
    label: siteConfig.name,
    shortMonogram:
      `${siteConfig.firstName.charAt(0)}${siteConfig.lastName.charAt(0)}`.toUpperCase(),
    subtitle: "Engineering Ecosystem",
  },
  header: {
    eyebrow: "Connected by Technology",
    headline: "Different tools.\nOne ecosystem.",
    supportingDescription:
      "Technologies become meaningful when they compose into reliable systems. Explore how approved tools, disciplines, and published projects connect.",
  },
  panel: {
    defaultHeading: "Explore the connections.",
    defaultDescription:
      "Select any technology node to inspect verified relationships, shared projects, and supporting engineering disciplines.",
  },
  orbit: {
    enabled: true,
    ringCount: 3,
    innerDuration: 65,
    middleDuration: 90,
    outerDuration: 115,
    alternatingDirections: true,
    pauseOnHover: true,
    pauseOnFocus: true,
    pauseOnSelection: true,
    pauseWhenOffscreen: true,
  },
  connections: {
    enabled: true,
    animatedBeamEnabled: true,
    maximumActiveBeams: 2,
    maxCurvaturePx: 40,
  },
  projectFocus: {
    enabled: true,
  },
  capabilityFocus: {
    enabled: true,
  },
  /** Free node dragging and viewport zoom/pan intentionally disabled (Sections 57–58) */
  drag: {
    enabled: false,
  },
  zoom: {
    enabled: false,
  },
  /** Compact homepage graph preview intentionally disabled to protect homepage rhythm & LCP */
  homepagePreview: {
    enabled: false,
  },
} as const;

/**
 * Centralized Ecosystem motion tokens (Prompt 27 Section 88).
 */
export const ecosystemMotionConfig = {
  sectionHeadlineDuration: 1.05,
  ringRevealDuration: 0.85,
  centerNodeRevealDuration: 0.7,
  technologyNodeRevealDuration: 0.65,
  technologyNodeRevealStagger: 0.055,
  technologyNodeHoverScale: 1.08,
  technologyNodeSelectedScale: 1.1,
  technologyNodeHoverDuration: 0.3,
  connectionRevealDuration: 0.7,
  connectionFadeDuration: 0.3,
  beamDuration: 1.6,
  categoryFocusDuration: 0.55,
  viewTransitionDuration: 0.75,
  projectFocusDuration: 0.65,
  informationPanelDuration: 0.3,
  informationPanelDisplacement: 12,
} as const;
