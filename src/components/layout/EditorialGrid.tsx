import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EditorialGridProps {
  children: ReactNode;
  as?: ElementType;
  density?: "default" | "tight" | "spacious";
  align?: "start" | "center" | "end" | "stretch" | "baseline";
  className?: string;
}

const densityClassMap = {
  default: "",
  tight: "editorial-grid--tight",
  spacious: "editorial-grid--spacious",
} as const;

const alignClassMap = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
} as const;

export function EditorialGrid({
  children,
  as: Component = "div",
  density = "default",
  align = "stretch",
  className,
}: EditorialGridProps) {
  return (
    <Component
      className={cn("editorial-grid", densityClassMap[density], alignClassMap[align], className)}
    >
      {children}
    </Component>
  );
}
