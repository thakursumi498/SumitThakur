"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  CursorTarget,
  DirectionAwareHover,
  FloatingPreview,
  HoverFill,
  Magnetic,
  MagneticButton,
  PointerParallax,
} from "@/components/interactions";
import { Container, EditorialGrid, GridColumn, Inline, Section, Stack } from "@/components/layout";
import { BrandSignature, NavigationLink } from "@/components/navigation";
import { ProjectCard, ProjectRow } from "@/components/projects";
import { SectionHeading } from "@/components/typography";
import {
  ArrowLink,
  ArrowUpRight,
  Button,
  CircularButton,
  ContactButton,
  Eyebrow,
  ICON_STROKE_WIDTH,
  SectionDivider,
  TextLink,
} from "@/components/ui";
import { projects } from "@/data/projects";
import { useAnimationContext, useCursor, usePointerPosition } from "@/hooks";
import { getPointerSnapshot, subscribeScrollSelector } from "@/lib/animations";
import type { FloatingPreviewItem } from "@/types";

const navDemoLinks = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/experience", label: "Experience" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
] as const;

const PREVIEW_MATTE_COLORS = ["#22242A", "#1C2133", "#26282D", "#1A1E2E", "#28292D", "#1E2025"];

/**
 * Development-only Pointer & Hover Interactions verification playground
 * (Sections 26–28 on /design-system; returns null / HTTP 404 in production).
 *
 * Drives the exact production CursorProvider, CustomCursor, Magnetic, HoverFill,
 * FloatingPreview, PointerParallax, BrandSignature, NavigationLink, ProjectRow,
 * and ProjectCard components — zero duplicate demonstration engines.
 */
