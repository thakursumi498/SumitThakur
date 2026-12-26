"use client";

import { useEffect, useState, type RefObject } from "react";

export interface UseHeroVisibilityResult {
  /** True when the observed hero element intersects the viewport (+margin). */
  isInViewport: boolean;
  /** False when the browser tab is hidden/backgrounded (`document.hidden`). */
  isDocumentVisible: boolean;
  /** Combined optimization flag: pause decorative loops whenever false. */
  isActive: boolean;
}

/**
 * Offscreen & background-tab optimization hook (Prompt 12 Section 21).
 * Uses IntersectionObserver + `visibilitychange` so hero marquee loops consume
 * zero work when scrolled offscreen or when the browser tab is hidden.
 */
export function useHeroVisibility(
  targetRef: RefObject<HTMLElement | null>,
  rootMargin = "120px 0px"
): UseHeroVisibilityResult {
  const [isInViewport, setIsInViewport] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);

  useEffect(() => {
    const handleVisibility = () => {
      setIsDocumentVisible(!document.hidden);
    };

    handleVisibility();
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    const element = targetRef.current;
    if (!element || typeof IntersectionObserver === "undefined") {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsInViewport(entry.isIntersecting);
        }
      },
      { rootMargin, threshold: 0 }
    );

    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [targetRef, rootMargin]);

  return {
    isInViewport,
    isDocumentVisible,
    isActive: isInViewport && isDocumentVisible,
  };
}
