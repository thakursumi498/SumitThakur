import type { Ref } from "react";
import { cn } from "@/lib/utils";

export interface IntroductionDescriptionProps {
  ref?: Ref<HTMLParagraphElement>;
  description: string;
  className?: string;
}

/**
 * Concise editorial supporting paragraph complementing the oversized introduction statement
 * (Prompt 14 Sections 5 & 10). Keeps comfortable reading measure and accessible contrast on `#FFFFFF`.
 */
export function IntroductionDescription({
  ref,
  description,
  className,
}: IntroductionDescriptionProps) {
  return (
    <p ref={ref} data-intro-description="" className={cn("intro-description", className)}>
      {description}
    </p>
  );
}
