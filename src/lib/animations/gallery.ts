"use client";

import { projectMediaConfig } from "@/config/project-media";
import { gsap } from "./gsap";

export interface TrackAnimationOptions {
  instant?: boolean;
  onComplete?: () => void;
}

const activeTrackTweens = new WeakMap<HTMLElement, gsap.core.Tween>();

/**
 * Masked horizontal slide for the project gallery: tweens `scrollLeft` of the native
 * scroll-snap track (Prompt 18 Sections 28–31). Calling it again while a slide is running
 * kills the previous tween and restarts from the CURRENT position — rapid interaction can never
 * queue stale animations or leave the track between slides. Scroll snapping is suspended via
 * `data-gallery-animating` only while the tween runs.
 */
export function animateGalleryTrack(
  track: HTMLElement,
  targetLeft: number,
  options: TrackAnimationOptions = {}
): void {
  activeTrackTweens.get(track)?.kill();
  activeTrackTweens.delete(track);

  if (options.instant) {
    delete track.dataset.galleryAnimating;
    track.scrollLeft = targetLeft;
    options.onComplete?.();
    return;
  }

  const proxy = { x: track.scrollLeft };
  track.dataset.galleryAnimating = "true";

  const tween = gsap.to(proxy, {
    x: targetLeft,
    duration: projectMediaConfig.gallery.transitionDuration,
    ease: projectMediaConfig.gallery.transitionEase,
    onUpdate: () => {
      track.scrollLeft = proxy.x;
    },
    onComplete: () => {
      track.scrollLeft = targetLeft;
      delete track.dataset.galleryAnimating;
      activeTrackTweens.delete(track);
      options.onComplete?.();
    },
  });

  activeTrackTweens.set(track, tween);
}

export function killGalleryTrack(track: HTMLElement | null): void {
  if (!track) return;
  activeTrackTweens.get(track)?.kill();
  activeTrackTweens.delete(track);
  delete track.dataset.galleryAnimating;
}

export function isGalleryTrackAnimating(track: HTMLElement | null): boolean {
  return Boolean(track && activeTrackTweens.has(track));
}
