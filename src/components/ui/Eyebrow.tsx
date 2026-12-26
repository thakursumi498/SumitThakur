import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EyebrowProps {
  children: ReactNode;
  index?: string;
  as?: ElementType;
  className?: string;
}

export function Eyebrow({ children, index, as: Component = "p", className }: EyebrowProps) {
  return (
    <Component
      className={cn(
        "type-meta inline-flex items-center gap-3 text-[var(--color-text-secondary)]",
        className
      )}
    >
      {index ? <span className="text-[var(--color-accent-text)] tabular-nums">{index}</span> : null}
      <span>{children}</span>
    </Component>
  );
}
