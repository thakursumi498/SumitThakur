"use client";

import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, SkipForward, Sparkles, Square } from "lucide-react";
import { Container, EditorialGrid, GridColumn, Inline, Section, Stack } from "@/components/layout";
import { SectionHeading } from "@/components/typography";
import { Button, Eyebrow, ICON_STROKE_WIDTH, SectionDivider } from "@/components/ui";
import { preloaderConfig } from "@/config/preloader";
import { useAnimationContext, usePreloader } from "@/hooks";
import { formatPreloaderModeLabel } from "@/lib/animations";

/**
 * Development-only Cinematic Preloader verification playground (Section 21 on /design-system).
 *
 * Drives the exact production `<Preloader />`, `<CurvedOverlay />`, and `<GreetingSequence />`
 * mounted in `PreloaderProvider` — zero duplicate preloader implementation.
 */
export function PreloaderPlayground() {
  const {
    state,
    mode,
    isActive,
    isComplete,
    hasPlayedInSession,
    sessionStorageAvailable,
    playCount,
    lastDurationMs,
    lastError,
    startPreloader,
    skipPreloader,
    resetSessionPlayback,
    onPreloaderComplete,
  } = usePreloader();

  const { activeScrollLockCount, isReducedMotion, smoothScrollEnabled } = useAnimationContext();

  const [handoffCount, setHandoffCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string>(
    "Controls trigger the live production PreloaderProvider instance."
  );

  const interruptTimerRef = useRef<number | null>(null);

  // Demonstrate live `onPreloaderComplete` handoff subscription whenever a playback finishes
  useEffect(() => {
    const unsubscribe = onPreloaderComplete(() => {
      setHandoffCount((count) => count + 1);
    });
    return unsubscribe;
  }, [playCount, onPreloaderComplete]);

  useEffect(() => {
    return () => {
      if (interruptTimerRef.current !== null) {
        window.clearTimeout(interruptTimerRef.current);
      }
    };
  }, []);

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  const handleReplayFull = () => {
    setStatusMessage("Replaying full cinematic sequence (Stages 01–05)…");
    startPreloader("full");
  };

  const handleReplayGreetings = () => {
    setStatusMessage("Replaying multilingual greeting sequence (10 greetings)…");
    startPreloader("greetings-only");
  };

  const handlePreviewCurvedExit = () => {
    setStatusMessage("Previewing SVG curved curtain exit…");
    startPreloader("curve-exit-only");
  };

  const handleSkipAnimation = () => {
    skipPreloader();
    setStatusMessage("Skipped active preloader and released scroll lock.");
  };

  const handleResetSession = () => {
    resetSessionPlayback();
    setStatusMessage(
      `Cleared sessionStorage key "${preloaderConfig.storageKey}". Reload to observe fresh-session boot.`
    );
  };

  const handlePreviewReducedMotion = () => {
    setStatusMessage("Previewing reduced-motion non-spatial opacity fade…");
    startPreloader("reduced-motion-preview");
  };

  const handleSimulateInterruption = () => {
    if (interruptTimerRef.current !== null) {
      window.clearTimeout(interruptTimerRef.current);
    }
    setStatusMessage("Simulating mid-sequence interruption (auto-skipping after 550ms)…");
    startPreloader("full");
    interruptTimerRef.current = window.setTimeout(() => {
      skipPreloader();
      setStatusMessage("Mid-sequence interruption cleanly dismissed overlay and released locks.");
      interruptTimerRef.current = null;
    }, 550);
  };

  const totalSequenceMs =
    preloaderConfig.timings.initialFadeInMs +
    preloaderConfig.greetings.reduce((sum, g) => sum + g.durationMs, 0) +
    preloaderConfig.timings.exitLeadDelayMs +
    preloaderConfig.timings.curvedExitDurationMs;

  return (
    <Section
      id="ds-preloader"
      surface="off-white"
      spacing="lg"
      aria-labelledby="ds-preloader-heading"
    >
      <Container>
        <Stack gap="xl">
          <SectionHeading
            id="ds-preloader-heading"
            index="21"
            eyebrow="Prompt 06 — Cinematic Multilingual Preloader (Dev Preview)"
            title="Cinematic Preloader & Curved Exit"
            description="Controls below orchestrate the exact production PreloaderProvider, CurvedOverlay SVG curtain, and GreetingSequence mounted in the root layout. Placed on Off-White (#F1F1F1) so the #1C1D20 SVG curved exit is starkly visible during previews. Press Escape or Tab to Skip intro during playback."
          />

          <EditorialGrid>
            <GridColumn span={4} mdSpan={8} lgSpan={7}>
              <Stack gap="lg">
                <div>
                  <Eyebrow className="mb-4">Production Playback Controls</Eyebrow>
                  <Inline gap="sm">
                    <Button variant="blue" size="sm" onClick={handleReplayFull}>
                      <Play
                        className="h-4 w-4"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      Replay preloader
                    </Button>
                    <Button variant="charcoal" size="sm" onClick={handleReplayGreetings}>
                      <Sparkles
                        className="h-4 w-4"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      Replay greeting sequence
                    </Button>
                    <Button variant="outline" size="sm" onClick={handlePreviewCurvedExit}>
                      Preview curved exit
                    </Button>
                    <Button variant="outline" size="sm" onClick={handlePreviewReducedMotion}>
                      Preview reduced-motion behaviour
                    </Button>
                  </Inline>
                </div>

                <div>
                  <Eyebrow className="mb-4">Session &amp; Interruption Controls</Eyebrow>
                  <Inline gap="sm">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSkipAnimation}
                      disabled={!isActive}
                    >
                      <SkipForward
                        className="h-4 w-4"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      Skip animation
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleResetSession}>
                      <RotateCcw
                        className="h-4 w-4"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      Reset session playback state
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleSimulateInterruption}>
                      <Square
                        className="h-4 w-4"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                      Test interruption (550ms)
                    </Button>
                  </Inline>
                </div>

                <p className="type-body-sm text-[var(--color-text-secondary)]" role="status">
                  {statusMessage}
                </p>
              </Stack>
            </GridColumn>

            <GridColumn span={4} mdSpan={8} lgSpan={5}>
              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                <Eyebrow className="mb-4">Live State Machine &amp; Handoff Telemetry</Eyebrow>
                <dl className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="type-caption text-[var(--color-text-secondary)]">State</dt>
                    <dd
                      data-testid="preloader-state"
                      className="type-body-sm font-medium text-[var(--color-text-primary)]"
                    >
                      {state}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="type-caption text-[var(--color-text-secondary)]">Active Mode</dt>
                    <dd className="type-body-sm text-[var(--color-text-primary)]">
                      {formatPreloaderModeLabel(mode)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="type-caption text-[var(--color-text-secondary)]">
                      Handoff Ready
                    </dt>
                    <dd
                      data-testid="preloader-ready"
                      className="type-body-sm text-[var(--color-text-primary)]"
                    >
                      {isComplete ? "Yes" : "Pending"} (callbacks: {handoffCount})
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="type-caption text-[var(--color-text-secondary)]">
                      Session State
                    </dt>
                    <dd
                      data-testid="preloader-session-state"
                      className="type-body-sm text-[var(--color-text-primary)]"
                    >
                      {hasPlayedInSession ? "Played (skip on reload)" : "Reset (plays on reload)"}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="type-caption text-[var(--color-text-secondary)]">
                      Storage / Motion
                    </dt>
                    <dd className="type-caption text-[var(--color-text-secondary)]">
                      {sessionStorageAvailable ? "sessionStorage OK" : "In-memory fallback"} ·{" "}
                      {isReducedMotion
                        ? "Reduced"
                        : smoothScrollEnabled
                          ? "Lenis active"
                          : "Native"}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4 py-2.5">
                    <dt className="type-caption text-[var(--color-text-secondary)]">
                      Scroll Locks / Runs
                    </dt>
                    <dd
                      data-testid="preloader-locks"
                      className="type-caption text-[var(--color-text-secondary)] tabular-nums"
                    >
                      Locks: {activeScrollLockCount} · Runs: {playCount}
                      {lastDurationMs !== null ? ` · Last: ${lastDurationMs}ms` : ""}
                    </dd>
                  </div>
                  {lastError ? (
                    <div className="flex items-baseline justify-between gap-4 py-2.5">
                      <dt className="type-caption text-[var(--color-error)]">Last Error</dt>
                      <dd className="type-caption text-[var(--color-error)]">{lastError}</dd>
                    </div>
                  ) : null}
                </dl>
              </div>
            </GridColumn>
          </EditorialGrid>

          <SectionDivider />

          <Stack gap="md">
            <Inline justify="between" align="baseline">
              <Eyebrow>
                Configured Multilingual Sequence ({preloaderConfig.greetings.length} steps)
              </Eyebrow>
              <span className="type-caption text-[var(--color-text-secondary)] tabular-nums">
                Target desktop duration: ~{(totalSequenceMs / 1000).toFixed(2)}s · Key:{" "}
                {preloaderConfig.storageKey}
              </span>
            </Inline>

            <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
              {preloaderConfig.greetings.map((greeting, index) => (
                <div
                  key={greeting.id}
                  className="border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="type-meta text-[var(--color-text-muted)] tabular-nums">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="type-caption text-[var(--color-text-secondary)] tabular-nums">
                      {greeting.lang} · {greeting.durationMs}ms
                    </span>
                  </div>
                  <p
                    lang={greeting.lang}
                    className="mt-3 flex items-center gap-2 text-lg leading-snug whitespace-nowrap text-[var(--color-text-primary)]"
                    style={
                      greeting.fontFallback
                        ? { fontFamily: `var(--font-sans-stack), ${greeting.fontFallback}` }
                        : undefined
                    }
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-text-primary)]"
                    />
                    <span>{greeting.text}</span>
                  </p>
                </div>
              ))}
            </div>
          </Stack>
        </Stack>
      </Container>
    </Section>
  );
}
