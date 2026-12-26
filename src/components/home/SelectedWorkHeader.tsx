import type { Ref } from "react";
import { cn } from "@/lib/utils";

export interface SelectedWorkHeaderProps {
  ref?: Ref<HTMLDivElement>;
  id?: string;
  label: string;
  as?: "h2" | "h3";
  className?: string;
}

/**
 * Restrained Dennis Snellenberg-inspired section eyebrow (`RECENT WORK`)
 * positioned cleanly above the first project row divider (Prompt 15 Section 6).
 */
export function SelectedWorkHeader({
  ref,
  id,
  label,
  as: HeadingTag = "h2",
  className,
}: SelectedWorkHeaderProps) {
  return (
    <div ref={ref} data-selected-work-header="" className={cn("selected-work-header", className)}>
      <HeadingTag id={id} className="selected-work-eyebrow">
        {label}
      </HeadingTag>
    </div>
  );
}
