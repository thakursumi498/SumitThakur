import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ContainerSize = "default" | "content" | "editorial" | "wide" | "reading";

export interface ContainerProps {
  children: ReactNode;
  as?: ElementType;
  size?: ContainerSize;
  /** Prompt 01 compatibility alias for size */
  width?: "default" | "wide" | "reading";
  className?: string;
}

const sizeClassMap: Record<ContainerSize, string> = {
  default: "layout-container--default",
  content: "layout-container--content",
  editorial: "layout-container--editorial",
  reading: "layout-container--editorial",
  wide: "layout-container--wide",
};

export function Container({
  children,
  as: Component = "div",
  size,
  width,
  className,
}: ContainerProps) {
  const resolvedSize: ContainerSize = size ?? width ?? "default";

  return (
    <Component className={cn("layout-container", sizeClassMap[resolvedSize], className)}>
      {children}
    </Component>
  );
}
