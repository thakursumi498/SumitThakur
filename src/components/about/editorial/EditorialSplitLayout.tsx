import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EditorialSplitLayoutProps {
  direction: "text-left" | "image-left";
  prose: ReactNode;
  media: ReactNode;
  className?: string;
}

/**
 * Variants B & C — Asymmetrical editorial split layout (Prompt 22 Section 16).
 * Preserves matching DOM & visual reading order across breakpoints.
 */
export function EditorialSplitLayout({
  direction,
  prose,
  media,
  className,
}: EditorialSplitLayoutProps) {
  return (
    <div
      data-editorial-layout={direction}
      data-direction={direction}
      className={cn("bio-split-layout", className)}
    >
      {direction === "image-left" ? (
        <>
          <div>{media}</div>
          <div className="bio-prose">{prose}</div>
        </>
      ) : (
        <>
          <div className="bio-prose">{prose}</div>
          <div>{media}</div>
        </>
      )}
    </div>
  );
}
