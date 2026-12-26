import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { MAGNETIC_PRESETS } from "@/config/interactions";
import { projectTransitionConfig } from "@/config/project-navigation";
import { MOTION_TOKENS } from "@/lib/animations/config";
import { CSS_EASINGS, GSAP_EASINGS } from "@/lib/animations/easings";
import {
  computeHorizontalCardOffset,
  computeHorizontalProgress,
  computeHorizontalTravel,
  computeOverscanParallaxScale,
  computePinScrollTargetY,
  PARALLAX_STRENGTH_PERCENT,
  resolveActiveHorizontalCardIndex,
  resolveResponsiveMotionPolicy,
  resolveResponsiveMotionTier,
  scrollChoreographyConfig,
} from "@/lib/motion";

describe("Phase 8.3 — Centralized Scroll Choreography Configuration", () => {
  it("provides conservative motion tokens and clean individual kill switches", () => {
    assert.equal(scrollChoreographyConfig.enabled, true);
    assert.equal(scrollChoreographyConfig.horizontalShowcaseEnabled, true);
    assert.equal(scrollChoreographyConfig.stickySectionsEnabled, true);
    assert.equal(scrollChoreographyConfig.caseStudyProgressEnabled, true);
    assert.equal(scrollChoreographyConfig.servicesScrollHighlightEnabled, true);
    assert.ok(
      scrollChoreographyConfig.revealDuration > 0 && scrollChoreographyConfig.revealDuration <= 1.2
    );
    assert.ok(
      scrollChoreographyConfig.scrubIntensity > 0 && scrollChoreographyConfig.scrubIntensity <= 1.2
    );
    assert.equal(scrollChoreographyConfig.desktopPinBreakpointPx, 1024);
    assert.equal(scrollChoreographyConfig.tabletBreakpointPx, 768);
    assert.equal(PARALLAX_STRENGTH_PERCENT.subtle, 6);
    assert.equal(PARALLAX_STRENGTH_PERCENT.standard, 10);
    assert.equal(PARALLAX_STRENGTH_PERCENT.cinematic, 15);
  });
});

describe("Phase 8.3 — Horizontal Showcase Layout Measurements (Section 07)", () => {
  it("calculates travel strictly from measured overflow and disables pinning when track fits", () => {
    const overflowing = computeHorizontalTravel(4200, 1440);
    assert.equal(overflowing.travelPx, 2760);
    assert.equal(overflowing.overflows, true);
    assert.equal(overflowing.canPin, true);

    const fitting = computeHorizontalTravel(1200, 1440);
    assert.equal(fitting.travelPx, 0);
    assert.equal(fitting.overflows, false);
    assert.equal(fitting.canPin, false);

    // Sub-threshold rounding noise (<= 12px) never triggers useless pinning
    const subThreshold = computeHorizontalTravel(1450, 1440);
    assert.equal(subThreshold.travelPx, 0);
    assert.equal(subThreshold.canPin, false);

    // Safe handling of invalid dimensions
    const invalid = computeHorizontalTravel(Number.NaN, -100);
    assert.equal(invalid.travelPx, 0);
    assert.equal(invalid.canPin, false);
  });

  it("derives progress, active card index, card offset, and pin scroll targets accurately", () => {
    assert.equal(computeHorizontalProgress(0, 2000), 0);
    assert.equal(computeHorizontalProgress(-1000, 2000), 0.5);
    assert.equal(computeHorizontalProgress(2600, 2000), 1);
    assert.equal(computeHorizontalProgress(100, 0), 0);

    assert.equal(resolveActiveHorizontalCardIndex(0, 6), 0);
    assert.equal(resolveActiveHorizontalCardIndex(0.2, 6), 1);
    assert.equal(resolveActiveHorizontalCardIndex(0.5, 6), 3);
    assert.equal(resolveActiveHorizontalCardIndex(1, 6), 5);
    assert.equal(resolveActiveHorizontalCardIndex(0.7, 1), 0);

    const offsetFirst = computeHorizontalCardOffset(64, 620, 1440, 2760, 64);
    assert.equal(offsetFirst, 0);

    const offsetMiddle = computeHorizontalCardOffset(1600, 620, 1440, 2760, 64);
    assert.ok(offsetMiddle > 0 && offsetMiddle < 2760);

    const offsetLast = computeHorizontalCardOffset(3600, 620, 1440, 2760, 64);
    assert.equal(offsetLast, 2760);

    assert.equal(computePinScrollTargetY(1200, 3960, 0), 1200);
    assert.equal(computePinScrollTargetY(1200, 3960, 0.5), 2580);
    assert.equal(computePinScrollTargetY(1200, 3960, 1), 3960);
    assert.equal(computePinScrollTargetY(1200, 3960, 1.5), 3960);
  });

  it("computes safe overscan scale so image parallax never exposes blank gaps", () => {
    assert.equal(computeOverscanParallaxScale(0), 1);
    assert.equal(computeOverscanParallaxScale(-5), 1);
    assert.ok(computeOverscanParallaxScale(6) > 1.06);
    assert.ok(computeOverscanParallaxScale(10) > 1.1);
    // Caps excessive parallax intensity safely
    assert.equal(computeOverscanParallaxScale(50), computeOverscanParallaxScale(20));
  });
});

