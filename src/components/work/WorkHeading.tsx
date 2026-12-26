import type { Ref } from "react";
import { cn } from "@/lib/utils";

export interface WorkHeadingProps {
  ref?: Ref<HTMLHeadingElement>;
  id?: string;
  as?: "h1" | "h3";
  heading: string;
  className?: string;
}

/**
 * Oversized editorial Work page heading (Prompt 16 Sections 5–6).
 * Uses natural responsive wrapping with zero hardcoded `<br>` breaks.
 */
export function WorkHeading({
  ref,
  id,
  as: HeadingTag = "h1",
  heading,
  className,
}: WorkHeadingProps) {
  return (
    <HeadingTag ref={ref} id={id} data-work-heading="" className={cn("work-heading", className)}>
      {heading}
    </HeadingTag>
  );
}
