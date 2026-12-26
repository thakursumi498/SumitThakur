"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Marquee, type MarqueeMetrics } from "@/components/animations/Marquee";
import { HeroArrow, HeroBackground, HeroMotionControl, HeroPortrait } from "@/components/home";
import { Container, EditorialGrid, GridColumn, Inline, Section, Stack } from "@/components/layout";
import { Eyebrow, SectionHeading } from "@/components/typography";
import { Button } from "@/components/ui";
import { homepageHeroConfig, type HeroParallaxIntensity } from "@/config/homepage";
import { useHeroVisibility, useScrollDirection } from "@/hooks";
import {
  createHeroEntranceTimeline,
  createHeroScrollParallax,
  HERO_MOTION_CONFIG,
  prepareHeroInitialState,
  settleHeroImmediately,
  type HeroEntranceTargets,
} from "@/lib/animations";
import { cn } from "@/lib/utils";

type TypographyScalePreset = "compact" | "editorial" | "monumental";

const TYPOGRAPHY_SCALE_CLASSES: Record<TypographyScalePreset, string> = {
  compact: "!text-[clamp(2.5rem,7vw,5rem)]",
  editorial: "!text-[clamp(3.5rem,10vw,8.5rem)]",
  monumental: "!text-[clamp(4.5rem,13vw,11.5rem)]",
};

const PARALLAX_PRESETS: readonly HeroParallaxIntensity[] = [
  "none",
  "subtle",
  "standard",
  "cinematic",
];

/**
 * Prompt 12 Development Playground (Section 30 of /design-system).
 * Reuses the actual production `Marquee`, `HeroPortrait`, `HeroMotionControl`,
 * `createHeroEntranceTimeline`, and `createHeroScrollParallax` engines — never a duplicate mock.
 * Strictly development-only (`process.env.NODE_ENV === "production"` returns null).
 */
