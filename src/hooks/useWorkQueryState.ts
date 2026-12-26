"use client";

import { useCallback, useEffect } from "react";
import { isValidWorkCategoryId, isValidWorkViewMode, workConfig } from "@/config/work";
import type { WorkCategoryDefinition, WorkCategoryId, WorkViewMode } from "@/types";

export interface ParsedWorkQueryState {
  category: WorkCategoryId;
  view: WorkViewMode | null;
  hasExplicitCategory: boolean;
  hasExplicitView: boolean;
}

export function parseWorkQueryFromSearch(
  search: string,
  categories: readonly WorkCategoryDefinition[] = workConfig.categories
): ParsedWorkQueryState {
  const params = new URLSearchParams(search);
  const rawCategory = params.get("category");
  const rawView = params.get("view");

  const validCategory = isValidWorkCategoryId(rawCategory, categories)
    ? rawCategory
    : workConfig.work.defaultCategory;
  const validView = isValidWorkViewMode(rawView) ? rawView : null;

  return {
    category: validCategory,
    view: validView,
    hasExplicitCategory: Boolean(rawCategory),
    hasExplicitView: validView !== null,
  };
}

export interface UseWorkQueryStateOptions {
  enabled?: boolean;
  categories?: readonly WorkCategoryDefinition[];
  onExternalStateChange: (next: ParsedWorkQueryState) => void;
}

/**
 * Shareable URL query parameter synchronization for `/work` (`?category=...&view=...`)
 * (Prompt 16 Section 15).
 *
 * - Preserves all unrelated query parameters (e.g. UTM tags).
 * - Preserves Next.js App Router `window.history.state` (`__NA`) so Browser Back/Forward
 *   across both filtered URLs and `/work/[slug]` works cleanly without full page transitions
 *   or scroll jumps.
 * - Category selections push a history entry; view switches update via `replaceState` so
 *   toggling List/Grid never clutters Back navigation.
 */
export function useWorkQueryState({
  enabled = true,
  categories = workConfig.categories,
  onExternalStateChange,
}: UseWorkQueryStateOptions) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined") {
      return;
    }

    const handlePopState = () => {
      onExternalStateChange(parseWorkQueryFromSearch(window.location.search, categories));
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [enabled, categories, onExternalStateChange]);

  const syncQuery = useCallback(
    (
      next: { category: WorkCategoryId; view?: WorkViewMode | null },
      mode: "push" | "replace" = "push"
    ) => {
      if (!enabled || typeof window === "undefined") {
        return;
      }

      const url = new URL(window.location.href);

      if (next.category === workConfig.work.defaultCategory) {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", next.category);
      }

      if (next.view !== undefined) {
        if (next.view === null) {
          url.searchParams.delete("view");
        } else {
          url.searchParams.set("view", next.view);
        }
      }

      const nextRelative = `${url.pathname}${url.search}${url.hash}`;
      const currentRelative = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (nextRelative === currentRelative) {
        return;
      }

      if (mode === "push") {
        window.history.pushState(window.history.state, "", nextRelative);
      } else {
        window.history.replaceState(window.history.state, "", nextRelative);
      }
    },
    [enabled]
  );

  return { syncQuery };
}
