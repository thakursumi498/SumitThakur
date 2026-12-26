"use client";

import { useCallback, useEffect, useId, useSyncExternalStore } from "react";
import {
  getActiveScrollLocks,
  isScrollLocked,
  lockScroll,
  subscribeScrollLock,
  unlockScroll,
  type ScrollLockOptions,
} from "@/lib/animations";

export interface UseScrollLockResult {
  token: string;
  isLocked: boolean;
  isOwnLockActive: boolean;
  lockCount: number;
  lock: () => void;
  unlock: () => void;
  toggle: () => void;
}

/**
 * Token-based scroll lock hook with automatic unmount cleanup so overlays,
 * drawers, or modals can never leave document scrolling permanently stuck.
 */
export function useScrollLock(
  customToken?: string,
  options?: ScrollLockOptions
): UseScrollLockResult {
  const reactId = useId();
  const token = customToken ?? `scroll-lock-${reactId}`;
  const persistAcrossRouteChange = options?.persistAcrossRouteChange ?? false;

  const lockCount = useSyncExternalStore(
    subscribeScrollLock,
    () => getActiveScrollLocks().length,
    () => 0
  );

  const isLocked = useSyncExternalStore(
    subscribeScrollLock,
    () => isScrollLocked(),
    () => false
  );

  const isOwnLockActive = useSyncExternalStore(
    subscribeScrollLock,
    () => getActiveScrollLocks().includes(token),
    () => false
  );

  const lock = useCallback(() => {
    lockScroll(token, { persistAcrossRouteChange });
  }, [token, persistAcrossRouteChange]);

  const unlock = useCallback(() => {
    unlockScroll(token);
  }, [token]);

  const toggle = useCallback(() => {
    if (getActiveScrollLocks().includes(token)) {
      unlockScroll(token);
    } else {
      lockScroll(token, { persistAcrossRouteChange });
    }
  }, [token, persistAcrossRouteChange]);

  useEffect(() => {
    return () => {
      unlockScroll(token);
    };
  }, [token]);

  return {
    token,
    isLocked,
    isOwnLockActive,
    lockCount,
    lock,
    unlock,
    toggle,
  };
}
