"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { ArrowDown, ArrowUp, Lock, Unlock } from "lucide-react";
import {
  FooterReveal,
  Marquee,
  Parallax,
  Reveal,
  ScrollProgress,
  SectionTransition,
  StaggerReveal,
  StickyEditorialSection,
} from "@/components/animations";
import { Container, EditorialGrid, GridColumn, Inline, Section, Stack } from "@/components/layout";
import { SectionHeading } from "@/components/typography";
import {
  Button,
  CircularButton,
  Eyebrow,
  ICON_STROKE_WIDTH,
  SectionDivider,
} from "@/components/ui";
import {
  useAnimationContext,
  useScrollDirection,
  useScrollLock,
  useScrollSelector,
  useScrollSubscription,
  useSmoothScroll,
} from "@/hooks";
import { getActiveScrollLocks, SCROLL_REVEAL_PRESETS, subscribeScrollLock } from "@/lib/animations";

const EMPTY_LOCKS: readonly string[] = [];

const stickyStoryChapters = [
  {
    index: "01",
    title: "Native CSS Sticky Foundation",
    summary:
      "Desktop columns stay pinned with native CSS position: sticky — zero artificial ScrollTrigger pin spacers, zero layout shifts, and smooth natural unpinning.",
    aspect: "16:9" as const,
  },
  {
    index: "02",
    title: "Editorial Depth & Parallax Separation",
    summary:
      "Background and foreground parallax pairs move gently in opposing directions with bleed-compensated scaling so image borders never expose blank edges.",
    aspect: "4:3" as const,
  },
  {
    index: "03",
    title: "Mobile Native Flow Adaptation",
    summary:
      "Below 1024px, sticky columns collapse cleanly into vertical document flow while native touch scrolling, swipe gestures, and pinch-to-zoom remain untouched.",
    aspect: "3:2" as const,
  },
] as const;

const presetEntries = Object.values(SCROLL_REVEAL_PRESETS);

/**
 * Development-only Advanced Scrolling verification playground (Sections 22–25 on /design-system).
 * Uses the exact production smooth-scroll engine, hooks, and scroll-driven primitives —
 * zero duplicate demonstration engines and blocked with HTTP 404 in production.
 */
