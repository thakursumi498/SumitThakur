import { cn } from "@/lib/utils";
import type { ProjectCategory as ProjectCategoryValue } from "@/types";

export interface ProjectCategoryProps {
  category: ProjectCategoryValue | string;
  className?: string;
}

/**
 * Minimal editorial category label — avoids cluttered rounded badge chips.
 */
export function ProjectCategory({ category, className }: ProjectCategoryProps) {
  return (
    <span className={cn("type-body-sm text-[var(--color-text-secondary)]", className)}>
      {category}
    </span>
  );
}
