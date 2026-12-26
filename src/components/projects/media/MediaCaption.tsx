import { cn } from "@/lib/utils";

export interface MediaCaptionProps {
  caption?: string;
  /** Editorial media number, e.g. `01` */
  number?: string;
  /** Verified descriptive label, e.g. `Desktop interface` */
  label?: string;
  className?: string;
}

/**
 * Editorial figcaption (12–14px, muted). Renders nothing when no verified caption copy exists
 * so decorative captions never repeat information.
 */
export function MediaCaption({ caption, number, label, className }: MediaCaptionProps) {
  if (!caption && !label) return null;

  return (
    <figcaption className={cn("pm-caption", className)}>
      {number ? <span className="pm-caption-number">{number}</span> : null}
      {number && label ? <span aria-hidden="true">—</span> : null}
      {label ? <span>{label}</span> : null}
      {caption ? <span>{caption}</span> : null}
    </figcaption>
  );
}
