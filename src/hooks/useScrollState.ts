"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import {
  getScrollSnapshot,
  subscribeScrollSelector,
  subscribeScrollSnapshot,
  type ScrollSnapshot,
} from "@/lib/animations";

const SSR_SCROLL_SNAPSHOT: ScrollSnapshot = {
  scrollY: 0,
  targetScroll: 0,
  limit: 0,
  progress: 0,
  velocity: 0,
  smoothedVelocity: 0,
  normalizedVelocity: 0,
  direction: "idle",
  isScrolling: false,
  isSmooth: false,
  isLocked: false,
  motionProfile: "full",
};

/**
 * Subscribe to a discrete slice of scroll state (e.g. `s => s.isScrolling`,
 * `s => s.isLocked`, `s => s.isSmooth`) with React re-renders ONLY when that
 * exact slice changes — never on every scroll frame.
 */
export function useScrollSelector<T>(selector: (snapshot: ScrollSnapshot) => T): T {
  const selectorRef = useRef(selector);
  useEffect(() => {
    selectorRef.current = selector;
  }, [selector]);

  return useSyncExternalStore(
    (onStoreChange) =>
      subscribeScrollSelector(
        (snapshot) => selectorRef.current(snapshot),
        () => onStoreChange()
      ),
    () => selectorRef.current(getScrollSnapshot()),
    () => selector(SSR_SCROLL_SNAPSHOT)
  );
}

/**
 * Zero-render imperative scroll listener for components that update DOM nodes
 * directly via refs or GSAP (`gsap.set`) on scroll ticks.
 */
export function useScrollSubscription(callback: (snapshot: ScrollSnapshot) => void): void {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    callbackRef.current(getScrollSnapshot());
    return subscribeScrollSnapshot((snapshot) => {
      callbackRef.current(snapshot);
    });
  }, []);
}
