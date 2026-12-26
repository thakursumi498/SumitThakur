"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import { projectMediaConfig } from "@/config/project-media";
import { useVideoVisibility } from "@/hooks/useVideoVisibility";
import { cn } from "@/lib/utils";
import type { ProjectVideoAsset } from "@/types";
import { MediaCaption } from "./MediaCaption";

export interface ProjectVideoProps {
  video: ProjectVideoAsset;
  /** Accessible name for the video (what is demonstrated) */
  title: string;
  mediaNumber?: string;
  mediaLabel?: string;
  className?: string;
}

/**
 * Verified project video (Prompt 18 Sections 37–39).
 * - `demo` (default): poster-first native player (`controls`, `preload="metadata"`), user-initiated
 *   playback, optional captions track, transcript disclosure and described silent demonstrations.
 * - `decorative`: muted silent loop that only plays while in view, never under reduced motion,
 *   pauses when hidden / modal / route transition and always exposes a visible Play/Pause control.
 * Never autoplays audio and never renders fabricated recordings.
 */
export function ProjectVideo({
  video,
  title,
  mediaNumber,
  mediaLabel,
  className,
}: ProjectVideoProps) {
  const mode = video.mode ?? "demo";
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const describedById = useId();
  const [errored, setErrored] = useState(false);

  const decorative = mode === "decorative";
  const { isPlaying, toggle } = useVideoVisibility(videoRef, {
    autoplayInView: decorative && (video.autoplay ?? projectMediaConfig.video.autoplayDecorative),
  });

  if (errored) {
    return video.poster ? (
      <figure className={cn("w-full", className)}>
        <div
          className="pv-frame"
          style={{ ["--pv-ar" as string]: `${video.width} / ${video.height}` }}
        >
          <Image
            src={video.poster}
            alt={video.description ?? title}
            fill
            sizes="(max-width: 768px) 94vw, 1344px"
            className="object-cover"
          />
        </div>
        <MediaCaption caption={video.caption} number={mediaNumber} label={mediaLabel} />
      </figure>
    ) : null;
  }

  const describedBy = video.description ? describedById : undefined;

  return (
    <figure className={cn("w-full", className)}>
      <div
        className="pv-frame"
        style={{ ["--pv-ar" as string]: `${video.width} / ${video.height}` }}
      >
        <video
          ref={videoRef}
          src={video.src}
          poster={video.poster}
          width={video.width}
          height={video.height}
          preload={video.preload ?? projectMediaConfig.video.preload}
          playsInline
          controls={decorative ? false : (video.controls ?? true)}
          muted={decorative || !video.hasAudio}
          loop={decorative}
          aria-label={title}
          aria-describedby={describedBy}
          onError={() => setErrored(true)}
        >
          {video.captionsSrc ? (
            <track
              kind="captions"
              src={video.captionsSrc}
              srcLang={video.captionsLang ?? "en"}
              label={video.captionsLabel ?? "English captions"}
            />
          ) : null}
        </video>

        {decorative ? (
          <button
            type="button"
            className="pv-toggle"
            aria-pressed={isPlaying}
            aria-label={isPlaying ? `Pause video: ${title}` : `Play video: ${title}`}
            onClick={toggle}
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
        ) : null}
      </div>

      {video.description ? (
        <p id={describedById} className="sr-only">
          {video.description}
        </p>
      ) : null}

      <MediaCaption caption={video.caption} number={mediaNumber} label={mediaLabel} />

      {video.transcript ? (
        <details className="pv-transcript mt-3">
          <summary className="cs-eyebrow">Transcript</summary>
          <p className="cs-body mt-3 whitespace-pre-line">{video.transcript}</p>
        </details>
      ) : null}
    </figure>
  );
}
