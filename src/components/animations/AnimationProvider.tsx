"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  bindGlobalAnimationLifecycle,
  ensureGsapRegistered,
  getActiveScrollLocks,
  getPreloaderRuntimeSnapshot,
  isScrollLocked,
  refreshScrollTrigger,
  subscribePreloaderRuntimeSnapshot,
  subscribeScrollLock,
  type AnimationContextValue,
} from "@/lib/animations";
import { useDeviceCapabilities } from "@/hooks/useDeviceCapabilities";
import { MotionProvider } from "./MotionProvider";
import { SmoothScrollProvider } from "./SmoothScrollProvider";

const defaultCapabilities = {
  hasFinePointer: true,
  hasCoarsePointer: false,
  canHover: true,
  isTouchDevice: false,
  isReducedMotion: false,
  isMobile: false,
  isTablet: false,
  isDesktop: true,
  motionProfile: "full" as const,
};

const AnimationContext = createContext<AnimationContextValue>({
  isReady: false,
  motionProfile: "full",
  capabilities: defaultCapabilities,
  isReducedMotion: false,
  smoothScrollEnabled: false,
  isScrollLocked: false,
  activeScrollLockCount: 0,
  preloaderState: "idle",
  isPreloaderComplete: false,
  refreshAnimations: () => {},
});

const emptySubscribe = () => () => {};

export interface AnimationProviderProps {
  children: ReactNode;
}

/**
 * Global animation coordinator composing MotionProvider and SmoothScrollProvider.
 *
 * Exposes stable motion preferences, device capability profile, scroll-lock status,
 * and lifecycle refresh control without re-rendering on scroll or animation frames.
 */
export function AnimationProvider({ children }: AnimationProviderProps) {
  const capabilities = useDeviceCapabilities();

  const isClientHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const locked = useSyncExternalStore(
    subscribeScrollLock,
    () => isScrollLocked(),
    () => false
  );

  const activeScrollLockCount = useSyncExternalStore(
    subscribeScrollLock,
    () => getActiveScrollLocks().length,
    () => 0
  );

  const preloaderState = useSyncExternalStore(
    subscribePreloaderRuntimeSnapshot,
    () => getPreloaderRuntimeSnapshot().state,
    () => "idle" as const
  );

  const isPreloaderComplete = useSyncExternalStore(
    subscribePreloaderRuntimeSnapshot,
    () => getPreloaderRuntimeSnapshot().isComplete,
    () => false
  );

  useEffect(() => {
    ensureGsapRegistered();
    const cleanupLifecycle = bindGlobalAnimationLifecycle(180);
    return () => {
      cleanupLifecycle();
    };
  }, []);

  const refreshAnimations = useCallback(() => {
    refreshScrollTrigger();
  }, []);

  const value = useMemo<AnimationContextValue>(
    () => ({
      isReady: isClientHydrated,
      motionProfile: capabilities.motionProfile,
      capabilities,
      isReducedMotion: capabilities.isReducedMotion,
      smoothScrollEnabled: !capabilities.isReducedMotion,
      isScrollLocked: locked,
      activeScrollLockCount,
      preloaderState,
      isPreloaderComplete,
      refreshAnimations,
    }),
    [
      isClientHydrated,
      capabilities,
      locked,
      activeScrollLockCount,
      preloaderState,
      isPreloaderComplete,
      refreshAnimations,
    ]
  );

  return (
    <AnimationContext.Provider value={value}>
      <MotionProvider>
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </MotionProvider>
    </AnimationContext.Provider>
  );
}

export function useAnimationContext(): AnimationContextValue {
  return useContext(AnimationContext);
}
