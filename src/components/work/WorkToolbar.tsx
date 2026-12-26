"use client";

import type { Ref } from "react";
import type { WorkCategoryId, WorkCategoryWithCount, WorkViewMode } from "@/types";
import { cn } from "@/lib/utils";
import { ProjectFilters } from "./ProjectFilters";
import { ProjectViewSwitcher } from "./ProjectViewSwitcher";

export interface WorkToolbarProps {
  ref?: Ref<HTMLDivElement>;
  categories: readonly WorkCategoryWithCount[];
  activeCategory: WorkCategoryId;
  activeView: WorkViewMode;
  showCounts?: boolean;
  showViewSwitcher?: boolean;
  disableMotion?: boolean;
  onSelectCategory: (categoryId: WorkCategoryId) => void;
  onSelectView: (mode: WorkViewMode) => void;
  className?: string;
}

/**
 * Shared horizontal Work control row pairing category filter pills (left)
 * with circular List/Grid layout toggles (right) (Prompt 16 Section 17).
 */
export function WorkToolbar({
  ref,
  categories,
  activeCategory,
  activeView,
  showCounts = true,
  showViewSwitcher = true,
  disableMotion = false,
  onSelectCategory,
  onSelectView,
  className,
}: WorkToolbarProps) {
  return (
    <div ref={ref} data-work-toolbar="" className={cn("work-toolbar", className)}>
      <ProjectFilters
        categories={categories}
        activeCategory={activeCategory}
        showCounts={showCounts}
        disableMotion={disableMotion}
        onSelectCategory={onSelectCategory}
      />

      {showViewSwitcher ? (
        <ProjectViewSwitcher
          activeView={activeView}
          disableMotion={disableMotion}
          onSelectView={onSelectView}
        />
      ) : null}
    </div>
  );
}
