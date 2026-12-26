import type { TechnologyId } from "@/config/technologies";

export type TechnologyCategory =
  | "frontend"
  | "backend"
  | "database"
  | "ai"
  | "authentication"
  | "infrastructure"
  | "devops"
  | "testing"
  | "integration"
  | "design"
  | "automation";

export interface TechnologyDefinition {
  name: string;
  category: TechnologyCategory;
  officialUrl: string;
  description: string;
}

/** An approved association with this specific project. */
export interface ProjectTechnologyUse {
  technologyId: TechnologyId;
  usage?: string;
  verifiedVersion?: string;
}
