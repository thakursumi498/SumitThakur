"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { useReducedMotion } from "@/hooks";
import { cn } from "@/lib/utils";
import type { MediaAspectRatio } from "./MediaFrame";

export interface VideoFrameProps {
  /** Verified video source URL. Pass null for honest development placeholder. */
  src: string | null;
  poster?: string;
  title: string;
  aspectRatio?: MediaAspectRatio;
  /** Muted preview loops only when prefers-reduced-motion is false. Sound is NEVER autoplayed. */
  mutedPreview?: boolean;
  caption?: string;
  className?: string;
}

const aspectClassMap: Record<MediaAspectRatio, string> = {
  "1:1": "aspect-square",
  "4:5": "aspect-[4/5]",
  "3:2": "aspect-[3/2]",
  "4:3": "aspect-[4/3]",
  "16:9": "aspect-video",
  "21:9": "aspect-[21/9]",
};

export function VideoFrame({
  src,
  poster,
  title,
  aspectRatio = "16:9",
  mutedPreview = false,
  caption,
  className,
}: VideoFrameProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const isReducedMotion = useReducedMotion();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) {
      return;
    }

    if (isReducedMotion) {
      video.pause();
      return;
    }

    if (mutedPreview) {
      video.muted = true;
      void video.play().catch(() => {
        setIsPlaying(false);
      });
    }
  }, [src, mutedPreview, isReducedMotion]);

  const togglePlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    if (video.paused) {
      void video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  }, []);

  return (
    <figure data-video-frame className={cn("m-0 w-full", className)}>
      <div
        className={cn(
          "relative w-full overflow-hidden border border-[var(--color-border-subtle)] bg-[var(--color-surface)]",
          aspectClassMap[aspectRatio]
        )}
      >
        {src ? (
          <>
            <video
              ref={videoRef}
              src={src}
              poster={poster}
              muted={isMuted}
              loop={mutedPreview}
              playsInline
              preload="metadata"
              aria-label={title}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="h-full w-full object-cover"
            />

            <div className="absolute right-4 bottom-4 z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
                className="transition-editorial inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-charcoal)]/90 text-[var(--color-white)] hover:bg-[var(--color-electric-blue)]"
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                ) : (
                  <Play className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? `Unmute ${title}` : `Mute ${title}`}
                className="transition-editorial inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-charcoal)]/90 text-[var(--color-white)] hover:bg-[var(--color-electric-blue)]"
              >
                {isMuted ? (
                  <VolumeX className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                ) : (
                  <Volume2 className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                )}
              </button>
            </div>
          </>
        ) : (
          <div
            role="img"
            aria-label={`${title} (video asset pending)`}
            className="flex h-full w-full flex-col justify-between p-5 md:p-7"
          >
            <div className="flex items-center justify-between gap-4">
              <span className="type-meta text-[var(--color-text-secondary)]">Video Demo Slot</span>
              <span className="type-meta text-[var(--color-text-secondary)] tabular-nums">
                {aspectRatio}
              </span>
            </div>
            <div className="my-auto flex items-center justify-center">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                <Play className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </span>
            </div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="type-caption text-[var(--color-text-secondary)]">{title}</span>
              <span className="type-meta text-[var(--color-text-secondary)]">
                No autoplay with sound
              </span>
            </div>
          </div>
        )}
      </div>

      {caption ? (
        <figcaption className="type-caption mt-3 text-[var(--color-text-secondary)]">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
