import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SectionDividerProps {
  tone?: "default" | "subtle";
  /** Optional intersecting element (e.g. circular CTA or wireframe globe) aligned along the hairline. */
  accentSlot?: ReactNode;
  className?: string;
}

export function SectionDivider({ tone = "default", accentSlot, className }: SectionDividerProps) {
  const lineColor =
    tone === "subtle" ? "bg-[var(--color-border-subtle)]" : "bg-[var(--color-border)]";

  if (!accentSlot) {
    return (
      <div
        role="separator"
        aria-orientation="horizontal"
        className={cn("h-px w-full", lineColor, className)}
      />
    );
  }

  return (
    <div className={cn("relative flex w-full items-center justify-end", className)}>
      <div
        role="separator"
        aria-orientation="horizontal"
        className={cn("absolute inset-x-0 top-1/2 h-px -translate-y-1/2", lineColor)}
      />
      <div className="relative z-10 mr-4 shrink-0 md:mr-12 lg:mr-20">{accentSlot}</div>
    </div>
  );
}
