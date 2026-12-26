"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export interface NavigationBackdropProps {
  onDismiss: () => void;
  className?: string;
}

/**
 * Restrained dark backdrop scrim behind the curved navigation drawer.
 * Clicking dismisses the menu cleanly without glassmorphism blur bloat.
 */
export const NavigationBackdrop = forwardRef<HTMLDivElement, NavigationBackdropProps>(
  function NavigationBackdrop({ onDismiss, className }, ref) {
    return (
      <div
        ref={ref}
        aria-hidden="true"
        data-nav-backdrop=""
        onClick={onDismiss}
        className={cn("nav-backdrop", className)}
      />
    );
  }
);
