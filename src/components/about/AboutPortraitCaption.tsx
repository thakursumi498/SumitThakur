import { cn } from "@/lib/utils";

export interface AboutPortraitCaptionProps {
  caption?: string;
  credit?: string;
  location?: string;
  year?: string;
  className?: string;
}

/**
 * Optional editorial portrait caption rendering strictly verified attribution metadata
 * (Prompt 21 Section 26). Returns null if no verified caption data is provided.
 */
export function AboutPortraitCaption({
  caption,
  credit,
  location,
  year,
  className,
}: AboutPortraitCaptionProps) {
  const metaParts = [location, year, credit].filter(
    (part): part is string => typeof part === "string" && part.trim().length > 0
  );

  if (!caption && metaParts.length === 0) {
    return null;
  }

  return (
    <figcaption data-about-portrait-caption="" className={cn("about-portrait-caption", className)}>
      {caption ? <span>{caption}</span> : null}
      {metaParts.length > 0 ? (
        <span className="about-portrait-caption-meta">{metaParts.join(" · ")}</span>
      ) : null}
    </figcaption>
  );
}
