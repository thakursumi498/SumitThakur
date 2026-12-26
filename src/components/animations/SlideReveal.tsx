"use client";

import { Reveal, type RevealProps } from "./Reveal";

export interface SlideRevealProps extends Omit<RevealProps, "variant"> {
  direction?: "up" | "down" | "left" | "right";
  masked?: boolean;
}

const directionVariantMap = {
  up: "slide-up",
  down: "slide-down",
  left: "slide-left",
  right: "slide-right",
} as const;

export function SlideReveal({ direction = "up", masked = false, ...rest }: SlideRevealProps) {
  const variant = masked && direction === "up" ? "mask" : directionVariantMap[direction];
  return <Reveal {...rest} variant={variant} />;
}
