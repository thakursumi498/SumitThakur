"use client";

import { useMemo, useState } from "react";
import {
  filterProjectsByCategory,
  getWorkCategoriesWithCounts,
  getWorkCategoryLabel,
  workConfig,
} from "@/config/work";
import type {
  ProjectListing,
  WorkCategoryDefinition,
  WorkCategoryId,
  WorkCategoryWithCount,
} from "@/types";

export interface UseWorkFiltersOptions {
  projects: readonly ProjectListing[];
  categories?: readonly WorkCategoryDefinition[];
  initialCategory?: WorkCategoryId;
  /** Expose empty categories (only for dev playground empty-state demonstrations) */
  includeEmptyCategories?: boolean;
}

export interface UseWorkFiltersResult {
  activeCategory: WorkCategoryId;
  activeCategoryLabel: string;
  setActiveCategory: (category: WorkCategoryId) => void;
  categoriesWithCounts: readonly WorkCategoryWithCount[];
  filteredProjects: readonly ProjectListing[];
  publishedCount: number;
}

/**
 * Deterministic derived project filtering and dynamic overlapping category count calculation
 * from the single centralized project catalog (Prompt 16 Sections 10, 11, 14).
 */
export function useWorkFilters({
  projects,
  categories = workConfig.categories,
  initialCategory = workConfig.work.defaultCategory,
  includeEmptyCategories = false,
}: UseWorkFiltersOptions): UseWorkFiltersResult {
  const [activeCategory, setActiveCategory] = useState<WorkCategoryId>(initialCategory);

  const publishedProjects = useMemo(
    () => projects.filter((project) => project.published),
    [projects]
  );

  const categoriesWithCounts = useMemo(
    () =>
      getWorkCategoriesWithCounts(publishedProjects, {
        categories,
        includeEmpty: includeEmptyCategories,
      }),
    [publishedProjects, categories, includeEmptyCategories]
  );

  const filteredProjects = useMemo(
    () => filterProjectsByCategory(publishedProjects, activeCategory),
    [publishedProjects, activeCategory]
  );

  const activeCategoryLabel = useMemo(
    () => getWorkCategoryLabel(activeCategory, categories),
    [activeCategory, categories]
  );

  return {
    activeCategory,
    activeCategoryLabel,
    setActiveCategory,
    categoriesWithCounts,
    filteredProjects,
    publishedCount: publishedProjects.length,
  };
}
