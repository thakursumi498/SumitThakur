"use client";

import { usePreloaderContext } from "@/components/animations/preloader";
import type { PreloaderContextValue } from "@/types/preloader";

/**
 * Access preloader state machine, handoff subscription (`onPreloaderComplete`),
 * session status, and controlled replay/skip actions.
 */
export function usePreloader(): PreloaderContextValue {
  return usePreloaderContext();
}