export function ScrollPlayground() {
  const { motionProfile, smoothScrollEnabled, isReducedMotion } = useAnimationContext();
  const { scrollToTop, scrollToBottom, scrollToAnchor, scrollToPosition } = useSmoothScroll();

  const direction = useScrollDirection({ threshold: 4, idleDelayMs: 260 });
  const isScrolling = useScrollSelector((s) => s.isScrolling);
  const isSmooth = useScrollSelector((s) => s.isSmooth);
  const lenisCount = useScrollSelector((s) => (s.isSmooth ? 1 : 0));
  const activeLocks = useSyncExternalStore(
    subscribeScrollLock,
    getActiveScrollLocks,
    () => EMPTY_LOCKS
  );

  // Overlapping dual-token scroll lock verification (Prompt 07 Section 11)
  const lockA = useScrollLock("scroll-playground-lock-a");
  const lockB = useScrollLock("scroll-playground-lock-b");

  const [programmaticNote, setProgrammaticNote] = useState(
    "Programmatic scrolls yield immediately if you scroll manually via wheel or touch."
  );

  // Ref-updated DOM nodes — ZERO React re-renders per scroll frame
  const scrollYRef = useRef<HTMLSpanElement | null>(null);
  const targetYRef = useRef<HTMLSpanElement | null>(null);
  const limitRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const velocityRef = useRef<HTMLSpanElement | null>(null);
  const normalizedVelRef = useRef<HTMLSpanElement | null>(null);
  const velocityBarRef = useRef<HTMLDivElement | null>(null);
  const scrollSectionRef = useRef<HTMLDivElement | null>(null);

  useScrollSubscription((snap) => {
    if (scrollYRef.current) scrollYRef.current.textContent = `${Math.round(snap.scrollY)} px`;
    if (targetYRef.current) targetYRef.current.textContent = `${Math.round(snap.targetScroll)} px`;
    if (limitRef.current) limitRef.current.textContent = `${Math.round(snap.limit)} px`;
    if (progressRef.current)
      progressRef.current.textContent = `${(snap.progress * 100).toFixed(1)}%`;
    if (velocityRef.current)
      velocityRef.current.textContent = `${snap.smoothedVelocity.toFixed(2)} px/f`;
    if (normalizedVelRef.current)
      normalizedVelRef.current.textContent = snap.normalizedVelocity.toFixed(2);
    if (velocityBarRef.current) {
      const pct = Math.min(100, Math.abs(snap.normalizedVelocity) * 100);
      velocityBarRef.current.style.transform = `scaleX(${Math.max(0.02, pct / 100)})`;
    }
  });

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  return (
    <div ref={scrollSectionRef}>
      {/* 22 — Advanced Smooth Scroll Engine, State Telemetry, Anchors, Locks & Nested Scroll */}
      <Section
        id="ds-scroll-engine"
        surface="light"
        spacing="lg"
        aria-labelledby="ds-scroll-engine-heading"
      >
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-scroll-engine-heading"
              index="22"
              eyebrow="Prompt 07 — Advanced Smooth Scrolling & Scroll Architecture (Dev Preview)"
              title="Lenis Inertia, Scroll Telemetry & Controls"
              description="Refined single-instance Lenis (lerp: 0.095, syncTouch: false) synced to GSAP's ticker with zero-render external store subscriptions, overlapping token scroll locks, header-aware anchor navigation, and native nested scrolling."
            />

            <ScrollProgress scope="section" targetRef={scrollSectionRef} />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={8} lgSpan={6}>
                <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                  <Eyebrow className="mb-4">Live Zero-Render Scroll State Telemetry</Eyebrow>
                  <dl className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
                    <div className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="type-caption text-[var(--color-text-secondary)]">
                        Engine / Motion Profile
                      </dt>
                      <dd
                        data-testid="scroll-engine-mode"
                        className="type-body-sm font-medium text-[var(--color-text-primary)]"
                      >
                        {isSmooth ? "Lenis Smooth (lerp 0.095)" : "Native Scroll"} · {motionProfile}{" "}
                        ( Lenis: {lenisCount})
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="type-caption text-[var(--color-text-secondary)]">
                        Current / Target / Max
                      </dt>
                      <dd className="type-caption text-[var(--color-text-primary)] tabular-nums">
                        <span ref={scrollYRef}>0 px</span> / <span ref={targetYRef}>0 px</span> /{" "}
                        <span ref={limitRef}>0 px</span>
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="type-caption text-[var(--color-text-secondary)]">
                        Direction / Scrolling / Progress
                      </dt>
                      <dd
                        data-testid="scroll-direction-state"
                        className="type-body-sm text-[var(--color-text-primary)] tabular-nums"
                      >
                        {direction.toUpperCase()} · {isScrolling ? "ACTIVE" : "IDLE"} ·{" "}
                        <span ref={progressRef}>0.0%</span>
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-4 py-2.5">
                      <dt className="type-caption text-[var(--color-text-secondary)]">
                        Smoothed / Normalized Velocity
                      </dt>
                      <dd className="flex items-center gap-3">
                        <span
                          ref={velocityRef}
                          className="type-caption text-[var(--color-text-primary)] tabular-nums"
                        >
                          0.00 px/f
                        </span>
                        <span
                          ref={normalizedVelRef}
                          className="type-caption text-[var(--color-text-secondary)] tabular-nums"
                        >
                          0.00
                        </span>
                      </dd>
                    </div>
                    <div className="py-2.5">
                      <div className="h-1.5 w-full overflow-hidden bg-[var(--color-border)]">
                        <div
                          ref={velocityBarRef}
                          className="h-full w-full origin-left bg-[var(--color-accent)] transition-transform duration-75"
                          style={{ transform: "scaleX(0.02)" }}
                        />
                      </div>
                    </div>
                    <div className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="type-caption text-[var(--color-text-secondary)]">
                        Active Scroll Locks
                      </dt>
                      <dd
                        data-testid="scroll-locks-readout"
                        className="type-caption text-[var(--color-text-primary)] tabular-nums"
                      >
                        {activeLocks.length} (
                        {activeLocks.length > 0 ? activeLocks.join(", ") : "none"})
                      </dd>
                    </div>
                  </dl>
                </div>
              </GridColumn>

              <GridColumn span={4} mdSpan={8} lgSpan={6}>
                <Stack gap="lg">
                  <div>
                    <Eyebrow className="mb-3">Programmatic Scroll &amp; Anchor Navigation</Eyebrow>
                    <Inline gap="sm">
                      <Button
                        variant="charcoal"
                        size="sm"
                        onClick={() => {
                          setProgrammaticNote("Smooth scrolling to top…");
                          scrollToTop({
                            onComplete: () => setProgrammaticNote("Reached top of page."),
                            onInterrupt: () =>
                              setProgrammaticNote("Programmatic scroll yielded to user input."),
                          });
                        }}
                      >
                        <ArrowUp
                          className="h-4 w-4"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        Scroll to top
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setProgrammaticNote("Smooth scrolling to bottom…");
                          scrollToBottom({
                            onComplete: () => setProgrammaticNote("Reached bottom of page."),
                            onInterrupt: () =>
                              setProgrammaticNote("Programmatic scroll yielded to user input."),
                          });
                        }}
                      >
                        <ArrowDown
                          className="h-4 w-4"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        Scroll to bottom
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setProgrammaticNote("Jumping cleanly to sticky editorial section…");
                          scrollToAnchor("#ds-scroll-sticky", {
                            onComplete: () =>
                              setProgrammaticNote(
                                "Arrived at #ds-scroll-sticky with accessible focus."
                              ),
                          });
                        }}
                      >
                        Anchor: #ds-scroll-sticky
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          scrollToPosition(0, { immediate: true });
                          setProgrammaticNote("Immediate jump to y = 0px.");
                        }}
                      >
                        Instant Top
                      </Button>
                    </Inline>

                    <Inline gap="md" className="mt-4">
                      <a
                        href="#ds-scroll-sticky"
                        className="ds-link-underline type-body-sm text-[var(--color-accent-text)]"
                      >
                        Native &lt;a&gt; → #ds-scroll-sticky
                      </a>
                      <a
                        href="#ds-scroll-transition"
                        className="ds-link-underline type-body-sm text-[var(--color-accent-text)]"
                      >
                        Native &lt;a&gt; → #ds-scroll-transition
                      </a>
                      <a
                        href="#ds-scroll-footer"
                        className="ds-link-underline type-body-sm text-[var(--color-accent-text)]"
                      >
                        Native &lt;a&gt; → #ds-scroll-footer
                      </a>
                    </Inline>

                    <p
                      className="type-caption mt-3 text-[var(--color-text-secondary)]"
                      role="status"
                    >
                      {programmaticNote}
                    </p>
                  </div>

                  <div>
                    <Eyebrow className="mb-3">
                      Overlapping Token Scroll Locks (Reference-Counted)
                    </Eyebrow>
                    <Inline gap="sm">
                      <Button
                        variant={lockA.isOwnLockActive ? "blue" : "outline"}
                        size="sm"
                        onClick={lockA.toggle}
                      >
                        {lockA.isOwnLockActive ? (
                          <Lock
                            className="h-4 w-4"
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        ) : (
                          <Unlock
                            className="h-4 w-4"
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        )}
                        {lockA.isOwnLockActive ? "Release Lock A" : "Acquire Lock A"}
                      </Button>
                      <Button
                        variant={lockB.isOwnLockActive ? "blue" : "outline"}
                        size="sm"
                        onClick={lockB.toggle}
                      >
                        {lockB.isOwnLockActive ? (
                          <Lock
                            className="h-4 w-4"
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        ) : (
                          <Unlock
                            className="h-4 w-4"
                            strokeWidth={ICON_STROKE_WIDTH}
                            aria-hidden="true"
                          />
                        )}
                        {lockB.isOwnLockActive ? "Release Lock B" : "Acquire Lock B"}
                      </Button>
                    </Inline>
                    <p className="type-caption mt-2 text-[var(--color-text-secondary)]">
                      Acquire both A &amp; B, then release A — scrolling stays locked until B is
                      also released. Status:{" "}
                      {isReducedMotion
                        ? "Reduced motion (native fallback)"
                        : smoothScrollEnabled
                          ? "Lenis coordinated"
                          : "Native"}
                      .
                    </p>
                  </div>
                </Stack>
              </GridColumn>
            </EditorialGrid>

            <SectionDivider />

            {/* Nested Scrollable Content Coexistence (Prompt 07 Section 20) */}
            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <Stack gap="sm">
                  <Eyebrow>Nested Vertical Scroller (data-lenis-prevent)</Eyebrow>
                  <div
                    data-lenis-prevent=""
                    tabIndex={0}
                    aria-label="Nested vertical scrollable region"
                    className="h-48 overflow-y-auto overscroll-contain border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
                  >
                    <p className="type-body-sm font-medium text-[var(--color-text-primary)]">
                      Independent Nested Scroll Region
                    </p>
                    <p className="type-caption mt-2 text-[var(--color-text-secondary)]">
                      Wheel, trackpad, touch, and keyboard arrow scrolling inside this panel stay
                      isolated without hijacking the global Lenis document scroll.
                    </p>
                    <ul className="mt-4 space-y-3 border-t border-[var(--color-border)] pt-4">
                      {presetEntries.map((preset, idx) => (
                        <li
                          key={preset.id}
                          className="flex items-baseline justify-between gap-4 border-b border-[var(--color-border-subtle)] pb-2"
                        >
                          <span className="type-body-sm text-[var(--color-text-primary)]">
                            {String(idx + 1).padStart(2, "0")}. {preset.label}
                          </span>
                          <span className="type-caption text-[var(--color-text-secondary)] tabular-nums">
                            {preset.start} · {preset.duration}s
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Stack>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <Stack gap="sm">
                  <Eyebrow>Native Textarea &amp; Horizontal Strip Coexistence</Eyebrow>
                  <label htmlFor="ds-nested-textarea" className="sr-only">
                    Nested scrollable textarea test
                  </label>
                  <textarea
                    id="ds-nested-textarea"
                    rows={4}
                    defaultValue={
                      "Line 01 — Lenis never captures wheel events inside native <textarea> elements.\nLine 02 — Useful for long project briefs on /contact.\nLine 03 — Scroll inside this field cleanly with wheel or arrow keys.\nLine 04 — Native selection and focus remain undisturbed.\nLine 05 — Keyboard accessibility stays intact.\nLine 06 — Line six for vertical overflow testing."
                    }
                    className="type-body-sm w-full resize-none border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-text-primary)]"
                  />
                  <div
                    data-lenis-prevent=""
                    tabIndex={0}
                    aria-label="Horizontal scrollable gallery strip"
                    className="flex gap-3 overflow-x-auto border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
                  >
                    {[
                      "StaffSphere",
                      "Relay",
                      "Property25",
                      "AI Voice Agent",
                      "Portmic",
                      "Oops We Did It",
                    ].map((item) => (
                      <div
                        key={item}
                        className="type-caption shrink-0 border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2 text-[var(--color-text-primary)]"
                      >
                        {item}
                      </div>
                    ))}
                  </div>
                </Stack>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 23 — Light-to-Dark Section Transition & Scroll-Responsive Editorial Marquee */}
      <SectionTransition
        id="ds-scroll-transition"
        ariaLabelledBy="ds-scroll-transition-heading"
        fromSurface="light"
        toSurface="dark"
        showDivider
        className="py-[var(--section-padding-lg)]"
      >
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-scroll-transition-heading"
              index="23"
              eyebrow="Scroll-Driven Surface Shift & Velocity Typography"
              title="Light-to-Dark Section Transition"
              description="Scroll across this band to observe the atomic light (#FFFFFF) to charcoal (#1C1D20) surface transition preserving WCAG AA contrast, paired with the smoothly reversing editorial name marquee."
            />

            <Marquee
              speed={82}
              scrollDirectionAware
              velocityFactor={0.08}
              pauseOnHover
              showControl
              className="border-t border-b border-[var(--color-border)] py-8"
            >
              <span className="type-display-md inline-flex items-center whitespace-nowrap text-[var(--color-text-primary)]">
                <span className="px-6 md:px-10">SUMIT THAKUR</span>
                <span aria-hidden="true" className="opacity-40">
                  —
                </span>
                <span className="px-6 md:px-10">SUMIT THAKUR</span>
                <span aria-hidden="true" className="opacity-40">
                  —
                </span>
                <span className="px-6 md:px-10">SUMIT THAKUR</span>
                <span aria-hidden="true" className="opacity-40">
                  —
                </span>
              </span>
            </Marquee>
          </Stack>
        </Container>
      </SectionTransition>

      {/* 24 — Sticky Editorial Layout, Standardized Presets & Opposing Parallax Depth */}
      <Section
        id="ds-scroll-sticky"
        surface="off-white"
        spacing="lg"
        aria-labelledby="ds-scroll-sticky-heading"
      >
        <Container>
          <Stack gap="xl">
            <StickyEditorialSection
              stickySide="left"
              stickySpan={5}
              stickyTopOffset="6rem"
              stickyContent={
                <Stack gap="md">
                  <SectionHeading
                    id="ds-scroll-sticky-heading"
                    index="24"
                    eyebrow="Sticky Storytelling & Parallax Depth"
                    title="Sticky Editorial Composition"
                    description="Left column remains pinned via native CSS position: sticky on desktop (>= 1024px) while paired parallax frames and preset-driven reveals scroll naturally beside it."
                  />
                  <Reveal preset="section-divider">
                    <div className="h-px w-full bg-[var(--color-border)]" />
                  </Reveal>
                  <StaggerReveal preset="metadata" className="grid grid-cols-2 gap-4 pt-2">
                    <div>
                      <p className="type-meta text-[var(--color-text-muted)]">Subtle Parallax</p>
                      <p className="type-body-sm mt-1 text-[var(--color-text-primary)]">
                        6% travel · 1.07× bleed
                      </p>
                    </div>
                    <div>
                      <p className="type-meta text-[var(--color-text-muted)]">Cinematic Parallax</p>
                      <p className="type-body-sm mt-1 text-[var(--color-text-primary)]">
                        15% travel · desktop only
                      </p>
                    </div>
                  </StaggerReveal>
                </Stack>
              }
            >
              <Stack gap="xl">
                {stickyStoryChapters.map((chapter, idx) => {
                  const aspectClass =
                    chapter.aspect === "16:9"
                      ? "aspect-video"
                      : chapter.aspect === "4:3"
                        ? "aspect-[4/3]"
                        : "aspect-[3/2]";
                  const parallaxModeLabel =
                    idx === 0
                      ? "Subtle Vertical (6% · Background)"
                      : idx === 1
                        ? "Standard Horizontal (10% · Background)"
                        : "Cinematic Vertical (15% · Foreground)";

                  return (
                    <Reveal key={chapter.index} preset="alternating-content">
                      <Stack gap="md">
                        <div className="relative border border-[var(--color-border)] bg-[var(--color-surface)]">
                          <Parallax
                            intensity={idx === 0 ? "subtle" : idx === 1 ? "standard" : "cinematic"}
                            direction={idx === 1 ? "horizontal" : "vertical"}
                            layer={idx === 2 ? "foreground" : "background"}
                            bleed
                            className={aspectClass}
                          >
                            <div
                              aria-label={`${chapter.title} parallax visual preview`}
                              className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,rgba(28,29,32,0.03)_0%,rgba(28,29,32,0.09)_100%)] p-12 md:p-16"
                            >
                              <div className="flex h-full w-full flex-col items-center justify-center border border-dashed border-[var(--color-border)] px-6 text-center">
                                <span className="type-meta text-[var(--color-text-muted)]">
                                  CHAPTER {chapter.index} · {chapter.aspect}
                                </span>
                                <span className="type-body-sm mt-2 text-[var(--color-text-primary)]">
                                  {parallaxModeLabel}
                                </span>
                              </div>
                            </div>
                          </Parallax>
                        </div>
                        <div>
                          <Eyebrow index={chapter.index}>{chapter.title}</Eyebrow>
                          <p className="type-body mt-2 text-[var(--color-text-secondary)]">
                            {chapter.summary}
                          </p>
                        </div>
                      </Stack>
                    </Reveal>
                  );
                })}
              </Stack>
            </StickyEditorialSection>
          </Stack>
        </Container>
      </Section>

      {/* 25 — Reusable Cinematic Footer Reveal Pattern (Preview Only — Final Footer in Prompt 39) */}
      <FooterReveal showTopCurve precedingSurfaceColor="var(--color-off-white)">
        <section
          id="ds-scroll-footer"
          aria-labelledby="ds-scroll-footer-heading"
          className="py-[var(--section-padding-lg)]"
        >
          <Container>
            <Stack gap="lg">
              <Eyebrow index="25">
                Reusable FooterReveal Pattern (Final Footer in Prompt 39)
              </Eyebrow>
              <EditorialGrid>
                <GridColumn span={4} mdSpan={5} lgSpan={8}>
                  <h2
                    id="ds-scroll-footer-heading"
                    className="type-section-heading text-[var(--color-white)]"
                  >
                    Natural upward footer emergence without pinning or focus traps.
                  </h2>
                  <p className="type-body mt-4 max-w-2xl text-[var(--color-text-secondary)]">
                    Built in normal document flow so keyboard Tabbing and screen readers always
                    reach every link cleanly, while desktop scroll scrubs a subtle lift and curved
                    top lip.
                  </p>
                </GridColumn>
                <GridColumn
                  span={4}
                  mdSpan={3}
                  lgSpan={4}
                  className="flex items-end lg:justify-end"
                >
                  <CircularButton size="lg" variant="blue" onClick={() => scrollToTop()}>
                    Back to top
                  </CircularButton>
                </GridColumn>
              </EditorialGrid>
            </Stack>
          </Container>
        </section>
      </FooterReveal>
    </div>
  );
}
