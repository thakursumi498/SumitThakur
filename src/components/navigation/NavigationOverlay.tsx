"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import {
  createNavigationCloseTimeline,
  createNavigationOpenTimeline,
  type NavigationTimelineTargets,
} from "@/lib/animations";
import { NavigationBackdrop } from "./NavigationBackdrop";
import { NavigationPanel } from "./NavigationPanel";
import { useNavigationBridge, useNavigationContext } from "./NavigationProvider";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Coordinates the full-height curved SVG navigation overlay:
 * - Drives a single GSAP open/close timeline via `createNavigationOpenTimeline` & `createNavigationCloseTimeline`
 * - Smoothly interrupts mid-animation without jumps if toggled rapidly
 * - Applies `inert` + `aria-hidden` to underlying page content & headers while open
 * - Traps Tab / Shift+Tab focus cleanly across `[FloatingMenuButton, ...panelFocusables]`
 * - Adapts live if `prefers-reduced-motion` toggles mid-session
 */
export function NavigationOverlay() {
  const { state, isOpen, closeMenu } = useNavigationContext();
  const { markOpened, markClosed } = useNavigationBridge();
  const { isReducedMotion, motionProfile } = useAnimationContext();

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const curvePathRef = useRef<SVGPathElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const prevStateRef = useRef(state);

  const isSimplified = motionProfile === "simplified";

  // 1. Background inertness & modal Tab focus trap while overlay is active
  useEffect(() => {
    if (!isOpen) return;

    const inertNodes = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-nav-page-content], [data-nav-header], [data-skip-link], [data-floating-menu-anchor]"
      )
    );
    const previousState = inertNodes.map((node) => ({
      node,
      inert: node.inert,
      ariaHidden: node.getAttribute("aria-hidden"),
    }));

    for (const node of inertNodes) {
      node.inert = true;
      node.setAttribute("aria-hidden", "true");
    }

    const handleTabTrap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;

      const ring = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (el) => el.offsetParent !== null
      );

      if (ring.length === 0) {
        event.preventDefault();
        panel.focus({ preventScroll: true });
        return;
      }

      const first = ring[0];
      const last = ring[ring.length - 1];
      if (!first || !last) return;
      const active = document.activeElement as HTMLElement | null;
      const currentIndex = active ? ring.indexOf(active) : -1;

      if (event.shiftKey) {
        if (currentIndex <= 0) {
          event.preventDefault();
          last.focus({ preventScroll: true });
        }
      } else if (currentIndex === -1 || currentIndex >= ring.length - 1) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    window.addEventListener("keydown", handleTabTrap);

    return () => {
      window.removeEventListener("keydown", handleTabTrap);
      for (const entry of previousState) {
        entry.node.inert = entry.inert;
        if (entry.ariaHidden === null) {
          entry.node.removeAttribute("aria-hidden");
        } else {
          entry.node.setAttribute("aria-hidden", entry.ariaHidden);
        }
      }
    };
  }, [isOpen]);

  // 2. Coordinated GSAP open/close/interrupt timelines
  useEffect(() => {
    const prevState = prevStateRef.current;
    prevStateRef.current = state;

    if (!isOpen) {
      timelineRef.current?.kill();
      timelineRef.current = null;
      return;
    }

    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    if (!backdrop || !panel) return;

    const targets: NavigationTimelineTargets = {
      backdrop,
      panel,
      curvePath: curvePathRef.current,
      eyebrow: panel.querySelector<HTMLElement>("[data-nav-eyebrow]"),
      dividers: Array.from(panel.querySelectorAll<HTMLElement>("[data-nav-divider]")),
      links: Array.from(panel.querySelectorAll<HTMLElement>("[data-nav-link-item]")),
      secondary: Array.from(panel.querySelectorAll<HTMLElement>("[data-nav-secondary]")),
    };

    if (state === "opening") {
      timelineRef.current?.kill();
      const interruptedClose = prevState === "closing" || prevState === "interrupted";

      timelineRef.current = createNavigationOpenTimeline(targets, {
        isReducedMotion,
        isSimplified,
        fromCurrent: interruptedClose,
        onComplete: () => {
          markOpened();
        },
      });

      // Move initial keyboard focus into the dialog cleanly once painted
      window.requestAnimationFrame(() => {
        const activeLink = panel.querySelector<HTMLElement>('a[aria-current="page"]');
        const firstLink = panel.querySelector<HTMLElement>("a[href]");
        (activeLink ?? firstLink ?? panel).focus({ preventScroll: true });
      });
    } else if (state === "closing" || state === "navigating") {
      timelineRef.current?.kill();
      timelineRef.current = createNavigationCloseTimeline(targets, {
        isReducedMotion,
        isSimplified,
        onComplete: () => {
          if (state === "closing") {
            markClosed();
          }
        },
      });
    }

    return () => {
      if (state === "opening" || state === "closing" || state === "navigating") {
        timelineRef.current?.kill();
        timelineRef.current = null;
      }
    };
  }, [state, isOpen, isReducedMotion, isSimplified, markOpened, markClosed]);

  if (!isOpen) {
    return null;
  }

  return (
    <div data-nav-overlay-shell="" data-nav-state={state} className="nav-overlay-shell">
      <NavigationBackdrop ref={backdropRef} onDismiss={() => closeMenu({ restoreFocus: true })} />
      <NavigationPanel ref={panelRef} curvePathRef={curvePathRef} />
    </div>
  );
}
