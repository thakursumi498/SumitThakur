import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SpaceToken } from "./Stack";

export interface InlineProps {
  children: ReactNode;
  as?: ElementType;
  gap?: SpaceToken;
  align?: "start" | "center" | "end" | "baseline" | "stretch";
  justify?: "start" | "center" | "end" | "between";
  wrap?: boolean;
  className?: string;
}

const gapClassMap: Record<SpaceToken, string> = {
  none: "gap-0",
  "2xs": "gap-[var(--space-2xs)]",
  xs: "gap-[var(--space-xs)]",
  sm: "gap-[var(--space-sm)]",
  md: "gap-[var(--space-md)]",
  lg: "gap-[var(--space-lg)]",
  xl: "gap-[var(--space-xl)]",
  "2xl": "gap-[var(--space-2xl)]",
  "3xl": "gap-[var(--space-3xl)]",
};

const alignClassMap = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  baseline: "items-baseline",
  stretch: "items-stretch",
} as const;

const justifyClassMap = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
} as const;

export function Inline({
  children,
  as: Component = "div",
  gap = "sm",
  align = "center",
  justify = "start",
  wrap = true,
  className,
}: InlineProps) {
  return (
    <Component
      className={cn(
        "flex",
        wrap ? "flex-wrap" : "flex-nowrap",
        gapClassMap[gap],
        alignClassMap[align],
        justifyClassMap[justify],
        className
      )}
    >
      {children}
    </Component>
  );
}
