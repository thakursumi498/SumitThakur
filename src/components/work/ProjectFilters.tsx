"use client";

import type { WorkCategoryId, WorkCategoryWithCount } from "@/types";
import { cn } from "@/lib/utils";
import { ProjectFilterButton } from "./ProjectFilterButton";

export interface ProjectFiltersProps {
  categories: readonly WorkCategoryWithCount[];
  activeCategory: WorkCategoryId;
  showCounts?: boolean;
  disableMotion?: boolean;
  onSelectCategory: (categoryId: WorkCategoryId) => void;
  className?: string;
}

/**
 * Accessible category filter bar using semantic `<button aria-pressed>` controls
 * (never misusing ARIA `role="tab"` without full tabpanel semantics) (Prompt 16 Section 39).
 */
export function ProjectFilters({
  categories,
  activeCategory,
  showCounts = true,
  disableMotion = false,
  onSelectCategory,
  className,
}: ProjectFiltersProps) {
  return (
    <div
      role="group"
      aria-label="Filter projects by category"
      data-work-filters=""
      className={cn("work-filter-group", className)}
    >
      {categories.map((category) => (
        <ProjectFilterButton
          key={category.id}
          category={category}
          active={activeCategory === category.id}
          showCount={showCounts}
          disableMotion={disableMotion}
          onSelect={() => onSelectCategory(category.id)}
        />
      ))}
    </div>
  );
}
