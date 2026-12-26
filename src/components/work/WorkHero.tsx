import type { Ref } from "react";
import { cn } from "@/lib/utils";
import { WorkHeading } from "./WorkHeading";

export interface WorkHeroProps {
  headingRef?: Ref<HTMLHeadingElement>;
  headingId?: string;
  headingAs?: "h1" | "h3";
  heading: string;
  className?: string;
}

/**
 * Minimal Dennis Snellenberg-inspired Work page header with generous vertical air
 * and zero marketing filler (Prompt 16 Sections 3, 5–7).
 */
export function WorkHero({
  headingRef,
  headingId,
  headingAs = "h1",
  heading,
  className,
}: WorkHeroProps) {
  return (
    <header className={cn("work-hero", className)}>
      <WorkHeading ref={headingRef} id={headingId} as={headingAs} heading={heading} />
    </header>
  );
}
