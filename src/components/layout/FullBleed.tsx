import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SurfaceTone } from "@/types";

export interface FullBleedProps {
  children: ReactNode;
  as?: ElementType;
  surface?: SurfaceTone;
  /** Enable ONLY for intentionally overflowing elements such as horizontal marquees. */
  clipOverflow?: boolean;
  className?: string;
}

export function FullBleed({
  children,
  as: Component = "div",
  surface,
  clipOverflow = false,
  className,
}: FullBleedProps) {
  return (
    <Component
      data-surface={surface}
      className={cn(
        "full-bleed",
        surface ? "section-surface" : undefined,
        clipOverflow ? "full-bleed--clipped" : undefined,
        className
      )}
    >
      {children}
    </Component>
  );
}