describe("Phase 8.3 — Responsive Motion Tier & Accessibility Policy (Section 27)", () => {
  it("enables pinned horizontal showcase strictly on fine-pointer desktop >= 1024px", () => {
    const desktop = resolveResponsiveMotionPolicy({
      viewportWidth: 1440,
      isReducedMotion: false,
      isTouchPrimary: false,
    });
    assert.equal(desktop.tier, "large-desktop");
    assert.equal(desktop.enablePinnedHorizontal, true);
    assert.equal(desktop.enableStickyEditorial, true);
    assert.equal(desktop.enableParallax, true);
    assert.equal(desktop.enableTypographySplit, true);

    // Touch desktop / iPad Pro disables desktop pinning to protect touch scrolling
    const touchDesktop = resolveResponsiveMotionPolicy({
      viewportWidth: 1024,
      isReducedMotion: false,
      isTouchPrimary: true,
    });
    assert.equal(touchDesktop.tier, "tablet");
    assert.equal(touchDesktop.enablePinnedHorizontal, false);

    // Tablet disables desktop pinning
    const tablet = resolveResponsiveMotionPolicy({
      viewportWidth: 768,
      isReducedMotion: false,
      isTouchPrimary: false,
    });
    assert.equal(tablet.tier, "tablet");
    assert.equal(tablet.enablePinnedHorizontal, false);
    assert.equal(tablet.enableParallax, true);

    // Mobile disables pinning, sticky, and parallax while preserving native scrolling
    const mobile = resolveResponsiveMotionPolicy({
      viewportWidth: 390,
      isReducedMotion: false,
      isTouchPrimary: true,
    });
    assert.equal(mobile.tier, "mobile");
    assert.equal(mobile.enablePinnedHorizontal, false);
    assert.equal(mobile.enableStickyEditorial, false);
    assert.equal(mobile.enableParallax, false);
  });

  it("disables all scroll choreography under prefers-reduced-motion or master kill switch", () => {
    const reduced = resolveResponsiveMotionPolicy({
      viewportWidth: 1920,
      isReducedMotion: true,
      isTouchPrimary: false,
    });
    assert.equal(reduced.tier, "reduced");
    assert.equal(reduced.enablePinnedHorizontal, false);
    assert.equal(reduced.enableStickyEditorial, false);
    assert.equal(reduced.enableParallax, false);
    assert.equal(reduced.enableTypographySplit, false);
    assert.equal(reduced.enableScrollHighlight, false);

    assert.equal(
      resolveResponsiveMotionTier(
        { viewportWidth: 1920, isReducedMotion: false, isTouchPrimary: false },
        { ...scrollChoreographyConfig, enabled: false }
      ),
      "reduced"
    );

    const disabledHorizontal = resolveResponsiveMotionPolicy(
      { viewportWidth: 1440, isReducedMotion: false, isTouchPrimary: false },
      { ...scrollChoreographyConfig, horizontalShowcaseEnabled: false }
    );
    assert.equal(disabledHorizontal.enablePinnedHorizontal, false);
    assert.equal(disabledHorizontal.enableStickyEditorial, true);
  });
});

describe("Phase 8.5 — Motion System Refinement, Easing Discipline & Compositing Guards", () => {
  it("synchronizes duration tokens and bans elastic/bounce easing on production presets", () => {
    assert.equal(MOTION_TOKENS.durations.pageTransition, 0.95);
    assert.equal(MOTION_TOKENS.durationsMs.pageTransition, 950);
    assert.equal(
      Number(
        (projectTransitionConfig.coverDuration + projectTransitionConfig.uncoverDuration).toFixed(2)
      ),
      MOTION_TOKENS.durations.pageTransition
    );
    assert.ok(projectTransitionConfig.deadlineMs <= 3500);

    for (const ease of Object.values(GSAP_EASINGS)) {
      assert.equal(/elastic|bounce/i.test(ease), false, `Unexpected bouncy GSAP easing: ${ease}`);
    }
    for (const preset of Object.values(MAGNETIC_PRESETS)) {
      assert.equal(
        /elastic|bounce/i.test(preset.returnEase),
        false,
        `Unexpected bouncy magnetic preset: ${preset.returnEase}`
      );
    }
    assert.equal(CSS_EASINGS.magnetic, CSS_EASINGS.standard);
  });

  it("enforces zero will-change: height anti-patterns and unified manual reduced-motion CSS", () => {
    const stylesDir = path.join(process.cwd(), "src/styles");
    const cssFiles = fs.readdirSync(stylesDir).filter((file) => file.endsWith(".css"));
    for (const file of cssFiles) {
      const css = fs.readFileSync(path.join(stylesDir, file), "utf8");
      assert.equal(
        /will-change:\s*height/i.test(css),
        false,
        `Found layout-triggering will-change: height in ${file}`
      );
    }

    const animationsCss = fs.readFileSync(path.join(stylesDir, "animations.css"), "utf8");
    assert.ok(animationsCss.includes(':root[data-motion-preference="reduced"]'));

    const globeCss = fs.readFileSync(path.join(stylesDir, "globe.css"), "utf8");
    assert.ok(globeCss.includes(':root[data-motion-preference="reduced"]'));

    const motionDoc = fs.readFileSync(path.join(process.cwd(), "MOTION-SYSTEM.md"), "utf8");
    assert.ok(motionDoc.includes("Single Animation Ownership"));
  });
});
