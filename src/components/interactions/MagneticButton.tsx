"use client";

import type { ReactNode } from "react";
import type { MagneticPresetName } from "@/types/interactions";
import { Magnetic } from "./Magnetic";

export interface MagneticButtonProps {
  children: ReactNode;
  preset?: MagneticPresetName;
  strength?: number;
  innerStrength?: number;
  maxOffsetPx?: number;
  disabled?: boolean;
  className?: string;
}

/**
 * Production GSAP magnetic wrapper for CircularButton, Button, IconButton, and nav triggers.
 * Replaces the Prompt 03 static placeholder seamlessly across all existing call sites.
 */
export function MagneticButton({
  children,
  preset = "strong",
  strength,
  innerStrength,
  maxOffsetPx,
  disabled = false,
  className,
}: MagneticButtonProps) {
  return (
    <Magnetic
      preset={preset}
      strength={strength}
      innerStrength={innerStrength}
      maxOffsetPx={maxOffsetPx}
      disabled={disabled}
      className={className}
    >
      {children}
    </Magnetic>
  );
}
