import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type SpaceToken = "none" | "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

export interface StackProps {
  children: ReactNode;
  as?: ElementType;
  gap?: SpaceToken;
  align?: "start" | "center" | "end" | "stretch";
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
  stretch: "items-stretch",
} as const;

export function Stack({
  children,
  as: Component = "div",
  gap = "md",
  align = "stretch",
  className,
}: StackProps) {
  return (
    <Component className={cn("flex flex-col", gapClassMap[gap], alignClassMap[align], className)}>
      {children}
    </Component>
  );
}
