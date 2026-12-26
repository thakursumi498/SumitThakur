"use client";

import { useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Container, EditorialGrid, GridColumn, Inline, Section, Stack } from "@/components/layout";
import {
  ActiveRouteIndicator,
  BrandSignature,
  DesktopHeader,
  FloatingMenuButton,
  HamburgerIcon,
  NavigationLink,
  NavigationSocials,
} from "@/components/navigation";
import { Eyebrow, SectionHeading } from "@/components/typography";
import { Button } from "@/components/ui";
import { NAVIGATION_CONFIG, headerNavigationItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { useActiveRoute, useNavigation, useScrollLock } from "@/hooks";

/**
 * Prompt 10 Development Playground (Section 29 of /design-system).
 * Reuses the actual production navigation components to inspect contextual contrast,
 * floating circular menu behavior, curved drawer interruption recovery, and telemetry.
 * Strictly development-only (`process.env.NODE_ENV === "production"` returns null).
 */
export function NavigationPlayground() {
  const {
    state,
    isOpen,
    isBusy,
    appearance,
    isFloatingVisible,
    forceFloatingVisible,
    setForceFloatingVisible,
    openMenu,
    closeMenu,
    toggleMenu,
  } = useNavigation();
  const { pathname, activeRouteId } = useActiveRoute();
  const { isLocked: isPageScrollLocked } = useScrollLock("navigation-playground-observer");
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const [iconDemoOpen, setIconDemoOpen] = useState(false);

  if (process.env.NODE_ENV === "production") {
    return null;
  }

  const handleRapidToggleTest = () => {
    openMenu();
    window.setTimeout(() => {
      closeMenu({ restoreFocus: false });
    }, 220);
    window.setTimeout(() => {
      openMenu();
    }, 420);
  };

  const verifiedSocialCount = siteConfig.socials.filter(
    (s) => s.status === "verified" && Boolean(s.href)
  ).length;

  return (
    <Section
      surface="light"
      spacing="lg"
      id="navigation-playground"
      aria-labelledby="ds-global-navigation"
    >
      <Container>
        <Stack gap="xl">
          <SectionHeading
            id="ds-global-navigation"
            index="29"
            eyebrow="Prompt 10 — Global Navigation System"
            title="Editorial Header, Floating Menu & Curved Drawer"
            description="Production components sharing one NavigationProvider state machine, hysteresis-stabilized scroll threshold (140px show / 95px hide), GSAP curved SVG overlay, and full modal focus containment."
          />

          {/* 1. Live State Machine Telemetry + Interactive Controls */}
          <EditorialGrid>
            <GridColumn span={4} mdSpan={8} lgSpan={7}>
              <div className="border border-[var(--color-border)] bg-[var(--color-white)] p-6 sm:p-8">
                <Eyebrow>Live Navigation Controls &amp; Interruption Tests</Eyebrow>
                <p className="type-body-sm mt-3 text-[var(--color-text-secondary)]">
                  Exercise the live global navigation drawer, force-reveal the floating circular
                  button at scroll top, or trigger a mid-animation open → close → open interruption
                  cycle.
                </p>

                <Inline gap="sm" className="mt-6 flex-wrap">
                  <Button variant="charcoal" size="sm" onClick={(e) => toggleMenu(e.currentTarget)}>
                    {isOpen ? "Close Curved Drawer" : "Open Curved Drawer"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setForceFloatingVisible(!forceFloatingVisible)}
                  >
                    {forceFloatingVisible ? "Release Floating Lock" : "Force-Show Floating Menu"}
                  </Button>
                  <Button variant="outline" size="sm" onClick={handleRapidToggleTest}>
                    Rapid Toggle Stress Test
                  </Button>
                </Inline>

                <p className="type-caption mt-4 text-[var(--color-text-muted)]">
                  Keyboard verification: press <kbd className="font-mono">Escape</kbd> to dismiss,{" "}
                  <kbd className="font-mono">Tab</kbd> / <kbd className="font-mono">Shift+Tab</kbd>{" "}
                  to verify modal focus trap across the floating close button and drawer links.
                </p>
              </div>
            </GridColumn>

            <GridColumn span={4} mdSpan={8} lgSpan={5}>
              <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8">
                <Eyebrow>Live Navigation Telemetry</Eyebrow>
                <dl className="mt-4 divide-y divide-[var(--color-border)] text-sm">
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">State Machine</dt>
                    <dd
                      data-nav-telemetry-state=""
                      className="font-mono font-medium text-[var(--color-text-primary)]"
                    >
                      {state}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Active Route</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      {activeRouteId ?? "none"} ({pathname})
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Floating Menu Visible</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      {isFloatingVisible ? "visible" : "hidden"} (show{" "}
                      {NAVIGATION_CONFIG.floatingShowThresholdPx}px / hide{" "}
                      {NAVIGATION_CONFIG.floatingHideThresholdPx}px)
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Contextual Surface</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      {appearance} · {isBusy ? "busy" : "idle"} · lock:{" "}
                      {isPageScrollLocked ? "locked" : "unlocked"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[var(--color-text-secondary)]">Motion Profile</dt>
                    <dd className="font-mono text-[var(--color-text-primary)]">
                      {isReducedMotion ? "reduced (instant fade)" : motionProfile}
                    </dd>
                  </div>
                </dl>
              </div>
            </GridColumn>
          </EditorialGrid>

          {/* 2. Contextual Desktop Header Specimens (Dark Surface & Light Surface) */}
          <Stack gap="md">
            <Eyebrow>Contextual Minimal Desktop Header (Light &amp; Dark Surfaces)</Eyebrow>
            <div className="overflow-hidden border border-[var(--color-border)]">
              <div className="border-b border-[var(--color-dark-border)]">
                <DesktopHeader appearanceOverride="dark" position="static" className="pb-4" />
              </div>
              <div>
                <DesktopHeader appearanceOverride="light" position="static" className="pb-4" />
              </div>
            </div>
          </Stack>

          {/* 3. Signature Components: BrandSignature, Active Links, Floating Trigger, Hamburger Icon & Socials */}
          <EditorialGrid>
            <GridColumn span={4} mdSpan={4} lgSpan={4}>
              <div className="flex h-full flex-col justify-between border border-[var(--color-border)] bg-[var(--color-white)] p-6">
                <div>
                  <Eyebrow>Brand Signature &amp; Active Links</Eyebrow>
                  <p className="type-caption mt-2 text-[var(--color-text-secondary)]">
                    Hover &ldquo;© Code by Sumit&rdquo; to inspect the masked transition to &ldquo;©
                    Sumit Thakur&rdquo; with copyright symbol rotation.
                  </p>
                </div>
                <div className="mt-6 space-y-5">
                  <div className="border-b border-[var(--color-border)] pb-4">
                    <BrandSignature variant="code" />
                  </div>
                  <div className="flex flex-wrap items-center gap-6">
                    {headerNavigationItems.map((item, idx) => (
                      <NavigationLink
                        key={item.id}
                        href={item.href}
                        variant="dot"
                        activeOverride={idx === 0}
                      >
                        {item.label}
                      </NavigationLink>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[var(--color-text-secondary)]">
                    <ActiveRouteIndicator active placement="inline" />
                    <span>Active route dot indicator</span>
                  </div>
                </div>
              </div>
            </GridColumn>

            <GridColumn span={4} mdSpan={4} lgSpan={4}>
              <div className="flex h-full flex-col justify-between border border-[var(--color-border)] bg-[var(--color-white)] p-6">
                <div>
                  <Eyebrow>Floating Circular Button &amp; Icon Morph</Eyebrow>
                  <p className="type-caption mt-2 text-[var(--color-text-secondary)]">
                    Responsive diameter (56px mobile → 68px tablet → 82px desktop → 92px 2xl) with
                    magnetic pull, Electric Blue fill, and 2-line hamburger-to-close morph.
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between gap-4">
                  <FloatingMenuButton inlinePreview />
                  <div className="flex flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIconDemoOpen((prev) => !prev)}
                      aria-pressed={iconDemoOpen}
                      aria-label="Toggle hamburger icon state preview"
                      className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-charcoal)] text-white transition-colors hover:bg-[var(--color-electric-blue)]"
                    >
                      <HamburgerIcon isOpen={iconDemoOpen} />
                    </button>
                    <span className="type-caption text-[var(--color-text-muted)]">
                      Icon state: {iconDemoOpen ? "close (×)" : "menu (=)"}
                    </span>
                  </div>
                </div>
              </div>
            </GridColumn>

            <GridColumn span={4} mdSpan={8} lgSpan={4}>
              <div
                data-surface="dark"
                className="flex h-full flex-col justify-between border border-[var(--color-dark-border)] bg-[var(--color-charcoal)] p-6 text-[var(--color-white)]"
              >
                <div>
                  <Eyebrow>Drawer Socials &amp; Metadata</Eyebrow>
                  <p className="type-caption mt-2 text-[var(--color-muted-light-text)]">
                    Verified social profiles in <code>siteConfig.socials</code>:{" "}
                    {verifiedSocialCount}. Draft profiles stay cleanly hidden until verified URLs
                    are supplied.
                  </p>
                </div>
                <div className="mt-6 border-t border-[var(--color-dark-border)] pt-5">
                  <NavigationSocials />
                </div>
              </div>
            </GridColumn>
          </EditorialGrid>
        </Stack>
      </Container>
    </Section>
  );
}
