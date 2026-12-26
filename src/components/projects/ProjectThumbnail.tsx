import { DistortionImage } from "@/components/effects/DistortionImage";
import { getProjectThumbnailMedia } from "@/lib/projects/projectListing";
import type { ProjectListing } from "@/types";
import { cn } from "@/lib/utils";
import { ProjectPreviewImage } from "./ProjectPreviewImage";

export interface ProjectThumbnailProps {
  project: ProjectListing;
  index: number;
  total: number;
  overrideSrc?: string | null;
  /** Enable subtle desktop hover distortion (Work Archive Grid View only; 0 idle WebGL contexts) */
  interactiveEffect?: boolean;
  className?: string;
}

/**
 * Visible 4:3 editorial thumbnail frame used for mobile, coarse-pointer tablet,
 * reduced-motion project galleries, and Work Archive Grid View (Prompt 15 + Phase 8.2).
 */
export function ProjectThumbnail({
  project,
  index,
  total,
  overrideSrc,
  interactiveEffect = false,
  className,
}: ProjectThumbnailProps) {
  const media = getProjectThumbnailMedia(project);
  const effectiveSrc = overrideSrc !== undefined ? overrideSrc : (media?.src ?? null);

  return (
    <div
      data-project-thumbnail={project.slug}
      className={cn("aspect-[4/3] w-full overflow-hidden", className)}
    >
      {interactiveEffect && effectiveSrc ? (
        <DistortionImage
          src={effectiveSrc}
          alt={media?.alt ?? `${project.name} — ${project.category} preview`}
          sizes="(max-width: 768px) 94vw, (max-width: 1280px) 46vw, 600px"
          blurDataURL={media?.blurDataURL}
          backgroundColor={project.backgroundColor}
          surface="workGridCards"
          effectVariant="liquid"
          fallbackBehavior="standard-image"
          enableWebGL
          shaderTargetWidthPx={750}
          fallbackTitle={project.name}
          fallbackSubtitle={project.category}
          fallbackBadge={`${String(index + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`}
        />
      ) : (
        <ProjectPreviewImage
          project={project}
          media={media}
          index={index}
          total={total}
          overrideSrc={overrideSrc}
          sizes="(max-width: 768px) 94vw, (max-width: 1280px) 46vw, 600px"
        />
      )}
    </div>
  );
}
