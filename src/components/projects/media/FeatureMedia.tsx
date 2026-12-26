import { cn } from "@/lib/utils";
import type { ProjectImageAsset } from "@/types";
import { ProjectMediaFrame } from "./ProjectMediaFrame";

export interface FeatureMediaProps {
  image: ProjectImageAsset;
  /** Verified feature title — never inferred from the project name */
  title?: string;
  summary?: string;
  placement?: "left" | "right";
  headingAs?: "h2" | "h3" | "h4";
  enableReveal?: boolean;
  enableParallax?: boolean;
  enableLightbox?: boolean;
  mediaNumber?: string;
  mediaLabel?: string;
  background?: string;
  className?: string;
}

/**
 * Product feature showcase: a large verified interface capture with optional verified title and
 * short description. Detailed feature storytelling is reserved for Prompt 19.
 */
export function FeatureMedia({
  image,
  title,
  summary,
  placement = "left",
  headingAs: Heading = "h3",
  enableReveal = true,
  enableParallax = false,
  enableLightbox = false,
  mediaNumber,
  mediaLabel,
  background,
  className,
}: FeatureMediaProps) {
  const hasText = Boolean(title || summary);

  return (
    <div className={cn("pm-feature", className)} data-placement={placement}>
      <div className={cn("pm-feature-media", !hasText && "lg:col-span-12")}>
        <ProjectMediaFrame
          asset={image}
          sizes="(max-width: 768px) 94vw, (max-width: 1280px) 64vw, 820px"
          enableReveal={enableReveal}
          enableParallax={enableParallax}
          enableLightbox={enableLightbox}
          mediaNumber={mediaNumber}
          mediaLabel={mediaLabel}
          background={background}
        />
      </div>
      {hasText ? (
        <div className="pm-feature-text">
          {title ? (
            <Heading className="type-heading-md text-[var(--cs-fg)]">{title}</Heading>
          ) : null}
          {summary ? <p className="cs-body mt-3">{summary}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
