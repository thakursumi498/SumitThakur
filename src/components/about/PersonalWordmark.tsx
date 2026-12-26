import { personalProfile } from "@/config/profile";
import { cn } from "@/lib/utils";

export interface PersonalWordmarkProps {
  text?: string;
  /** Hide from assistive technology when owner's name already appears in surrounding prose */
  decorative?: boolean;
  className?: string;
}

/**
 * Minimal typographic personal wordmark fallback (Prompt 21 Section 34).
 * Uses the established DM Sans typeface with a subtle hairline and Electric Blue dot —
 * explicitly distinct from an authentic handwritten signature and zero extra font downloads.
 */
export function PersonalWordmark({
  text = personalProfile.displayName,
  decorative = true,
  className,
}: PersonalWordmarkProps) {
  return (
    <span
      data-personal-wordmark=""
      aria-hidden={decorative ? "true" : undefined}
      className={cn("about-wordmark", className)}
    >
      <span aria-hidden="true" className="about-wordmark-rule" />
      <span className="about-wordmark-name">{text}</span>
      <span aria-hidden="true" className="about-wordmark-dot" />
    </span>
  );
}
