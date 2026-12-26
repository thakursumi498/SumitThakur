import type { BiographyMedia } from "@/types/biography";
import { cn } from "@/lib/utils";
import { EditorialImage } from "./EditorialImage";

export interface EditorialImagePairProps {
  primary: BiographyMedia | null;
  secondary: BiographyMedia | null;
  ratio?: "60:40" | "65:35";
  verticalOffset?: boolean;
  disableMotion?: boolean;
  disableParallax?: boolean;
  className?: string;
}

/**
 * Asymmetrical two-image editorial spread (Variant F, Prompt 22 Section 31).
 * Renders only when two distinct approved images exist; degrades cleanly to a single
 * EditorialImage or null when assets are incomplete.
 */
export function EditorialImagePair({
  primary,
  secondary,
  ratio = "60:40",
  verticalOffset = true,
  disableMotion = false,
  disableParallax = false,
  className,
}: EditorialImagePairProps) {
  const validPrimary = primary?.approvedForPublication ? primary : null;
  const validSecondary =
    secondary?.approvedForPublication && secondary.src !== validPrimary?.src ? secondary : null;

  if (!validPrimary) {
    return null;
  }

  if (!validSecondary) {
    return (
      <div className={cn("mt-8", className)}>
        <EditorialImage
          media={validPrimary}
          disableMotion={disableMotion}
          disableParallax={disableParallax}
        />
      </div>
    );
  }

  return (
    <div
      data-editorial-image-pair=""
      data-ratio={ratio}
      data-offset={verticalOffset ? "true" : "false"}
      className={cn("bio-image-pair", className)}
    >
      <div>
        <EditorialImage
          media={validPrimary}
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 60vw, 48vw"
          disableMotion={disableMotion}
          disableParallax={disableParallax}
        />
      </div>

      <div className="bio-image-pair-secondary">
        <EditorialImage
          media={validSecondary}
          sizes="(max-width: 767px) 100vw, (max-width: 1023px) 40vw, 32vw"
          disableMotion={disableMotion}
          disableParallax={disableParallax}
        />
      </div>
    </div>
  );
}
