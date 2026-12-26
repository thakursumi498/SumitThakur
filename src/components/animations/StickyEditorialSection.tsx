import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface StickyEditorialSectionProps {
  /** Content that remains pinned via native CSS `position: sticky` on desktop (`>= 1024px`) */
  stickyContent: ReactNode;
  /** Scrolling editorial narrative, screenshots, or milestones paired alongside the sticky column */
  children: ReactNode;
  /** Which side holds the sticky column on desktop (default: "left") */
  stickySide?: "left" | "right";
  /** Desktop column proportion out of 12 columns for the sticky column (default: 5) */
  stickySpan?: 4 | 5 | 6;
  /** CSS top offset for sticky positioning, accounting for fixed/floating navigation */
  stickyTopOffset?: string;
  /** Optional ARIA label or id for anchor navigation */
  id?: string;
  className?: string;
  stickyClassName?: string;
  contentClassName?: string;
}

const stickySpanClasses: Record<4 | 5 | 6, { sticky: string; content: string }> = {
  4: { sticky: "lg:col-span-4", content: "lg:col-span-8" },
  5: { sticky: "lg:col-span-5", content: "lg:col-span-7" },
  6: { sticky: "lg:col-span-6", content: "lg:col-span-6" },
};

/**
 * Reusable sticky editorial storytelling layout (Prompt 07 Section 16).
 *
 * Uses native CSS `position: sticky` on desktop (`>= 1024px`) rather than ScrollTrigger
 * pinning — avoiding artificial pin spacers, scroll hijacking, and mobile scroll breaks.
 * Stacks naturally in normal document flow on mobile and tablet viewports.
 */
export function StickyEditorialSection({
  stickyContent,
  children,
  stickySide = "left",
  stickySpan = 5,
  stickyTopOffset = "6rem",
  id,
  className,
  stickyClassName,
  contentClassName,
}: StickyEditorialSectionProps) {
  const spans = stickySpanClasses[stickySpan];

  return (
    <div
      id={id}
      data-sticky-editorial={stickySide}
      className={cn(
        "grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-[var(--grid-gutter)]",
        className
      )}
    >
      <div
        className={cn(
          spans.sticky,
          stickySide === "right" ? "lg:order-2" : "lg:order-1",
          "lg:sticky",
          stickyClassName
        )}
        style={{ top: stickyTopOffset }}
      >
        {stickyContent}
      </div>

      <div
        className={cn(
          spans.content,
          stickySide === "right" ? "lg:order-1" : "lg:order-2",
          contentClassName
        )}
      >
        {children}
      </div>
    </div>
  );
}
