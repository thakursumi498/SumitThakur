import type { Project } from "./project";

export interface ProjectPosition {
  position: number;
  total: number;
}

export interface ProjectNavigationContext extends ProjectPosition {
  previous: Project | null;
  next: (ProjectPosition & { project: Project }) | null;
}
