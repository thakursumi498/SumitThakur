"use client";

import { useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { HeroArrow, HeroAvailability, HeroDesignation } from "@/components/home";
import { Container, EditorialGrid, GridColumn, Inline, Section, Stack } from "@/components/layout";
import { AnimatedGlobe, LocationBadge, StatusIndicator } from "@/components/shared";
import { Eyebrow, SectionHeading } from "@/components/typography";
import { Button } from "@/components/ui";
import { homepageHeroConfig } from "@/config/homepage";
import type { AvailabilityStatus } from "@/components/shared";

const AVAILABILITY_DEMO_STATES: readonly {
  status: AvailabilityStatus;
  title: string;
  pulse: boolean;
}[] = [
  { status: "available", title: "Available (#36B37E + subtle pulse)", pulse: true },
  { status: "selective", title: "Selective (Electric Blue + subtle pulse)", pulse: true },
  { status: "collaboration", title: "Collaboration (Electric Blue + pulse)", pulse: true },
  { status: "unavailable", title: "Unavailable (Muted neutral, zero pulse)", pulse: true },
  { status: "hidden", title: "Hidden (Renders null — default while unverified)", pulse: false },
];

/**
 * Prompt 13 Development Playground (Section 31 of /design-system).
 * Reuses the actual production `AnimatedGlobe`, `LocationBadge`, `StatusIndicator`,
 * `HeroAvailability`, `HeroDesignation`, and `HeroArrow` components.
 * Strictly development-only (`process.env.NODE_ENV === "production"` returns null).
 */
export function HeroDetailsPlayground() {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const [rotationDuration, setRotationDuration] = useState<number>(
    homepageHeroConfig.globe.rotationDuration
  );
  const [axialTilt, setAxialTilt] = useState<number>(homepageHeroConfig.globe.axialTilt);
  const [rotationDirection, setRotationDirection] = useState<"clockwise" | "counter-clockwise">(
    homepageHeroConfig.globe.rotationDirection
  );
  const [isGlobePaused, setIsGlobePaused] = useState(false);

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <Section
      surface="light"
      spacing="lg"
      id="hero-details-playground"
      aria-labelledby="ds-hero-details"
    >
      <Container>
        <Stack gap="xl">
          <SectionHeading
            id="ds-hero-details"
            index="31"
            eyebrow="Prompt 13 — Animated 3D Globe, Location Badge & Availability"
            title="Hero Details, Wireframe Sphere & Editorial Status"
            description="Production orthographic 3D SVG wireframe globe (zero Three.js/WebGL), flush Dennis-inspired LocationBadge, configurable availability states defaulting cleanly to hidden until verified, and refined HeroDesignation + HeroArrow micro-interactions."
          />

          {/* 1. Interactive 3D Globe Lab (Animated, Static, Sizes, Speed, Tilt, Direction) */}
          <EditorialGrid>
            <GridColumn span={4} mdSpan={8} lgSpan={7}>
              <div className="border border-[var(--color-border)] bg-[#74787b] p-6 text-white sm:p-8">
                <Eyebrow className="text-white/80">
                  Orthographic 3D Wireframe Globe — Live &amp; Static Sizes
                </Eyebrow>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-6">
                  <div className="flex flex-col items-center gap-2">
                    <span className="inline-flex h-24 w-24 items-center justify-center rounded-full bg-[#999D9E]">
                      <AnimatedGlobe
                        size={68}
                        strokeColor="#FFFFFF"
                        rotationDuration={rotationDuration}
                        rotationDirection={rotationDirection}
                        axialTilt={axialTilt}
                        paused={isGlobePaused}
                      />
                    </span>
                    <span className="type-caption text-white/85">Live 68px</span>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#999D9E]">
                      <AnimatedGlobe
                        size={42}
                        strokeColor="#FFFFFF"
                        rotationDuration={rotationDuration}
                        rotationDirection={rotationDirection}
                        axialTilt={axialTilt}
                        paused={isGlobePaused}
                      />
                    </span>
                    <span className="type-caption text-white/85">Hero 42px</span>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-charcoal)]">
                      <AnimatedGlobe
                        size={26}
                        strokeColor="#FFFFFF"
                        rotationDuration={rotationDuration}
                        rotationDirection={rotationDirection}
                        axialTilt={axialTilt}
                        paused={isGlobePaused}
                      />
                    </span>
                    <span className="type-caption text-white/85">Mobile 26px</span>
                  </div>

                  <div className="flex flex-col items-center gap-2">
                    <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-charcoal)]">
                      <AnimatedGlobe
                        size={42}
                        strokeColor="#FFFFFF"
                        axialTilt={axialTilt}
                        animated={false}
                      />
                    </span>
                    <span className="type-caption text-white/85">Static / Reduced</span>
                  </div>
                </div>
              </div>
            </GridColumn>

            <GridColumn span={4} mdSpan={8} lgSpan={5}>
              <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
                <Eyebrow>Globe Geometry &amp; Speed Controls</Eyebrow>
                <div className="mt-5 space-y-5">
                  <div>
                    <label
                      htmlFor="globe-duration-slider"
                      className="type-body-sm flex items-center justify-between font-medium text-[var(--color-text-primary)]"
                    >
                      <span>Rotation Cycle Duration</span>
                      <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                        {rotationDuration}s / rev
                      </span>
                    </label>
                    <input
                      id="globe-duration-slider"
                      type="range"
                      min={4}
                      max={20}
                      step={1}
                      value={rotationDuration}
                      onChange={(e) => setRotationDuration(Number(e.target.value))}
                      className="mt-2 w-full accent-[var(--color-electric-blue)]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="globe-tilt-slider"
                      className="type-body-sm flex items-center justify-between font-medium text-[var(--color-text-primary)]"
                    >
                      <span>Axial Tilt Obliquity</span>
                      <span className="font-mono text-xs text-[var(--color-text-secondary)]">
                        {axialTilt}°
                      </span>
                    </label>
                    <input
                      id="globe-tilt-slider"
                      type="range"
                      min={0}
                      max={30}
                      step={1}
                      value={axialTilt}
                      onChange={(e) => setAxialTilt(Number(e.target.value))}
                      className="mt-2 w-full accent-[var(--color-electric-blue)]"
                    />
                  </div>

                  <Inline gap="sm" className="flex-wrap">
                    <Button
                      variant={rotationDirection === "clockwise" ? "charcoal" : "outline"}
                      size="sm"
                      onClick={() => setRotationDirection("clockwise")}
                    >
                      Clockwise
                    </Button>
                    <Button
                      variant={rotationDirection === "counter-clockwise" ? "charcoal" : "outline"}
                      size="sm"
                      onClick={() => setRotationDirection("counter-clockwise")}
                    >
                      Counter-CW
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setIsGlobePaused((prev) => !prev)}
                    >
                      {isGlobePaused ? "Resume Globe" : "Pause Globe"}
                    </Button>
                  </Inline>

                  <p className="type-caption font-mono text-[var(--color-text-muted)]">
                    Motion profile: {isReducedMotion ? "reduced (static)" : motionProfile} · Globe:{" "}
                    {isGlobePaused || isReducedMotion ? "paused" : "rotating"}
                  </p>
                </div>
              </div>
            </GridColumn>
          </EditorialGrid>

          {/* 2. Desktop & Mobile Location Badges + Designation & Arrow */}
          <EditorialGrid>
            <GridColumn span={4} mdSpan={8} lgSpan={6}>
              <div className="h-full border border-[var(--color-border)] bg-[#74787b] py-8 pr-6 text-white">
                <div className="px-6 sm:px-8">
                  <Eyebrow className="text-white/80">
                    Desktop Flush Hanger &amp; Compact Mobile Location Badge
                  </Eyebrow>
                  <p className="type-caption mt-2 text-white/75">
                    Hover the desktop pill to inspect the subtle 1.85× globe speed-up and 1.045×
                    sphere scale (disabled on touch devices). Full location configured:{" "}
                    <strong>{homepageHeroConfig.location.fullLabel}</strong>.
                  </p>
                </div>

                <div className="mt-6 space-y-6">
                  <LocationBadge
                    variant="hanger"
                    rotationDuration={rotationDuration}
                    axialTilt={axialTilt}
                    paused={isGlobePaused}
                  />
                  <div className="px-6 sm:px-8">
                    <LocationBadge
                      variant="compact"
                      rotationDuration={rotationDuration}
                      axialTilt={axialTilt}
                      paused={isGlobePaused}
                    />
                  </div>
                </div>
              </div>
            </GridColumn>

            <GridColumn span={4} mdSpan={8} lgSpan={6}>
              <div className="h-full border border-[var(--color-border)] bg-[#74787b] p-6 text-white sm:p-8">
                <Eyebrow className="text-white/80">
                  Professional Designation, Arrow Cue &amp; Hero Availability
                </Eyebrow>
                <p className="type-caption mt-2 text-white/75">
                  Hover the designation block on desktop to preview the restrained 4px diagonal
                  arrow nudge. Live availability status in config:{" "}
                  <code>{homepageHeroConfig.availability.status}</code>.
                </p>

                <div className="mt-8 flex flex-wrap items-start justify-between gap-8">
                  <div>
                    <HeroDesignation />
                    <HeroAvailability statusOverride="available" pulseOverride={!isGlobePaused} />
                  </div>
                  <div className="flex items-center gap-4 rounded-[var(--radius-sm)] border border-white/15 bg-black/15 px-4 py-3">
                    <HeroArrow size={34} />
                    <HeroArrow size={24} />
                    <span className="type-caption text-white/80">34px / 24px SVG</span>
                  </div>
                </div>
              </div>
            </GridColumn>
          </EditorialGrid>

          {/* 3. Availability State Matrix (All 5 States) */}
          <div className="border border-[var(--color-border)] bg-[var(--color-white)] p-6 sm:p-8">
            <Eyebrow>Availability Status System — All 5 Configurable States</Eyebrow>
            <p className="type-body-sm mt-2 text-[var(--color-text-secondary)]">
              Unverified availability defaults strictly to <code>hidden</code> on live pages (zero
              fabricated claims). Below previews all supported configuration states:
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {AVAILABILITY_DEMO_STATES.map((item) => (
                <div
                  key={item.status}
                  className="flex flex-col justify-between border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
                >
                  <span className="type-meta text-[var(--color-text-muted)] uppercase">
                    {item.title}
                  </span>
                  <div className="mt-3 min-h-7">
                    {item.status === "hidden" ? (
                      <>
                        <StatusIndicator status="hidden" />
                        <span className="type-caption font-mono text-[var(--color-text-muted)]">
                          (renders null — clean omission)
                        </span>
                      </>
                    ) : (
                      <StatusIndicator
                        status={item.status}
                        pulse={item.pulse}
                        paused={isGlobePaused}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Stack>
      </Container>
    </Section>
  );
}