export function InteractionPlayground() {
  const { capabilities, motionProfile, isReducedMotion } = useAnimationContext();
  const { mode, label, isEnabled, isSuppressed, tuning, setTuningOverrides, resetTuningOverrides } =
    useCursor();

  const [hoveredProjectSlug, setHoveredProjectSlug] = useState<string | null>(null);
  const [mediaPlaying, setMediaPlaying] = useState(false);

  // Clear stale floating preview if scrolling moves rows out from under a stationary pointer
  useEffect(() => {
    if (!hoveredProjectSlug) return;
    return subscribeScrollSelector(
      (s) => s.isScrolling,
      (scrolling) => {
        if (scrolling) return;
        const snap = getPointerSnapshot();
        const under = document.elementFromPoint(snap.x, snap.y);
        if (!under || !under.closest("[data-project-preview-trigger]")) {
          setHoveredProjectSlug(null);
        }
      }
    );
  }, [hoveredProjectSlug]);

  const pointerCoordsRef = useRef<HTMLSpanElement | null>(null);
  const pointerSpeedRef = useRef<HTMLSpanElement | null>(null);

  // Zero-render imperative pointer telemetry readout
  usePointerPosition({
    onChange: (snap) => {
      if (pointerCoordsRef.current) {
        pointerCoordsRef.current.textContent = `${Math.round(snap.x)}, ${Math.round(snap.y)}`;
      }
      if (pointerSpeedRef.current) {
        pointerSpeedRef.current.textContent = `${snap.speed.toFixed(1)} px/f`;
      }
    },
  });

  const previewItems = useMemo<FloatingPreviewItem[]>(
    () =>
      projects.map((project, idx) => ({
        id: project.slug,
        title: project.name,
        category: project.category,
        imageSrc: project.coverImage?.src ?? null,
        alt: project.coverImage?.alt ?? `${project.name} preview`,
        accentBg: PREVIEW_MATTE_COLORS[idx % PREVIEW_MATTE_COLORS.length],
        placeholderLabel: "SAMPLE PREVIEW",
      })),
    []
  );

  const sampleCardA = projects[0];
  const sampleCardB = projects[1];

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <>
      {/* 26 — Global Pointer System, Contextual Cursor Modes & Live Tuning Controls */}
      <Section
        id="ds-interactions-cursor"
        surface="light"
        spacing="lg"
        aria-labelledby="ds-interactions-cursor-heading"
      >
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-interactions-cursor-heading"
              index="26"
              eyebrow="Prompt 09 — Pointer & Hover Interactions (Dev Preview)"
              title="Custom Cursor Modes & Live Interaction Tuning"
              description="Native cursor stays intact for reading, text selection, and form inputs. Enhanced cursor visuals appear contextually on fine-pointer desktops and disable automatically on touch devices, reduced motion, preloader playback, and page transitions."
            />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={8} lgSpan={7}>
                <Stack gap="md">
                  <Eyebrow>Contextual Cursor Targets (Hover to Preview Modes)</Eyebrow>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <CursorTarget
                      mode="project"
                      label="View"
                      className="flex min-h-28 flex-col justify-between border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                    >
                      <span className="type-meta text-[var(--color-text-muted)]">PROJECT</span>
                      <span className="type-body-sm font-medium text-[var(--color-text-primary)]">
                        84px Electric Blue &ldquo;View&rdquo;
                      </span>
                    </CursorTarget>

                    <CursorTarget
                      mode="drag"
                      label="Drag"
                      className="flex min-h-28 flex-col justify-between border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                    >
                      <span className="type-meta text-[var(--color-text-muted)]">DRAG</span>
                      <span className="type-body-sm font-medium text-[var(--color-text-primary)]">
                        76px Charcoal &ldquo;Drag&rdquo;
                      </span>
                    </CursorTarget>

                    <CursorTarget
                      mode="media"
                      label={mediaPlaying ? "Pause" : "Play"}
                      className="flex min-h-28 flex-col justify-between border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                    >
                      <span className="type-meta text-[var(--color-text-muted)]">MEDIA</span>
                      <button
                        type="button"
                        onClick={() => setMediaPlaying((prev) => !prev)}
                        className="type-body-sm cursor-pointer text-left font-medium text-[var(--color-text-primary)] underline-offset-4 hover:underline"
                      >
                        Click to toggle ({mediaPlaying ? "Pause" : "Play"})
                      </button>
                    </CursorTarget>

                    <CursorTarget
                      mode="link"
                      className="flex min-h-28 flex-col justify-between border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                    >
                      <span className="type-meta text-[var(--color-text-muted)]">LINK</span>
                      <span className="type-body-sm font-medium text-[var(--color-text-primary)]">
                        38px Interactive Ring
                      </span>
                    </CursorTarget>

                    <CursorTarget
                      mode="external"
                      className="flex min-h-28 flex-col justify-between border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                    >
                      <span className="type-meta text-[var(--color-text-muted)]">EXTERNAL</span>
                      <span className="type-body-sm font-medium text-[var(--color-text-primary)]">
                        44px Directional Arrow
                      </span>
                    </CursorTarget>

                    <CursorTarget
                      mode="hidden"
                      className="flex min-h-28 flex-col justify-between border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                    >
                      <span className="type-meta text-[var(--color-text-muted)]">HIDDEN</span>
                      <span className="type-body-sm font-medium text-[var(--color-text-primary)]">
                        Native pointer only
                      </span>
                    </CursorTarget>
                  </div>

                  {/* Nested target stack & native input protection test */}
                  <EditorialGrid density="tight">
                    <GridColumn span={4} mdSpan={4} lgSpan={6}>
                      <CursorTarget
                        mode="project"
                        label="Outer"
                        className="border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                      >
                        <p className="type-caption text-[var(--color-text-secondary)]">
                          Nested Target Stack: Outer (&ldquo;Outer&rdquo;)
                        </p>
                        <CursorTarget
                          mode="drag"
                          label="Inner"
                          className="mt-3 border border-[var(--color-border)] bg-[var(--color-background)] p-3"
                        >
                          <span className="type-body-sm text-[var(--color-text-primary)]">
                            Hover Inner (&ldquo;Inner&rdquo;) → leave restores &ldquo;Outer&rdquo;
                          </span>
                        </CursorTarget>
                      </CursorTarget>
                    </GridColumn>

                    <GridColumn span={4} mdSpan={4} lgSpan={6}>
                      <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                        <label
                          htmlFor="ds-cursor-native-input"
                          className="type-caption block text-[var(--color-text-secondary)]"
                        >
                          Native Input &amp; Text Selection Protection
                        </label>
                        <input
                          id="ds-cursor-native-input"
                          type="text"
                          defaultValue="Selectable text — native I-beam preserved"
                          className="type-body-sm mt-2 min-h-11 w-full border-b border-[var(--color-border)] bg-transparent py-1.5 text-[var(--color-text-primary)]"
                        />
                      </div>
                    </GridColumn>
                  </EditorialGrid>
                </Stack>
              </GridColumn>

              {/* Live Diagnostics & Interactive Tuning Controls */}
              <GridColumn span={4} mdSpan={8} lgSpan={5}>
                <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <Eyebrow>Live Pointer Telemetry &amp; Controls</Eyebrow>
                    <Button variant="outline" size="sm" onClick={resetTuningOverrides}>
                      <RotateCcw
                        className="h-3.5 w-3.5"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      Reset
                    </Button>
                  </div>

                  <dl className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
                    <div className="flex items-baseline justify-between gap-4 py-2">
                      <dt className="type-caption text-[var(--color-text-secondary)]">
                        Cursor Mode / Label
                      </dt>
                      <dd
                        data-testid="cursor-mode-status"
                        className="type-body-sm font-medium text-[var(--color-text-primary)]"
                      >
                        {mode}
                        {label ? ` (“${label}”)` : ""}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-2">
                      <dt className="type-caption text-[var(--color-text-secondary)]">
                        Pointer Capability
                      </dt>
                      <dd
                        data-testid="cursor-capability-status"
                        className="type-caption text-[var(--color-text-primary)]"
                      >
                        {capabilities.hasFinePointer && capabilities.canHover
                          ? "Fine Pointer + Hover"
                          : "Touch / Coarse (Disabled)"}{" "}
                        · {motionProfile}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-2">
                      <dt className="type-caption text-[var(--color-text-secondary)]">
                        Enhanced Cursor Active
                      </dt>
                      <dd className="type-caption text-[var(--color-text-primary)]">
                        {isEnabled ? "Active" : isSuppressed ? "Suppressed" : "Disabled"}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-2">
                      <dt className="type-caption text-[var(--color-text-secondary)]">
                        Pointer X, Y / Speed
                      </dt>
                      <dd className="type-caption text-[var(--color-text-primary)] tabular-nums">
                        <span ref={pointerCoordsRef}>0, 0</span> ·{" "}
                        <span ref={pointerSpeedRef}>0.0 px/f</span>
                      </dd>
                    </div>
                  </dl>

                  <Stack gap="sm" className="mt-5">
                    <label className="block">
                      <span className="flex justify-between text-xs text-[var(--color-text-secondary)]">
                        <span>Magnetic Strength</span>
                        <span className="tabular-nums">
                          {tuning.magneticStrengthMultiplier.toFixed(2)}×
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.4}
                        max={1.8}
                        step={0.1}
                        value={tuning.magneticStrengthMultiplier}
                        onChange={(e) =>
                          setTuningOverrides({
                            magneticStrengthMultiplier: Number(e.target.value),
                          })
                        }
                        className="mt-1.5 w-full accent-[var(--color-electric-blue)]"
                      />
                    </label>

                    <label className="block">
                      <span className="flex justify-between text-xs text-[var(--color-text-secondary)]">
                        <span>Cursor Interpolation</span>
                        <span className="tabular-nums">
                          {tuning.cursorInterpolationSec.toFixed(2)}s
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.08}
                        max={0.3}
                        step={0.02}
                        value={tuning.cursorInterpolationSec}
                        onChange={(e) =>
                          setTuningOverrides({ cursorInterpolationSec: Number(e.target.value) })
                        }
                        className="mt-1.5 w-full accent-[var(--color-electric-blue)]"
                      />
                    </label>

                    <label className="block">
                      <span className="flex justify-between text-xs text-[var(--color-text-secondary)]">
                        <span>Cursor Size</span>
                        <span className="tabular-nums">
                          {tuning.cursorSizeMultiplier.toFixed(2)}×
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.8}
                        max={1.35}
                        step={0.05}
                        value={tuning.cursorSizeMultiplier}
                        onChange={(e) =>
                          setTuningOverrides({ cursorSizeMultiplier: Number(e.target.value) })
                        }
                        className="mt-1.5 w-full accent-[var(--color-electric-blue)]"
                      />
                    </label>

                    <label className="block">
                      <span className="flex justify-between text-xs text-[var(--color-text-secondary)]">
                        <span>Hover Fill Duration</span>
                        <span className="tabular-nums">
                          {tuning.hoverDurationMultiplier.toFixed(2)}×
                        </span>
                      </span>
                      <input
                        type="range"
                        min={0.6}
                        max={1.6}
                        step={0.1}
                        value={tuning.hoverDurationMultiplier}
                        onChange={(e) =>
                          setTuningOverrides({ hoverDurationMultiplier: Number(e.target.value) })
                        }
                        className="mt-1.5 w-full accent-[var(--color-electric-blue)]"
                      />
                    </label>

                    <label className="block">
                      <span className="flex justify-between text-xs text-[var(--color-text-secondary)]">
                        <span>Floating Preview Width</span>
                        <span className="tabular-nums">{tuning.previewWidthPx}px</span>
                      </span>
                      <input
                        type="range"
                        min={300}
                        max={480}
                        step={12}
                        value={tuning.previewWidthPx}
                        onChange={(e) =>
                          setTuningOverrides({ previewWidthPx: Number(e.target.value) })
                        }
                        className="mt-1.5 w-full accent-[var(--color-electric-blue)]"
                      />
                    </label>

                    <label className="mt-1 flex cursor-pointer items-center gap-2.5 text-xs text-[var(--color-text-primary)]">
                      <input
                        type="checkbox"
                        checked={tuning.showSubtleDefaultDot}
                        onChange={(e) =>
                          setTuningOverrides({ showSubtleDefaultDot: e.target.checked })
                        }
                        className="h-4 w-4 accent-[var(--color-electric-blue)]"
                      />
                      <span>Show subtle 10px default cursor dot outside targets</span>
                    </label>
                  </Stack>
                </div>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 27 — Dark Surface: Magnetic Circular CTAs, BrandSignature Swap, Magnetic Nav, Hover Fills & Links */}
      <Section
        id="ds-interactions-magnetic"
        surface="dark"
        spacing="lg"
        aria-labelledby="ds-interactions-magnetic-heading"
      >
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-interactions-magnetic-heading"
              index="27"
              eyebrow="Magnetic Physics, Hover Fills & Editorial Navigation"
              title="Tactile Circular CTAs & Brand Signature"
              description="Outer hit boxes stay stationary while GSAP quickTo attracts inner visual layers and labels independently. Disabled cleanly on touch devices and reduced motion."
            />

            <Stack gap="md">
              <Eyebrow>
                Magnetic Circular Buttons (Dark Surface — Strong &amp; Standard Presets)
              </Eyebrow>
              <Inline gap="lg" align="center">
                <MagneticButton preset="strong">
                  <ContactButton href="/contact">Get in touch</ContactButton>
                </MagneticButton>
                <CircularButton magnetic="strong" size="lg" variant="white" href="/about">
                  About me
                </CircularButton>
                <CircularButton
                  magnetic="standard"
                  size="md"
                  variant="outline"
                  icon={
                    <ArrowUpRight
                      className="h-4 w-4"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  }
                  href="/work"
                >
                  More work
                </CircularButton>
                <CircularButton magnetic="standard" size="sm" variant="blue">
                  CV
                </CircularButton>
              </Inline>
            </Stack>

            <SectionDivider />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <Stack gap="md">
                  <Eyebrow>Brand Signature Swap &amp; Subtle Magnetic Navigation</Eyebrow>
                  <div className="flex flex-wrap items-center justify-between gap-6 border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-5">
                    <Magnetic preset="subtle">
                      <BrandSignature variant="code" />
                    </Magnetic>
                    <nav aria-label="Magnetic navigation demo" className="flex flex-wrap gap-5">
                      {navDemoLinks.map((item) => (
                        <NavigationLink key={item.href} href={item.href} variant="dot">
                          {item.label}
                        </NavigationLink>
                      ))}
                    </nav>
                  </div>
                  <p className="type-caption text-[var(--color-text-secondary)]">
                    Hover &ldquo;&copy; Code by Sumit&rdquo; to see the masked vertical swap to
                    &ldquo;&copy; Sumit Thakur&rdquo; without shifting sibling links.
                  </p>
                </Stack>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <Stack gap="md">
                  <Eyebrow>GSAP Directional Hover Fills &amp; Editorial Link Variants</Eyebrow>
                  <Inline gap="sm">
                    <HoverFill
                      direction="bottom"
                      className="rounded-[var(--radius-full)] border border-[var(--color-border)]"
                    >
                      <button
                        type="button"
                        className="type-button min-h-11 cursor-pointer px-6 py-2.5 text-[var(--color-white)]"
                      >
                        Bottom-to-Top Wave
                      </button>
                    </HoverFill>
                    <HoverFill
                      direction="top"
                      className="rounded-[var(--radius-full)] border border-[var(--color-border)]"
                    >
                      <button
                        type="button"
                        className="type-button min-h-11 cursor-pointer px-6 py-2.5 text-[var(--color-white)]"
                      >
                        Top-to-Bottom Wave
                      </button>
                    </HoverFill>
                    <HoverFill
                      direction="direction-aware"
                      className="rounded-[var(--radius-full)] border border-[var(--color-border)]"
                    >
                      <button
                        type="button"
                        className="type-button min-h-11 cursor-pointer px-6 py-2.5 text-[var(--color-white)]"
                      >
                        Direction-Aware Fill
                      </button>
                    </HoverFill>
                  </Inline>

                  <Inline gap="lg" className="pt-2">
                    <TextLink href="/work" variant="underline">
                      Standard Underline
                    </TextLink>
                    <TextLink href="/about" variant="directional">
                      Center-Out Underline
                    </TextLink>
                    <ArrowLink href="/contact" direction="right">
                      Arrow Right
                    </ArrowLink>
                    <ArrowLink href="https://dennissnellenberg.com" direction="up-right" external>
                      External Reference
                    </ArrowLink>
                  </Inline>
                </Stack>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 28 — Off-White Surface: Project Rows + Floating Preview Reel, Pointer Parallax & Image Hover Presets */}
      <Section
        id="ds-interactions-projects"
        surface="off-white"
        spacing="lg"
        aria-labelledby="ds-interactions-projects-heading"
      >
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-interactions-projects-heading"
              index="28"
              eyebrow="Project Row Hover, Floating Preview Reel & Pointer Parallax"
              title="Interactive Work List & Editorial Depth"
              description="Hover project rows on desktop to activate the contextual 'View' cursor and seamless cursor-following vertical reel preview. Touch and mobile viewports display static editorial imagery directly."
            />

            {/* Interactive Project Rows wired directly to production FloatingPreview */}
            <ul
              onPointerLeave={() => setHoveredProjectSlug(null)}
              aria-label="Interactive project row preview demonstration"
            >
              {projects.map((project, index) => (
                <ProjectRow
                  key={project.id}
                  project={project}
                  index={index}
                  dimmed={hoveredProjectSlug !== null && hoveredProjectSlug !== project.slug}
                  onPreviewEnter={(item) => setHoveredProjectSlug(item.slug)}
                  onPreviewLeave={(item) =>
                    setHoveredProjectSlug((curr) => (curr === item.slug ? null : curr))
                  }
                />
              ))}
            </ul>

            <FloatingPreview items={previewItems} activeId={hoveredProjectSlug} />

            <SectionDivider />

            {/* Pointer-Based Opposing Parallax & Direction-Aware Hover + Image Hover Presets */}
            <Stack gap="md">
              <Eyebrow>
                Pointer Parallax (Opposing Depth Layers) &amp; Direction-Aware Panel
              </Eyebrow>
              <EditorialGrid>
                <GridColumn span={4} mdSpan={4} lgSpan={6}>
                  <div className="relative overflow-hidden border border-[var(--color-border)] bg-[var(--color-white)] p-8 md:p-12">
                    <PointerParallax intensity="standard" layer="background">
                      <div className="border border-dashed border-[var(--color-border)] bg-[var(--color-off-white)] p-10 text-center">
                        <span className="type-meta text-[var(--color-text-muted)]">
                          BACKGROUND LAYER (-10px)
                        </span>
                        <PointerParallax intensity="subtle" layer="foreground" className="mt-4">
                          <div className="mx-auto max-w-xs border border-[var(--color-border)] bg-[var(--color-charcoal)] px-6 py-4 text-[var(--color-white)]">
                            <span className="type-body-sm font-medium">
                              Foreground Layer (+5px)
                            </span>
                          </div>
                        </PointerParallax>
                      </div>
                    </PointerParallax>
                    <p className="type-caption mt-4 text-[var(--color-text-secondary)]">
                      Move pointer across this frame on desktop to observe smooth opposing depth
                      separation.{" "}
                      {isReducedMotion
                        ? "Currently disabled under prefers-reduced-motion."
                        : "Automatically disabled on touch devices."}
                    </p>
                  </div>
                </GridColumn>

                <GridColumn span={4} mdSpan={4} lgSpan={6}>
                  <DirectionAwareHover
                    className="h-full min-h-64 border border-[var(--color-border)] bg-[var(--color-white)]"
                    overlay={
                      <div>
                        <span className="type-meta text-[var(--color-muted-light-text)]">
                          ENTRY QUADRANT DETECTED
                        </span>
                        <p className="type-heading-sm mt-1 text-[var(--color-white)]">
                          Direction-Aware Editorial Reveal
                        </p>
                      </div>
                    }
                  >
                    <div className="flex h-full min-h-64 flex-col justify-between p-8">
                      <span className="type-meta text-[var(--color-text-muted)]">
                        DIRECTION-AWARE HOVER
                      </span>
                      <div>
                        <p className="type-heading-sm text-[var(--color-text-primary)]">
                          Enter from Top, Bottom, Left, or Right
                        </p>
                        <p className="type-caption mt-2 text-[var(--color-text-secondary)]">
                          Pure transform quadrant reveal — never hides essential information on
                          touch or reduced-motion devices.
                        </p>
                      </div>
                    </div>
                  </DirectionAwareHover>
                </GridColumn>
              </EditorialGrid>
            </Stack>

            <SectionDivider />

            {/* Restrained Image Hover Presets on ProjectCard */}
            <Stack gap="md">
              <Inline justify="between" align="baseline">
                <Eyebrow>
                  Editorial Image Hover Presets (Light Surface &amp; Brand Signature)
                </Eyebrow>
                <Magnetic preset="subtle">
                  <BrandSignature variant="code" />
                </Magnetic>
              </Inline>

              <EditorialGrid>
                {sampleCardA ? (
                  <GridColumn span={4} mdSpan={4} lgSpan={6}>
                    <ProjectCard
                      project={sampleCardA}
                      hoverPreset="scale-directional"
                      showDescription
                    />
                  </GridColumn>
                ) : null}
                {sampleCardB ? (
                  <GridColumn span={4} mdSpan={4} lgSpan={6}>
                    <ProjectCard
                      project={sampleCardB}
                      hoverPreset="video-preview"
                      showDescription
                    />
                  </GridColumn>
                ) : null}
              </EditorialGrid>
            </Stack>
          </Stack>
        </Container>
      </Section>
    </>
  );
}
