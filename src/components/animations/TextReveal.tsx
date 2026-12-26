"use client";

import { SplitTextReveal, type SplitTextRevealProps } from "./SplitTextReveal";
import { cn } from "@/lib/utils";

export interface TextRevealProps extends Omit<SplitTextRevealProps, "as"> {
  as?: "h1" | "h2" | "h3" | "h4" | "p" | "div";
}

/**
 * Editorial text reveal preset wrapping SplitTextReveal with masked line-by-line defaults.
 * Preserves exact heading semantics (h1–h4 / p) and single-node screen-reader clarity.
 */
export function TextReveal({
  as = "p",
  splitBy = "lines",
  masked = true,
  className,
  ...rest
}: TextRevealProps) {
  return (
    <SplitTextReveal
      as={as}
      splitBy={splitBy}
      masked={masked}
      className={cn(className)}
      {...rest}
    />
  );
}
