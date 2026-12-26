"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { projectMediaConfig } from "@/config/project-media";
import { animateGalleryTrack, isGalleryTrackAnimating, killGalleryTrack } from "@/lib/animations";

export interface UseProjectGalleryOptions {
  count: number;
  loop?: boolean;
}

/**
 * Gallery state machine (Prompt 18 Sections 28–31).
 * A single native scroll-snap track is the source of truth: buttons/keys tween `scrollLeft` with
 * GSAP, touch/trackpad swipes scroll natively, and the active index is derived from scroll position.
 * Rapid navigation always restarts from the current position (no stale queued animations).
 */
export function useProjectGallery({
  count,
  loop = projectMediaConfig.gallery.loop,
}: UseProjectGalleryOptions) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const reduced = isReducedMotion || motionProfile === "reduced";

  const commitActive = useCallback((index: number) => {
    activeRef.current = index;
    setActive(index);
  }, []);

  const goTo = useCallback(
    (raw: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const index = loop ? (raw + count) % count : Math.min(count - 1, Math.max(0, raw));
      if (index === activeRef.current && !isGalleryTrackAnimating(track)) return;
      commitActive(index);
      animateGalleryTrack(track, index * track.clientWidth, { instant: reduced });
    },
    [count, loop, reduced, commitActive]
  );

  const next = useCallback(() => goTo(activeRef.current + 1), [goTo]);
  const prev = useCallback(() => goTo(activeRef.current - 1), [goTo]);

  // Derive the active index from native swipes / trackpad scrolling (rAF-throttled)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let raf: number | null = null;
    const onScroll = () => {
      if (raf !== null || isGalleryTrackAnimating(track)) return;
      raf = window.requestAnimationFrame(() => {
        raf = null;
        if (!track.clientWidth) return;
        const index = Math.round(track.scrollLeft / track.clientWidth);
        const clamped = Math.min(count - 1, Math.max(0, index));
        if (clamped !== activeRef.current) commitActive(clamped);
      });
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      if (raf !== null) window.cancelAnimationFrame(raf);
    };
  }, [count, commitActive]);

  // Keep the active slide aligned after responsive resizes
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver(() => {
      if (isGalleryTrackAnimating(track)) return;
      track.scrollLeft = activeRef.current * track.clientWidth;
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    return () => killGalleryTrack(track);
  }, []);

  return {
    trackRef,
    active,
    goTo,
    next,
    prev,
    canPrev: loop ? count > 1 : active > 0,
    canNext: loop ? count > 1 : active < count - 1,
  };
}
