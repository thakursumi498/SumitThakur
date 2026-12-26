import type { CSSProperties, ReactNode } from "react";
import { scrollChoreographyConfig } from "@/lib/motion/scroll-config";
import { cn } from "@/lib/utils";

export interface StickySectionProps {
  /** Content pinned cleanly with native CSS `position: sticky` on desktop (`>= 1024px`) */
  stickyContent: ReactNode;
  /** Scrollable editorial narrative, capabilities, or showcase items */
  children: ReactNode;
  /** Which side stays sticky on desktop (default: "left") */
  stickySide?: "left" | "right";
  /** Desktop 12-column span allocated to sticky column */
  stickySpan?: 4 | 5 | 6;
  /** CSS top offset accounting for fixed navigation / safe breathing room */
  stickyTopOffset?: string;
  /** Constrain sticky column height so it never exceeds available viewport height (Section 12) */
  constrainViewportHeight?: boolean;
  id?: string;
  className?: string;
  stickyClassName?: string;
  contentClassName?: string;
}

const SPAN_CLASSES: Record<4 | 5 | 6, { sticky: string; content: string }> = {
  4: { sticky: "lg:col-span-4", content: "lg:col-span-8" },
  5: { sticky: "lg:col-span-5", content: "lg:col-span-7" },
  6: { sticky: "lg:col-span-6", content: "lg:col-span-6" },
};

/**
 * Refined native CSS `position: sticky` editorial composition (Phase 8.3 Section 12).
 *
 * Avoids unnecessary ScrollTrigger pin spacers, respects centralized `stickySectionsEnabled`,
 * guards against oversized sticky regions exceeding the viewport, and stacks naturally in
 * logical reading order on tablet and mobile viewports.
 */
export function StickySection({
  stickyContent,
  children,
  stickySide = "left",
  stickySpan = 5,
  stickyTopOffset = "6.5rem",
  constrainViewportHeight = true,
  id,
  className,
  stickyClassName,
  contentClassName,
}: StickySectionProps) {
  const spans = SPAN_CLASSES[stickySpan];
  const isStickyEnabled =
    scrollChoreographyConfig.enabled && scrollChoreographyConfig.stickySectionsEnabled;

  const stickyStyle: CSSProperties | undefined = isStickyEnabled
    ? {
        top: stickyTopOffset,
        ...(constrainViewportHeight
          ? { maxHeight: `calc(100dvh - ${stickyTopOffset} - 1.5rem)` }
          : {}),
      }
    : undefined;

  return (
    <div
      id={id}
      data-sticky-section={isStickyEnabled ? stickySide : "disabled"}
      className={cn(
        "grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-[var(--grid-gutter)]",
        className
      )}
    >
      <div
        className={cn(
          spans.sticky,
          stickySide === "right" ? "lg:order-2" : "lg:order-1",
          isStickyEnabled && "lg:sticky",
          stickyClassName
        )}
        style={stickyStyle}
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
