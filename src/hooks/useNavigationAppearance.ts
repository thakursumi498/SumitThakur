"use client";

import { useEffect } from "react";
import { useNavigationContext } from "@/components/navigation/NavigationProvider";
import type { NavigationAppearance } from "@/types/navigation";

/**
 * Reads current contextual navigation appearance and optionally sets an explicit
 * page/section override (`dark` | `light` | `grey-hero`) with automatic cleanup on unmount.
 */
export function useNavigationAppearance(override?: NavigationAppearance): NavigationAppearance {
  const { appearance, setAppearanceOverride } = useNavigationContext();

  useEffect(() => {
    if (!override) return;
    setAppearanceOverride(override);
    return () => {
      setAppearanceOverride(null);
    };
  }, [override, setAppearanceOverride]);

  return override ?? appearance;
}
