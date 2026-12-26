"use client";

import { useCursorContext } from "@/components/interactions/CursorProvider";
import type { CursorContextValue } from "@/types/interactions";

/**
 * Access global contextual cursor modes, labels, suppression status, and tuning controls.
 */
export function useCursor(): CursorContextValue {
  return useCursorContext();
}
