import type { Ref } from "react";
import { MediaFrame, type MediaAspectRatio } from "./MediaFrame";
import { cn } from "@/lib/utils";
import type { ProjectMedia } from "@/types";

export interface ProjectImageProps {
  ref?: Ref<HTMLElement>;
  media: ProjectMedia | null;
  projectName: string;
  aspectRatio?: MediaAspectRatio;
  /** Optional Dennis-style neutral matte studio frame surrounding the capture. */
  matte?: boolean;
  /** Enables subtle CSS hover scale on parent group hover. */
  hoverZoom?: boolean;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

export function ProjectImage({
  ref,
  media,
  projectName,
  aspectRatio = "4:3",
  matte = false,
  hoverZoom = true,
  priority = false,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 680px",
  className,
}: ProjectImageProps) {
  const frame = (
    <MediaFrame
      ref={matte ? undefined : ref}
      src={media?.src ?? null}
      alt={media?.alt ?? `${projectName} product capture (awaiting verified screenshot)`}
      aspectRatio={aspectRatio}
      sizes={sizes}
      priority={priority}
      radius="none"
      reveal
      placeholderLabel={projectName}
      placeholderMeta="Screenshot Pending"
      caption={media?.caption}
      imageClassName={cn(
        hoverZoom
          ? "transition-transform duration-[var(--duration-slow)] ease-[var(--ease-standard)] group-hover/project:scale-[1.03]"
          : undefined
      )}
      className={matte ? undefined : className}
    />
  );

  if (!matte) {
    return frame;
  }

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      data-project-matte
      className={cn(
        "border border-[var(--color-border-subtle)] bg-[var(--color-surface)] p-5 md:p-8 lg:p-10",
        className
      )}
    >
      {frame}
    </div>
  );
}
