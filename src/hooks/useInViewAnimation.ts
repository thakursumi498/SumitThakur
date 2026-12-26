"use client";

import { useRef, useState } from "react";
import { ensureGsapRegistered, MOTION_TOKENS, ScrollTrigger, useGSAP } from "@/lib/animations";
import { useReducedMotion } from "./useReducedMotion";

export interface UseInViewAnimationOptions {
  start?: string;
  once?: boolean;
  disabled?: boolean;
}

/**
 * Lightweight GSAP ScrollTrigger visibility hook.
 * Only updates state on threshold crossings — never on continuous scroll ticks.
 */
export function useInViewAnimation<T extends HTMLElement = HTMLDivElement>(
  options: UseInViewAnimationOptions = {}
) {
  const {
    start = MOTION_TOKENS.scrollTrigger.defaultStart,
    once = true,
    disabled = false,
  } = options;

  const ref = useRef<T | null>(null);
  const isReducedMotion = useReducedMotion();
  const [inView, setInView] = useState(false);

  useGSAP(
    () => {
      if (disabled || isReducedMotion || !ref.current) {
        return;
      }

      ensureGsapRegistered();

      const trigger = ScrollTrigger.create({
        trigger: ref.current,
        start,
        once,
        onEnter: () => setInView(true),
        onLeaveBack: once ? undefined : () => setInView(false),
      });

      return () => {
        trigger.kill();
      };
    },
    { dependencies: [start, once, disabled, isReducedMotion] }
  );

  return {
    ref,
    inView: disabled || isReducedMotion ? true : inView,
  };
}
