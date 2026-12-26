"use client";

import { useNavigationContext } from "@/components/navigation/NavigationProvider";

/**
 * Returns hysteresis-stabilized floating menu visibility state without per-frame re-renders.
 */
export function useNavigationVisibility(): boolean {
  const { isFloatingVisible } = useNavigationContext();
  return isFloatingVisible;
}
