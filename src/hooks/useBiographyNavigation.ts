"use client";

import { useCallback, type MouseEvent, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { scrollToAnchor } from "@/lib/animations";
import { useActiveChapter } from "./useActiveChapter";

export interface UseBiographyNavigationOptions {
  containerRef: RefObject<HTMLElement | null>;
  chapterSlugs: readonly string[];
  enabled?: boolean;
}

/**
 * Coordinates active biography chapter tracking and same-page Lenis anchor scrolling
 * without triggering full curved route transitions or stealing focus on passive scroll
 * (Prompt 22 Sections 21–24).
 */
export function useBiographyNavigation({
  containerRef,
  chapterSlugs,
  enabled = true,
}: UseBiographyNavigationOptions) {
  const { isReducedMotion } = useAnimationContext();
  const { activeSlug, setActiveSlug } = useActiveChapter({
    containerRef,
    chapterSlugs,
    enabled,
  });

  const navigateToChapter = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, slug: string, onAfterSelect?: () => void) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      event.preventDefault();
      setActiveSlug(slug);
      onAfterSelect?.();

      const isKeyboard = event.detail === 0;
      scrollToAnchor(`#${slug}`, {
        updateHash: true,
        headerOffset: 96,
        immediate: isReducedMotion,
        focusTarget: isKeyboard,
      });
    },
    [isReducedMotion, setActiveSlug]
  );

  return {
    activeSlug,
    navigateToChapter,
  };
}
