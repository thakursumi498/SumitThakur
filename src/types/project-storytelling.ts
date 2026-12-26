import type { TechnologyId } from "@/config/technologies";
import type { CaseStudySectionBase } from "./case-study";

export type ProjectFeatureMedia =
  | { type: "image" | "laptop" | "browser" | "phone"; assetId: string; enableLightbox?: boolean }
  | { type: "video"; assetId: string };

export interface ProjectFeature {
  id: string;
  title: string;
  summary: string;
  description?: string;
  category?: string;
  media?: ProjectFeatureMedia;
  implementationNotes?: readonly string[];
  limitations?: readonly string[];
  relatedTechnologies?: readonly TechnologyId[];
  displayOrder?: number;
  publicationStatus: "published" | "draft";
}

export interface ContributionCaseStudySection extends CaseStudySectionBase {
  type: "contribution";
  statement?: string;
  contributions: readonly {
    scope:
      | "personal"
      | "team"
      | "existing-infrastructure"
      | "third-party"
      | "open-source"
      | "external-design";
    description: string;
  }[];
}

export interface FeatureExplorerCaseStudySection extends CaseStudySectionBase {
  type: "feature-explorer";
  featureIds: readonly string[];
}

export interface TechnologyRationaleCaseStudySection extends CaseStudySectionBase {
  type: "technology-rationale";
  decisions: readonly {
    technologyId: TechnologyId;
    purpose: string;
    decision: string;
    tradeOff?: string;
  }[];
}

export interface WorkflowCaseStudySection extends CaseStudySectionBase {
  type: "workflow";
  steps: readonly {
    title: string;
    description: string;
    imageId?: string;
    architecture?: { sectionId: string; nodeId: string };
    technologyId?: TechnologyId;
  }[];
}

export interface DevelopmentProcessCaseStudySection extends CaseStudySectionBase {
  type: "development-process";
  stages: readonly {
    title: string;
    description: string;
    /** Approved editorial date or date range, if one exists. */
    date?: string;
    imageId?: string;
  }[];
}

export interface EngineeringChallengesCaseStudySection extends CaseStudySectionBase {
  type: "engineering-challenges";
  challenges: readonly {
    title: string;
    context: string;
    difficulty?: string;
    approach: string;
    implementation?: string;
    tradeOff?: string;
    outcome?: string;
  }[];
}

export interface TechnicalDecisionCaseStudySection extends CaseStudySectionBase {
  type: "technical-decision";
  context: string;
  decision: string;
  alternatives?: readonly string[];
  tradeOffs?: readonly string[];
  consequences?: readonly string[];
  status?: "adopted" | "superseded" | "retrospective";
}

export interface TechnicalDeepDiveCaseStudySection extends CaseStudySectionBase {
  type: "technical-deep-dive";
  topics: readonly { title: string; paragraphs: readonly string[] }[];
}

export interface CodeExampleCaseStudySection extends CaseStudySectionBase {
  type: "code-example";
  language: string;
  code: string;
  provenance: "approved-excerpt" | "illustrative";
}

export interface ProjectMetricData {
  label: string;
  value: number;
  unit?: "percent" | "ms" | "s" | "min" | "hours" | "bytes" | "KB" | "MB";
  decimals?: number;
  baseline?: number;
  context: string;
  method?: string;
  period?: string;
  publicationStatus: "verified" | "fixture";
  /** Count from the measured baseline, once in view. */
  animate?: boolean;
}

export interface FutureImprovementsCaseStudySection extends CaseStudySectionBase {
  type: "future-improvements";
  plans: readonly {
    title: string;
    description: string;
    status: "planned" | "exploring" | "in-progress" | "deferred";
  }[];
}

export type ProjectStorytellingSection =
  | ContributionCaseStudySection
  | FeatureExplorerCaseStudySection
  | TechnologyRationaleCaseStudySection
  | WorkflowCaseStudySection
  | DevelopmentProcessCaseStudySection
  | EngineeringChallengesCaseStudySection
  | TechnicalDecisionCaseStudySection
  | TechnicalDeepDiveCaseStudySection
  | CodeExampleCaseStudySection
  | FutureImprovementsCaseStudySection;
