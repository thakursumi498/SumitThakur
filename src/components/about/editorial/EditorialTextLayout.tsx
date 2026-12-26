import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EditorialTextLayoutProps {
  children: ReactNode;
  className?: string;
}

/** Variant A — Text-led editorial chapter prose layout. */
export function EditorialTextLayout({ children, className }: EditorialTextLayoutProps) {
  return (
    <div data-editorial-layout="text-led" className={cn("bio-prose", className)}>
      {children}
    </div>
  );
}
