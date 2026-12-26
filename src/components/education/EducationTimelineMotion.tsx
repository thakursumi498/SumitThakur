"use client";

import { useRef, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { credentialsConfig } from "@/config/credentials";
import {
  ensureGsapRegistered,
  gsap,
  MOTION_TOKENS,
  refreshScrollTrigger,
  ScrollTrigger,
  useGSAP,
} from "@/lib/animations";

/**
 * Single-ScrollTrigger GPU scaleY timeline enhancement for multi-qualification
 * academic timelines (Prompt 24 Section 18). Mirrors Prompt 23's single-trigger
 * discipline without duplicating the Experience timeline engine.
 */
export function EducationTimelineMotion({
  children,
  reduced = false,
}: {
  children: ReactNode;
  reduced?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { isReducedMotion } = useAnimationContext();
  const simple = reduced || isReducedMotion;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const markers = Array.from(root.querySelectorAll<HTMLElement>(".edu-marker"));
      const first = markers[0];
      const last = markers.at(-1);
      if (!first || !last || markers.length < 2) return;

      ensureGsapRegistered();
      const line = root.querySelector<HTMLElement>(".edu-progress");
      const entries = root.querySelectorAll<HTMLElement>(".edu-entry");
      let positions: number[] = [];
      let active = -2;

      function update(trigger: ScrollTrigger) {
        const cursor =
          trigger.scroll() + window.innerHeight * credentialsConfig.education.timeline.activation;
        let index = -1;
        for (const position of positions) {
          if (position > cursor + 1) break;
          index++;
        }
        if (trigger.progress === 1) index = markers.length - 1;
        if (index === active) return;
        active = index;
        markers.forEach((marker, i) => {
          marker.dataset.state = i === active ? "active" : i < active ? "passed" : "upcoming";
        });
      }

      const region = `${credentialsConfig.education.timeline.activation * 100}%`;
      ScrollTrigger.create({
        trigger: first,
        start: `center ${region}`,
        endTrigger: last,
        end: `clamp(center ${region})`,
        animation:
          line && !simple
            ? gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: "none" })
            : undefined,
        scrub: simple ? false : MOTION_TOKENS.scrollTrigger.scrubSmooth,
        onRefresh(trigger) {
          positions = markers.map((marker) => {
            const rect = marker.getBoundingClientRect();
            return rect.top + rect.height / 2 + window.scrollY;
          });
          if (line) {
            line.style.height = `${Math.max(0, positions[positions.length - 1]! - positions[0]!)}px`;
          }
          update(trigger);
        },
        onUpdate: update,
      });

      let timer: number | undefined;
      function scheduleRefresh() {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => refreshScrollTrigger(), 70);
      }
      const observer = new ResizeObserver(scheduleRefresh);
      entries.forEach((entry) => observer.observe(entry));
      window.addEventListener("resize", scheduleRefresh);
      let cancelled = false;
      document.fonts?.ready.then(() => {
        if (!cancelled) scheduleRefresh();
      });

      return () => {
        cancelled = true;
        window.clearTimeout(timer);
        observer.disconnect();
        window.removeEventListener("resize", scheduleRefresh);
        markers.forEach((marker) => delete marker.dataset.state);
        line?.style.removeProperty("height");
      };
    },
    { scope: ref, dependencies: [simple], revertOnUpdate: true }
  );

  return (
    <div ref={ref} className="edu-timeline" data-static={simple || undefined}>
      {children}
    </div>
  );
}
