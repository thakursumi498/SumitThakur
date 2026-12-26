"use client";

import { useCallback, useEffect, useState } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { isValidWorkViewMode, WORK_VIEW_STORAGE_KEY, workConfig } from "@/config/work";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import type { WorkViewMode } from "@/types";

export interface UseWorkViewOptions {
  initialView?: WorkViewMode;
  enablePersistence?: boolean;
  /** Explicit URL override read during client hydration (takes top priority) */
  urlViewOverride?: WorkViewMode | null;
}

export interface UseWorkViewResult {
  /** Initial URL and saved preference have been applied. */
  isViewReady: boolean;
  /** User/preference selected view mode */
  viewMode: WorkViewMode;
  /** Effective rendered view mode accounting for mobile (< 768px) gallery safety */
  effectiveViewMode: WorkViewMode;
  /** True when viewport & capability support both List and Grid options meaningfully */
  canSwitchView: boolean;
  /** True when desktop fine-pointer hover preview is eligible in List view */
  supportsListHoverPreview: boolean;
  setViewMode: (next: WorkViewMode) => void;
  applyExternalView: (next: WorkViewMode | null) => void;
}

function readSavedViewPreference(): WorkViewMode | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(WORK_VIEW_STORAGE_KEY);
    return isValidWorkViewMode(raw) ? raw : null;
  } catch {
    return null;
  }
}

function persistViewPreference(mode: WorkViewMode): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WORK_VIEW_STORAGE_KEY, mode);
  } catch {
    // Ignore restricted storage environments cleanly
  }
}

/**
 * Manages `/work` List <-> Grid view state with strict SSR hydration safety & priority order
 * (Prompt 16 Sections 14, 16, 17, 31, 36, 38):
 * 1. Explicit valid URL `?view=` query parameter.
 * 2. Valid saved `localStorage` preference (`st-work-view-preference`).
 * 3. Device-appropriate default (`list` on fine-pointer desktop >= 1024px; `grid` on tablet/touch/mobile).
 */
export function useWorkView({
  initialView = workConfig.work.defaultDesktopView,
  enablePersistence = workConfig.work.enableViewPersistence,
}: UseWorkViewOptions = {}): UseWorkViewResult {
  const { capabilities, isReducedMotion } = useAnimationContext();
  const isTabletOrUp = useMediaQuery("(min-width: 48rem)", true);
  const isDesktopWidth = useMediaQuery("(min-width: 64rem)", true);

  const [viewMode, setViewModeState] = useState<WorkViewMode>(initialView);
  const [isViewReady, setIsViewReady] = useState(false);
  const [hasUserChosen, setHasUserChosen] = useState(false);

  const isFineDesktop = capabilities.hasFinePointer && capabilities.canHover && isDesktopWidth;

  // Resolve initial saved preference / device default once client mounts (hydration-safe)
  useEffect(() => {
    if (hasUserChosen || typeof window === "undefined") {
      return;
    }

    const urlView = new URLSearchParams(window.location.search).get("view");
    const savedView = isValidWorkViewMode(urlView)
      ? urlView
      : enablePersistence
        ? readSavedViewPreference()
        : null;
    const deviceDefault: WorkViewMode = window.matchMedia(
      "(min-width: 64rem) and (hover: hover) and (pointer: fine)"
    ).matches
      ? workConfig.work.defaultDesktopView
      : workConfig.work.defaultMobileView;

    queueMicrotask(() => {
      setViewModeState(savedView ?? deviceDefault);
      setIsViewReady(true);
    });
  }, [enablePersistence, hasUserChosen]);

  const setViewMode = useCallback(
    (next: WorkViewMode) => {
      setHasUserChosen(true);
      setViewModeState(next);
      setIsViewReady(true);
      if (enablePersistence) {
        persistViewPreference(next);
      }
    },
    [enablePersistence]
  );

  const applyExternalView = useCallback((next: WorkViewMode | null) => {
    if (next) {
      setHasUserChosen(true);
      setViewModeState(next);
      setIsViewReady(true);
    }
  }, []);

  // On narrow mobile (< 768px), always present single-column visible thumbnail gallery
  const effectiveViewMode: WorkViewMode = isTabletOrUp ? viewMode : "grid";
  const canSwitchView = isTabletOrUp;
  const supportsListHoverPreview =
    effectiveViewMode === "list" && isFineDesktop && !isReducedMotion;

  return {
    isViewReady,
    viewMode,
    effectiveViewMode,
    canSwitchView,
    supportsListHoverPreview,
    setViewMode,
    applyExternalView,
  };
}
