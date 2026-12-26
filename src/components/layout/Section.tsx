import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { SurfaceTone } from "@/types";

export type SectionSpacing = "none" | "sm" | "md" | "lg" | "xl";

export interface SectionProps {
  children: ReactNode;
  as?: ElementType;
  surface?: SurfaceTone;
  spacing?: SectionSpacing;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
}

const spacingClassMap: Record<SectionSpacing, string> = {
  none: "",
  sm: "section-pad-sm",
  md: "section-pad-md",
  lg: "section-pad-lg",
  xl: "section-pad-xl",
};

export function Section({
  children,
  as: Component = "section",
  surface = "dark",
  spacing = "md",
  id,
  className,
  ...rest
}: SectionProps) {
  return (
    <Component
      id={id}
      data-surface={surface}
      className={cn("section-surface", spacingClassMap[spacing], className)}
      {...rest}
    >
      {children}
    </Component>
  );
}
