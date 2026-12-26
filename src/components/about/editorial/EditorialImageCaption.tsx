import { cn } from "@/lib/utils";

export interface EditorialImageCaptionProps {
  caption?: string;
  location?: string;
  year?: string;
  credit?: string;
  className?: string;
}

/**
 * Semantic photography caption rendering strictly verified caption & attribution fields
 * (Prompt 22 Section 32). Returns null when no verified caption metadata exists.
 */
export function EditorialImageCaption({
  caption,
  location,
  year,
  credit,
  className,
}: EditorialImageCaptionProps) {
  const meta = [location, year, credit].filter(
    (entry): entry is string => typeof entry === "string" && entry.trim().length > 0
  );

  if (!caption && meta.length === 0) {
    return null;
  }

  return (
    <figcaption data-editorial-caption="" className={cn("bio-editorial-caption", className)}>
      {caption ? <span>{caption}</span> : null}
      {meta.length > 0 ? (
        <span className="bio-editorial-caption-meta">{meta.join(" · ")}</span>
      ) : null}
    </figcaption>
  );
}
