"use client";

import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  getActiveLenisCount,
  getActiveScrollLocks,
  getGsapDiagnosticsSnapshot,
  type AnimationDiagnostics,
} from "@/lib/animations";
import {
  FadeIn,
  ImageReveal,
  Marquee,
  Parallax,
  Reveal,
  ScrollProgress,
  SlideReveal,
  SplitTextReveal,
  StaggerReveal,
  TextReveal,
} from "@/components/animations";
import { Container, EditorialGrid, GridColumn, Inline, Section, Stack } from "@/components/layout";
import { MediaFrame } from "@/components/media";
import { SectionHeading } from "@/components/typography";
import { Button, Eyebrow, ICON_STROKE_WIDTH, SectionDivider } from "@/components/ui";
import {
  useAnimationContext,
  useScrollDirection,
  useScrollLock,
  useScrollVelocity,
  useSmoothScroll,
} from "@/hooks";

const staggerSampleItems = [
  { id: "s1", index: "01", title: "Scoped GSAP Context", detail: "Zero global DOM queries" },
  { id: "s2", index: "02", title: "Single RAF Ticker", detail: "Lenis synced to gsap.ticker" },
  { id: "s3", index: "03", title: "Native SplitText Mask", detail: "aria: auto + autoSplit" },
  { id: "s4", index: "04", title: "Reduced-Motion Ready", detail: "Instant visible fallback" },
] as const;

