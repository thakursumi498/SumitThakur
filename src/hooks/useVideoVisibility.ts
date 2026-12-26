"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { projectMediaConfig } from "@/config/project-media";
import { isScrollLocked, subscribeScrollLock } from "@/lib/animations";

/** Only one decorative video may play at a time (Prompt 18 Section 38). */
let activeDecorativeVideo: HTMLVideoElement | null = null;

export interface UseVideoVisibilityOptions {
  /** Decorative loops auto-play in view; demo videos never auto-play */
  autoplayInView: boolean;
}

/**
 * Decorative video visibility controller: plays only while in view, pauses when the tab is hidden,
 * when a scroll lock (modal / route transition) is active, under reduced motion, and handles
 * browser autoplay rejection gracefully. The visitor can always toggle playback.
 */
export function useVideoVisibility(
  videoRef: RefObject<HTMLVideoElement | null>,
  { autoplayInView }: UseVideoVisibilityOptions
) {
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const reduced = isReducedMotion || motionProfile === "reduced";
  const [isPlaying, setIsPlaying] = useState(false);
  const userPausedRef = useRef(false);
  const inViewRef = useRef(false);

  const play = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    if (activeDecorativeVideo && activeDecorativeVideo !== video) {
      activeDecorativeVideo.pause();
    }
    activeDecorativeVideo = video;
    try {
      await video.play();
    } catch {
      // Autoplay rejected: stay paused with the visible Play control available
      setIsPlaying(false);
    }
  }, [videoRef]);

  const pause = useCallback(() => {
    videoRef.current?.pause();
  }, [videoRef]);

  const evaluate = useCallback(() => {
    const shouldPlay =
      autoplayInView &&
      !reduced &&
      !userPausedRef.current &&
      inViewRef.current &&
      !isScrollLocked() &&
      !(projectMediaConfig.video.pauseWhenHidden && document.hidden);

    if (shouldPlay) {
      void play();
    } else {
      pause();
    }
  }, [autoplayInView, reduced, play, pause]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);

    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = Boolean(entry?.isIntersecting);
        evaluate();
      },
      { threshold: projectMediaConfig.video.visibilityThreshold }
    );
    observer.observe(video);

    const onVisibility = () => evaluate();
    document.addEventListener("visibilitychange", onVisibility);
    const unsubscribeLock = subscribeScrollLock(evaluate);

    return () => {
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      unsubscribeLock();
      video.pause();
      if (activeDecorativeVideo === video) activeDecorativeVideo = null;
    };
  }, [videoRef, evaluate]);

  const toggle = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      userPausedRef.current = false;
      void play();
    } else {
      userPausedRef.current = true;
      pause();
    }
  }, [videoRef, play, pause]);

  return { isPlaying, toggle, reduced };
}
