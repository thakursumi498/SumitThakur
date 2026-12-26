import type { BiographyMedia } from "@/types/biography";
import { cn } from "@/lib/utils";
import { EditorialImage } from "./EditorialImage";

export interface EditorialFullWidthImageProps {
  media: BiographyMedia | null;
  disableMotion?: boolean;
  disableParallax?: boolean;
  className?: string;
}

/**
 * Full-width cinematic photography breather between narrative sections (Prompt 22 Section 30).
 */
export function EditorialFullWidthImage({
  media,
  disableMotion = false,
  disableParallax = false,
  className,
}: EditorialFullWidthImageProps) {
  if (!media || !media.approvedForPublication) {
    return null;
  }

  return (
    <div data-editorial-fullwidth="" className={cn("bio-fullwidth-wrap", className)}>
      <EditorialImage
        media={media}
        fullWidth
        sizes="(max-width: 767px) 100vw, (max-width: 1279px) 94vw, 80vw"
        disableMotion={disableMotion}
        disableParallax={disableParallax}
      />
    </div>
  );
}