export function AnimationPlayground() {
  const { motionProfile, capabilities, smoothScrollEnabled, isReducedMotion } =
    useAnimationContext();
  const { scrollToTop, scrollToElement, pauseSmoothScroll, resumeSmoothScroll } = useSmoothScroll();
  const scrollDirection = useScrollDirection({ threshold: 3, idleDelayMs: 300 });
  const demoLock = useScrollLock("playground-scroll-lock");

  const [replayCount, setReplayCount] = useState(0);
  const [textReplayCount, setTextReplayCount] = useState(0);
  const [imageReplayCount, setImageReplayCount] = useState(0);
  const [smoothPaused, setSmoothPaused] = useState(false);
  const [diagnostics, setDiagnostics] = useState<AnimationDiagnostics | null>(null);

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const velocityOutputRef = useRef<HTMLSpanElement | null>(null);

  const captureDiagnostics = () => {
    const gsapSnap = getGsapDiagnosticsSnapshot();
    setDiagnostics({
      ...gsapSnap,
      lenisActiveCount: getActiveLenisCount(),
      activeScrollLocks: getActiveScrollLocks(),
    });
  };

  // Ref-based velocity readout — updates DOM text directly without React re-renders per frame
  useScrollVelocity({
    smoothing: 0.25,
    onChange: (smoothed) => {
      if (velocityOutputRef.current) {
        velocityOutputRef.current.textContent = `${smoothed.toFixed(1)} px/f`;
      }
    },
  });

  // Ensure smooth scroll resumes cleanly if toggled in playground and component unmounts
  useEffect(() => {
    return () => {
      resumeSmoothScroll();
    };
  }, [resumeSmoothScroll]);

  const handleToggleSmoothPause = () => {
    if (smoothPaused) {
      resumeSmoothScroll();
      setSmoothPaused(false);
    } else {
      pauseSmoothScroll();
      setSmoothPaused(true);
    }
  };

  return (
    <div ref={sectionRef} id="anim-playground">
      {/* 16 — Global Motion Telemetry, Smooth Scroll, Lock & Programmatic Scroll */}
      <Section surface="dark" spacing="lg" aria-labelledby="anim-overview">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="anim-overview"
              index="16"
              eyebrow="Motion & Animation Playground — Prompt 05"
              title="GSAP + Lenis Global Motion System"
              description="Interactive verification for smooth scrolling, scroll direction/velocity hooks, token-based scroll locking, programmatic navigation, and motion profiles."
            />

            <EditorialGrid density="tight">
              <GridColumn span={4} mdSpan={4} lgSpan={3}>
                <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                  <Eyebrow>Motion Profile</Eyebrow>
                  <p className="type-heading-md mt-3 text-[var(--color-text-primary)] uppercase">
                    {motionProfile}
                  </p>
                  <p className="type-caption mt-2 text-[var(--color-text-secondary)]">
                    {capabilities.isTouchDevice ? "Touch / Coarse Pointer" : "Desktop Fine Pointer"}
                  </p>
                </div>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={3}>
                <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                  <Eyebrow>Smooth Scroll</Eyebrow>
                  <p className="type-heading-md mt-3 text-[var(--color-text-primary)]">
                    {isReducedMotion
                      ? "Native (Reduced)"
                      : smoothPaused
                        ? "Paused"
                        : smoothScrollEnabled
                          ? "Lenis Active"
                          : "Native"}
                  </p>
                  <p className="type-caption mt-2 text-[var(--color-text-secondary)]">
                    {isReducedMotion
                      ? "Native scroll fallback (Lenis off)"
                      : "Single GSAP ticker RAF"}
                  </p>
                </div>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={3}>
                <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                  <Eyebrow>Scroll Direction &amp; Velocity</Eyebrow>
                  <p
                    data-testid="scroll-direction-readout"
                    className="type-heading-md mt-3 text-[var(--color-text-primary)] uppercase"
                  >
                    {scrollDirection}
                  </p>
                  <p className="type-caption mt-2 text-[var(--color-text-secondary)] tabular-nums">
                    Velocity:{" "}
                    <span ref={velocityOutputRef} data-testid="scroll-velocity-readout">
                      0.0 px/f
                    </span>
                  </p>
                </div>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={3}>
                <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                  <Eyebrow>Scroll Locks</Eyebrow>
                  <p
                    data-testid="scroll-lock-readout"
                    className="type-heading-md mt-3 text-[var(--color-text-primary)] tabular-nums"
                  >
                    {demoLock.isLocked ? `Locked (${demoLock.lockCount})` : "Unlocked (0)"}
                  </p>
                  <p className="type-caption mt-2 text-[var(--color-text-secondary)]">
                    Reduced motion: {isReducedMotion ? "Enabled" : "Off"}
                  </p>
                </div>
              </GridColumn>
            </EditorialGrid>

            <Stack gap="sm">
              <Eyebrow>
                Document &amp; Section Scroll Progress (GPU scaleX, zero state churn)
              </Eyebrow>
              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <p className="type-caption mb-2 text-[var(--color-text-secondary)]">
                    Document scroll progress
                  </p>
                  <ScrollProgress scope="document" label="Document scroll progress" />
                </div>
                <div>
                  <p className="type-caption mb-2 text-[var(--color-text-secondary)]">
                    Motion playground section progress
                  </p>
                  <ScrollProgress
                    scope="section"
                    targetRef={sectionRef}
                    label="Animation playground section progress"
                  />
                </div>
              </div>
            </Stack>

            <SectionDivider />

            <Stack gap="md">
              <Eyebrow>Scroll Controls, Reference-Counted Lock &amp; Programmatic Jump</Eyebrow>
              <Inline gap="sm">
                <Button
                  variant={demoLock.isOwnLockActive ? "blue" : "white"}
                  size="sm"
                  onClick={demoLock.toggle}
                  aria-pressed={demoLock.isOwnLockActive}
                >
                  {demoLock.isOwnLockActive ? "Unlock Scroll" : "Lock Scroll (Token)"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleToggleSmoothPause}
                  aria-pressed={smoothPaused}
                >
                  {smoothPaused ? "Resume Smooth Scroll" : "Pause Smooth Scroll"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => scrollToElement("#anim-marquee", { offset: -40 })}
                >
                  Scroll to Marquee
                </Button>
                <Button variant="outline" size="sm" onClick={() => scrollToTop()}>
                  Scroll to Top
                </Button>
                <Button variant="outline" size="sm" onClick={captureDiagnostics}>
                  Inspect Runtime Lifecycle
                </Button>
              </Inline>

              {diagnostics ? (
                <div
                  role="status"
                  aria-live="polite"
                  data-testid="animation-diagnostics-readout"
                  className="type-caption mt-2 border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text-secondary)] tabular-nums"
                >
                  GSAP v{diagnostics.gsapVersion} · Registered:{" "}
                  {String(diagnostics.isGsapRegistered)} · Active Lenis:{" "}
                  {diagnostics.lenisActiveCount} · ScrollTriggers: {diagnostics.scrollTriggerCount}{" "}
                  · Tracked Ticker Callbacks: {diagnostics.tickerListenersCount} · Active Locks:{" "}
                  {diagnostics.activeScrollLocks.length}
                </div>
              ) : null}
            </Stack>
          </Stack>
        </Container>
      </Section>

      {/* 17 — Reveal Primitives & Stagger System */}
      <Section surface="light" spacing="lg" aria-labelledby="anim-reveals">
        <Container>
          <Stack gap="xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <SectionHeading
                id="anim-reveals"
                index="17"
                eyebrow="Entrance & Stagger Primitives"
                title="Fade, Vertical, Horizontal & Stagger Reveals"
                description="GSAP ScrollTrigger entrances with safe SSR visibility and replay controls."
              />
              <Button variant="outline" size="sm" onClick={() => setReplayCount((c) => c + 1)}>
                <RotateCcw
                  className="h-3.5 w-3.5"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Replay Reveals</span>
              </Button>
            </div>

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={3}>
                <FadeIn trigger="mount" replayKey={replayCount} duration={0.8}>
                  <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                    <Eyebrow>FadeIn</Eyebrow>
                    <p className="type-body-sm mt-3 text-[var(--color-text-secondary)]">
                      Pure opacity entrance without spatial displacement.
                    </p>
                  </div>
                </FadeIn>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={3}>
                <SlideReveal direction="up" trigger="mount" replayKey={replayCount}>
                  <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                    <Eyebrow>Vertical Reveal</Eyebrow>
                    <p className="type-body-sm mt-3 text-[var(--color-text-secondary)]">
                      Upward 36px editorial slide with power3.out easing.
                    </p>
                  </div>
                </SlideReveal>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={3}>
                <SlideReveal direction="left" trigger="mount" replayKey={replayCount}>
                  <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                    <Eyebrow>Horizontal Reveal</Eyebrow>
                    <p className="type-body-sm mt-3 text-[var(--color-text-secondary)]">
                      Subtle lateral entrance for split narratives and sidebars.
                    </p>
                  </div>
                </SlideReveal>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={3}>
                <Reveal variant="scale" trigger="mount" replayKey={replayCount}>
                  <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                    <Eyebrow>Scale Reveal</Eyebrow>
                    <p className="type-body-sm mt-3 text-[var(--color-text-secondary)]">
                      Restrained 0.94 to 1.0 settle for architectural visuals.
                    </p>
                  </div>
                </Reveal>
              </GridColumn>
            </EditorialGrid>

            <Stack gap="sm">
              <Eyebrow>StaggerReveal (Scoped Direct Children)</Eyebrow>
              <StaggerReveal
                as="ul"
                direction="up"
                stagger={0.08}
                trigger="mount"
                replayKey={replayCount}
                className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]"
              >
                {staggerSampleItems.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-col justify-between gap-2 py-5 sm:flex-row sm:items-baseline"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="type-meta text-[var(--color-accent-text)] tabular-nums">
                        {item.index}
                      </span>
                      <span className="type-heading-sm text-[var(--color-text-primary)]">
                        {item.title}
                      </span>
                    </div>
                    <span className="type-body-sm text-[var(--color-text-secondary)]">
                      {item.detail}
                    </span>
                  </li>
                ))}
              </StaggerReveal>
            </Stack>
          </Stack>
        </Container>
      </Section>

      {/* 18 — GSAP SplitText Engine (Masked Line & Word Stagger) */}
      <Section surface="off-white" spacing="lg" aria-labelledby="anim-text">
        <Container>
          <Stack gap="xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <SectionHeading
                id="anim-text"
                index="18"
                eyebrow="GSAP 3.15 SplitText Engine"
                title="Masked Line & Word Stagger Reveals"
                description="Native overflow-clip line masking, font-ready gating, responsive autoSplit, and aria: auto screen-reader preservation."
              />
              <Button variant="outline" size="sm" onClick={() => setTextReplayCount((c) => c + 1)}>
                <RotateCcw
                  className="h-3.5 w-3.5"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Replay Text</span>
              </Button>
            </div>

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <Eyebrow className="mb-4">Masked Line-by-Line Reveal (TextReveal)</Eyebrow>
                <TextReveal
                  as="h3"
                  splitBy="lines"
                  masked
                  trigger="mount"
                  replayKey={textReplayCount}
                  className="type-editorial-statement text-[var(--color-text-primary)]"
                >
                  Software engineering with editorial poise and purposeful motion.
                </TextReveal>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <Eyebrow className="mb-4">Word Stagger Reveal (SplitTextReveal)</Eyebrow>
                <SplitTextReveal
                  as="p"
                  splitBy="words"
                  masked
                  stagger={0.045}
                  trigger="mount"
                  replayKey={textReplayCount}
                  className="type-heading-md text-[var(--color-text-secondary)]"
                >
                  Every split span reverts cleanly on unmount and adapts transparently when reduced
                  motion is enabled.
                </SplitTextReveal>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 19 — Masked ImageReveal & Scrubbed Parallax */}
      <Section surface="light" spacing="lg" aria-labelledby="anim-media">
        <Container>
          <Stack gap="xl">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <SectionHeading
                id="anim-media"
                index="19"
                eyebrow="Media Motion Primitives"
                title="ImageReveal & Scrubbed Parallax"
                description="Masked clip-path entrances paired with subtle inner scale and desktop-only scrubbed parallax."
              />
              <Button variant="outline" size="sm" onClick={() => setImageReplayCount((c) => c + 1)}>
                <RotateCcw
                  className="h-3.5 w-3.5"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
                <span>Replay Image Reveal</span>
              </Button>
            </div>

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <ImageReveal
                  direction="up"
                  initialScale={1.08}
                  trigger="mount"
                  replayKey={imageReplayCount}
                >
                  <MediaFrame
                    src={null}
                    alt="Vertical masked ImageReveal specimen"
                    aspectRatio="4:3"
                    placeholderLabel="ImageReveal (Up)"
                    caption="Clip-path inset mask + subtle 1.08 -> 1.0 scale settle."
                  />
                </ImageReveal>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <div>
                  <Parallax intensity="subtle" direction="vertical" bleed>
                    <MediaFrame
                      src={null}
                      alt="Scrubbed vertical Parallax specimen"
                      aspectRatio="4:3"
                      placeholderLabel="Parallax (Subtle 6%)"
                    />
                  </Parallax>
                  <p className="type-caption mt-3 text-[var(--color-text-secondary)]">
                    Scrubbed vertical parallax on desktop (wraps media only so caption stays
                    unclipped); disabled on coarse touch &amp; reduced motion.
                  </p>
                </div>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 20 — GSAP Ticker Horizontal Marquee */}
      <Section id="anim-marquee" surface="dark" spacing="lg" aria-labelledby="anim-marquee-heading">
        <Container>
          <Stack gap="lg">
            <SectionHeading
              id="anim-marquee-heading"
              index="20"
              eyebrow="GSAP Horizontal Marquee Engine"
              title="Scroll-Direction & Velocity-Responsive Marquee"
              description="Runs on GSAP's unified ticker, pauses offscreen via ScrollTrigger, marks clones inert + aria-hidden, and includes a WCAG Pause/Play control."
            />

            <Marquee
              speed={72}
              scrollDirectionAware
              velocityFactor={0.08}
              pauseOnHover
              showControl
              className="border-t border-b border-[var(--color-border)] py-8"
            >
              <span className="type-display-md inline-flex items-center whitespace-nowrap text-[var(--color-text-primary)]">
                <span className="px-6 md:px-8">Sumit Thakur</span>
                <span aria-hidden="true" className="opacity-40">
                  —
                </span>
                <span className="px-6 md:px-8">Software Engineer</span>
                <span aria-hidden="true" className="opacity-40">
                  —
                </span>
                <span className="px-6 md:px-8">Creative Developer</span>
                <span aria-hidden="true" className="opacity-40">
                  —
                </span>
              </span>
            </Marquee>
          </Stack>
        </Container>
      </Section>
    </div>
  );
}