export function HeroMotionPlayground() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const scrollDirection = useScrollDirection();
  const { isInViewport, isDocumentVisible, isActive } = useHeroVisibility(stageRef, "80px 0px");

  const [baseSpeed, setBaseSpeed] = useState<number>(homepageHeroConfig.marquee.baseSpeedPxPerSec);
  const [maxMultiplier, setMaxMultiplier] = useState<number>(
    homepageHeroConfig.marquee.maxSpeedMultiplier
  );
  const [direction, setDirection] = useState<"left" | "right">("left");
  const [parallaxIntensity, setParallaxIntensity] = useState<HeroParallaxIntensity>(
    homepageHeroConfig.animation.portraitParallaxIntensity
  );
  const [typographyScale, setTypographyScale] = useState<TypographyScalePreset>("editorial");
  const [isPaused, setIsPaused] = useState(false);
  const [simulateBrokenPortrait, setSimulateBrokenPortrait] = useState(false);
  const [replayCount, setReplayCount] = useState(0);
  const [metrics, setMetrics] = useState<MarqueeMetrics>({
    viewportWidth: 0,
    unitWidth: 0,
    cloneCount: 2,
  });

  const handleMetricsChange = useCallback((next: MarqueeMetrics) => {
    setMetrics(next);
  }, []);

  // Re-bind real ScrollTrigger portrait parallax whenever strength preset changes
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const portraitScrollLayer = stage.querySelector<HTMLElement>("[data-hero-portrait-scroll]");
    const typographyScrollLayer = stage.querySelector<HTMLElement>("[data-hero-typography-scroll]");
    const metaLayers = Array.from(stage.querySelectorAll<HTMLElement>("[data-hero-meta-scroll]"));

    const mm = createHeroScrollParallax(
      {
        section: stage,
        portraitScrollLayer,
        typographyScrollLayer,
        metaLayers,
      },
      {
        isReducedMotion,
        isSimplified: motionProfile === "simplified",
        intensity: parallaxIntensity,
      }
    );

    return () => {
      mm?.revert();
    };
  }, [parallaxIntensity, isReducedMotion, motionProfile]);

  const handleReplayEntrance = () => {
    const stage = stageRef.current;
    if (!stage) return;

    const targets: HeroEntranceTargets = {
      root: stage,
      portrait: stage.querySelector<HTMLElement>("[data-hero-portrait-entrance]"),
      locations: Array.from(stage.querySelectorAll<HTMLElement>("[data-hero-location]")),
      arrows: Array.from(stage.querySelectorAll<HTMLElement>("[data-hero-arrow]")),
      designationLines: Array.from(
        stage.querySelectorAll<HTMLElement>("[data-hero-designation-line]")
      ),
      availabilities: [],
      marquee: stage.querySelector<HTMLElement>("[data-hero-marquee-entrance]"),
      controls: Array.from(stage.querySelectorAll<HTMLElement>("[data-hero-marquee-control]")),
    };

    if (isReducedMotion) {
      settleHeroImmediately(targets);
      setReplayCount((c) => c + 1);
      return;
    }

    prepareHeroInitialState(targets, motionProfile === "simplified");
    createHeroEntranceTimeline(targets, {
      isReducedMotion: false,
      isSimplified: motionProfile === "simplified",
      onComplete: () => {
        setReplayCount((c) => c + 1);
      },
    });
  };

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <Section
      surface="off-white"
      spacing="lg"
      id="hero-motion-playground"
      aria-labelledby="ds-hero-motion"
    >
      <Container>
        <Stack gap="xl">
          <SectionHeading
            id="ds-hero-motion"
            index="30"
            eyebrow="Prompt 12 — Cinematic Hero Motion & Seamless Marquee"
            title="Hero Typography, Velocity Marquee & Portrait Parallax"
            description="Interactive studio testbed reusing the production GSAP Marquee engine (dynamic ResizeObserver + font-ready clone calculation, clamped scroll-velocity damping, direction reversal, offscreen & hidden-tab auto-pause), portrait error fallback, and layered ScrollTrigger drift."
          />

          {/* Live Embedded Production Stage */}
          <div
            ref={stageRef}
            data-hero-playground-stage=""
            className="relative flex min-h-[28rem] w-full flex-col justify-end overflow-hidden border border-[var(--color-border)] bg-[#74787b] text-[var(--color-white)] sm:min-h-[34rem]"
          >
            <HeroBackground />
            <HeroPortrait
              key={simulateBrokenPortrait ? "broken-src" : "studio-slot"}
              srcOverride={
                simulateBrokenPortrait ? "/images/portraits/__missing-test__.webp" : null
              }
              className="pointer-events-none"
            />

            {/* Top-right designation sample with entrance/scroll targets */}
            <div
              data-hero-meta-scroll=""
              className="relative z-[var(--z-sticky)] ml-auto px-6 pt-8 text-left sm:px-10 sm:pt-10"
            >
              <HeroArrow size={22} className="mb-3" />
              <p className="text-lg leading-snug text-white sm:text-2xl">
                {homepageHeroConfig.designationLines.map((line) => (
                  <span key={line} className="block overflow-hidden">
                    <span data-hero-designation-line="" className="block whitespace-nowrap">
                      {line}
                    </span>
                  </span>
                ))}
              </p>
            </div>

            {/* Foreground Seamless Marquee Specimen */}
            <div
              data-hero-typography-scroll=""
              className="relative z-[var(--z-preview)] mt-auto pt-12 pb-6 sm:pb-8"
            >
              <div data-hero-marquee-entrance="" aria-hidden="true" className="w-full">
                {isReducedMotion ? (
                  <div className="px-6 text-center">
                    <span
                      className={cn(
                        "hero-marquee-text block",
                        TYPOGRAPHY_SCALE_CLASSES[typographyScale]
                      )}
                    >
                      {homepageHeroConfig.marquee.displayText}
                    </span>
                  </div>
                ) : (
                  <Marquee
                    direction={direction}
                    speed={baseSpeed}
                    scrollDirectionAware
                    returnToBaseDirection
                    maxSpeedMultiplier={maxMultiplier}
                    velocitySensitivity={
                      motionProfile === "simplified"
                        ? 0
                        : homepageHeroConfig.marquee.velocitySensitivity
                    }
                    pauseOnHover={false}
                    paused={isPaused}
                    onMetricsChange={handleMetricsChange}
                  >
                    <div className="flex items-baseline">
                      <span
                        className={cn(
                          "hero-marquee-text pr-8 sm:pr-12",
                          TYPOGRAPHY_SCALE_CLASSES[typographyScale]
                        )}
                      >
                        {homepageHeroConfig.marquee.displayText}
                      </span>
                      <span
                        className={cn(
                          "hero-marquee-text pr-8 opacity-90 sm:pr-12",
                          TYPOGRAPHY_SCALE_CLASSES[typographyScale]
                        )}
                      >
                        {homepageHeroConfig.marquee.separator}
                      </span>
                    </div>
                  </Marquee>
                )}
              </div>

              {!isReducedMotion ? (
                <div data-hero-marquee-control="" className="absolute top-2 right-6 sm:right-10">
                  <HeroMotionControl
                    paused={isPaused}
                    onToggle={() => setIsPaused((prev) => !prev)}
                  />
                </div>
              ) : null}
            </div>
          </div>

          {/* Interactive Controls + Real-Time Measurement Telemetry */}
          <EditorialGrid>
            <GridColumn span={4} mdSpan={8} lgSpan={7}>
              <div className="border border-[var(--color-border)] bg-[var(--color-white)] p-6 sm:p-8">
                <Eyebrow>Live Production Motion Controls</Eyebrow>

                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="hero-base-speed"
                      className="type-body-sm flex items-center justify-between font-medium text-[var(--color-text-primary)]"
                    >
                      <span>Base Speed</span>
                      <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                        {baseSpeed} px/s
                      </span>
                    </label>
                    <input
                      id="hero-base-speed"
                      type="range"
                      min={20}
                      max={120}
                      step={4}
                      value={baseSpeed}
                      onChange={(e) => setBaseSpeed(Number(e.target.value))}
                      className="mt-2.5 w-full accent-[var(--color-electric-blue)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="hero-max-mult"
                      className="type-body-sm flex items-center justify-between font-medium text-[var(--color-text-primary)]"
                    >
                      <span>Max Velocity Multiplier</span>
                      <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                        {maxMultiplier.toFixed(1)}×
                      </span>
                    </label>
                    <input
                      id="hero-max-mult"
                      type="range"
                      min={1}
                      max={3}
                      step={0.1}
                      value={maxMultiplier}
                      onChange={(e) => setMaxMultiplier(Number(e.target.value))}
                      className="mt-2.5 w-full accent-[var(--color-electric-blue)]"
                    />
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <div>
                    <p className="type-meta text-[var(--color-text-secondary)] uppercase">
                      Base Direction &amp; Motion Actions
                    </p>
                    <Inline gap="sm" className="mt-2.5 flex-wrap">
                      <Button
                        variant={direction === "left" ? "charcoal" : "outline"}
                        size="sm"
                        onClick={() => setDirection("left")}
                      >
                        Left (Default)
                      </Button>
                      <Button
                        variant={direction === "right" ? "charcoal" : "outline"}
                        size="sm"
                        onClick={() => setDirection("right")}
                      >
                        Right (Reversed)
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsPaused((prev) => !prev)}
                      >
                        {isPaused ? "Resume Marquee" : "Pause Marquee"}
                      </Button>
                      <Button variant="blue" size="sm" onClick={handleReplayEntrance}>
                        Replay Entrance ({replayCount})
                      </Button>
                    </Inline>
                  </div>

                  <div>
                    <p className="type-meta text-[var(--color-text-secondary)] uppercase">
                      Portrait Parallax Strength
                    </p>
                    <Inline gap="sm" className="mt-2.5 flex-wrap">
                      {PARALLAX_PRESETS.map((preset) => (
                        <Button
                          key={preset}
                          variant={parallaxIntensity === preset ? "charcoal" : "outline"}
                          size="sm"
                          onClick={() => setParallaxIntensity(preset)}
                        >
                          {preset} (
                          {
                            HERO_MOTION_CONFIG.scrollParallax.desktopPortraitYPercentByIntensity[
                              preset
                            ]
                          }
                          %)
                        </Button>
                      ))}
                    </Inline>
                  </div>

                  <div>
                    <p className="type-meta text-[var(--color-text-secondary)] uppercase">
                      Typography Scale &amp; Portrait Error Resilience
                    </p>
                    <Inline gap="sm" className="mt-2.5 flex-wrap">
                      {(["compact", "editorial", "monumental"] as const).map((scale) => (
                        <Button
                          key={scale}
                          variant={typographyScale === scale ? "charcoal" : "outline"}
                          size="sm"
                          onClick={() => setTypographyScale(scale)}
                        >
                          {scale}
                        </Button>
                      ))}
                      <Button
                        variant={simulateBrokenPortrait ? "charcoal" : "outline"}
                        size="sm"
                        onClick={() => setSimulateBrokenPortrait((prev) => !prev)}
                      >
                        {simulateBrokenPortrait ? "Restore Studio Slot" : "Test Portrait Error"}
                      </Button>
                    </Inline>
                  </div>
                </div>
              </div>
            </GridColumn>

            <GridColumn span={4} mdSpan={8} lgSpan={5}>
              <div className="h-full border border-[var(--color-border)] bg-[var(--color-white)] p-6 sm:p-8">
                <Eyebrow>Live Marquee &amp; Visibility Telemetry</Eyebrow>
                <dl className="mt-4 divide-y divide-[var(--color-border)] text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Measured Unit Width</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      {metrics.unitWidth}px (viewport: {metrics.viewportWidth}px)
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Dynamic Clone Units</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      1 primary + {metrics.cloneCount} inert clones
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Scroll Direction</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      {scrollDirection} (return to {direction})
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Visibility Guard</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      {isActive ? "active" : "paused"} (inView: {isInViewport ? "yes" : "no"}, tab:{" "}
                      {isDocumentVisible ? "visible" : "hidden"})
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Motion Profile</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      {isReducedMotion ? "reduced (static)" : motionProfile} ·{" "}
                      {isPaused ? "paused" : "running"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Velocity Clamp</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      1.0× idle → {maxMultiplier.toFixed(1)}× max
                    </dd>
                  </div>
                </dl>
              </div>
            </GridColumn>
          </EditorialGrid>
        </Stack>
      </Container>
    </Section>
  );
}
