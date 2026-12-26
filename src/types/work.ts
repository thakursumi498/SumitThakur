export type WorkCategoryId =
  "all" | "full-stack" | "ai-automation" | "web-development" | "digital-products";

export type WorkViewMode = "list" | "grid";

export interface WorkCategoryDefinition {
  id: WorkCategoryId;
  label: string;
  displayOrder: number;
  visible: boolean;
}

export interface WorkCategoryWithCount extends WorkCategoryDefinition {
  count: number;
}

export interface WorkConfig {
  work: {
    heading: string;
    description: string;
    closingPrompt: string;
    closingActionLabel: string;
    closingActionHref: string;
    defaultCategory: WorkCategoryId;
    defaultDesktopView: WorkViewMode;
    defaultMobileView: WorkViewMode;
    showCategoryCounts: boolean;
    showProjectYears: boolean;
    showColumnLabels: boolean;
    enableViewPersistence: boolean;
    enableUrlState: boolean;
    contentStatus: "draft";
  };
  categories: readonly WorkCategoryDefinition[];
  layout: {
    gridColumns: 2;
    gridGapDesktopPx: number;
    rowMinHeightPx: number;
    imageAspectRatio: "4:3";
    containerWidthRem: number;
  };
  motion: {
    entranceDuration: number;
    entranceLineStagger: number;
    filterDuration: number;
    viewTransitionDuration: number;
    projectRevealDuration: number;
    projectRevealStagger: number;
    imageHoverScale: number;
  };
}
