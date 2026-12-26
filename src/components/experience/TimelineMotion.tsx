"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { experienceConfig } from "@/config/experience";
import {
  ensureGsapRegistered,
  gsap,
  MOTION_TOKENS,
  refreshScrollTrigger,
  scrollToAnchor,
  ScrollTrigger,
  useGSAP,
} from "@/lib/animations";

// One trigger reads the actual marker positions. Only the progress transform changes per frame.
export function TimelineMotion({ children, reduced }: { children: ReactNode; reduced: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { isReducedMotion } = useAnimationContext();
  const simple = reduced || isReducedMotion;

  // Store only public panel IDs on the current history entry. Restore geometry before
  // the route coordinator applies its saved scroll position, including a browser reload.
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const panels = Array.from(root.querySelectorAll<HTMLDetailsElement>("details"));
    const openIds = history.state?.experienceOpen;
    if (Array.isArray(openIds)) {
      panels.forEach((panel) => {
        if (openIds.includes(panel.id)) panel.open = true;
      });
    }
    const save = () => {
      const experienceOpen = panels.filter((panel) => panel.open).map((panel) => panel.id);
      history.replaceState({ ...history.state, experienceOpen }, "");
    };
    const openFragment = (event?: HashChangeEvent) => {
      const target = document.getElementById(location.hash.slice(1));
      if (!target || !root.contains(target)) return;
      const panel = target.closest("details");
      if (panel && !panel.open) panel.open = true;
      if (event) {
        target.focus({ preventScroll: true });
        save();
      }
    };
    openFragment();
    // Measure restored panels at natural height before enabling disclosure transitions.
    root.getBoundingClientRect();
    root.dataset.enhanced = "";
    // Handle career navigation clicks smoothly via single global Lenis without route curtain.
    const onAnchor = (event: MouseEvent) => {
      if (
        !(event.target instanceof Element) ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>(".experience-navigation a[href^='#']");
      if (!link || !root.contains(link)) return;
      const hash = link.getAttribute("href");
      if (!hash) return;
      event.preventDefault();
      save();
      const isKeyboard = event.detail === 0;
      scrollToAnchor(hash, {
        updateHash: true,
        immediate: simple,
        focusTarget: isKeyboard,
      });
    };
    root.addEventListener("toggle", save, true);
    root.addEventListener("click", onAnchor);
    window.addEventListener("hashchange", openFragment);
    return () => {
      delete root.dataset.enhanced;
      root.removeEventListener("toggle", save, true);
      root.removeEventListener("click", onAnchor);
      window.removeEventListener("hashchange", openFragment);
    };
  }, [simple]);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const markers = Array.from(root.querySelectorAll<HTMLElement>(".experience-marker"));
      const first = markers[0];
      const last = markers.at(-1);
      if (!first || !last) return;
      ensureGsapRegistered();
      const line = root.querySelector<HTMLElement>(".experience-progress");
      const links = root.querySelectorAll<HTMLAnchorElement>(".experience-navigation a");
      const entries = root.querySelectorAll<HTMLElement>(".experience-entry");
      let positions: number[] = [];
      let active = -2;

      function update(trigger: ScrollTrigger) {
        const cursor = trigger.scroll() + window.innerHeight * experienceConfig.activation;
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
          if (i === active) links[i]?.setAttribute("aria-current", "location");
          else links[i]?.removeAttribute("aria-current");
        });
      }

      const region = `${experienceConfig.activation * 100}%`;
      ScrollTrigger.create({
        trigger: first,
        start: `center ${region}`,
        endTrigger: last,
        end: last === first ? "+=1" : `clamp(center ${region})`,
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
          if (line) line.style.height = `${positions[positions.length - 1]! - positions[0]!}px`;
          update(trigger);
        },
        onUpdate: update,
      });

      let timer: number | undefined;
      let settleTimer: number | undefined;
      function scheduleRefresh() {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => refreshScrollTrigger(), 70);
      }
      function onToggle() {
        scheduleRefresh();
        // Recalculate again after 450ms disclosure transition completes so track height never lags.
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(() => refreshScrollTrigger(), 520);
      }
      function onTransitionEnd(event: TransitionEvent) {
        if (event.propertyName === "block-size") scheduleRefresh();
      }
      const observer = new ResizeObserver(scheduleRefresh);
      entries.forEach((entry) => observer.observe(entry));
      root.addEventListener("load", scheduleRefresh, true);
      root.addEventListener("toggle", onToggle, true);
      root.addEventListener("transitionend", onTransitionEnd, true);
      window.addEventListener("resize", scheduleRefresh);
      let cancelled = false;
      document.fonts?.ready.then(() => {
        if (!cancelled) scheduleRefresh();
      });
      return () => {
        cancelled = true;
        window.clearTimeout(timer);
        window.clearTimeout(settleTimer);
        observer.disconnect();
        root.removeEventListener("load", scheduleRefresh, true);
        root.removeEventListener("toggle", onToggle, true);
        root.removeEventListener("transitionend", onTransitionEnd, true);
        window.removeEventListener("resize", scheduleRefresh);
        markers.forEach((marker) => delete marker.dataset.state);
        links.forEach((link) => link.removeAttribute("aria-current"));
        line?.style.removeProperty("height");
      };
    },
    { scope: ref, dependencies: [simple], revertOnUpdate: true }
  );
  return (
    <section ref={ref} className="experience-timeline" data-static={simple || undefined}>
      {children}
    </section>
  );
}
