"use client";

import { useEffect, useRef } from "react";
import { getPointerSnapshot, subscribePointerSnapshot } from "@/lib/animations";
import type { PointerSnapshot } from "@/types/interactions";

export interface UsePointerPositionOptions {
  /** Optional imperative listener invoked on pointer moves without causing React re-renders. */
  onChange?: (snapshot: PointerSnapshot) => void;
  disabled?: boolean;
}

/**
 * Zero-render ref-first global pointer position & velocity hook.
 */
export function usePointerPosition(options: UsePointerPositionOptions = {}) {
  const { onChange, disabled = false } = options;
  const pointerRef = useRef<PointerSnapshot>(getPointerSnapshot());
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (disabled) return;
    return subscribePointerSnapshot((next) => {
      pointerRef.current = next;
      onChangeRef.current?.(next);
    });
  }, [disabled]);

  return pointerRef;
}
