import { TECHNOLOGIES } from "@/config/technologies";
import type { Project, ProjectMetricData } from "@/types";
import { getFeatureMedia, getStoryImage, getStoryImages } from "./caseStudyContent";
import { isMetricUnit } from "./projectMetric";
import {
  CONTENT_ID_PATTERN,
  validateArchitecture,
  type ReportContentIssue,
} from "./validateArchitecture";

function validateMetric(
  metric: ProjectMetricData,
  field: string,
  project: Project,
  report: ReportContentIssue
) {
  const decimals = metric.decimals ?? 0;
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 4) {
    report(
      "invalid-metric-precision",
      field,
      "Metric precision must be between zero and four decimal places."
    );
  } else {
    const values = metric.baseline === undefined ? [metric.value] : [metric.value, metric.baseline];
    if (
      values.some((value) => !Number.isFinite(value) || Number(value.toFixed(decimals)) !== value)
    ) {
      report(
        "invalid-metric-value",
        field,
        "Use finite numbers and declare enough decimal places for the result and baseline."
      );
    }
  }
  if (metric.unit !== undefined && !isMetricUnit(metric.unit)) {
    report("invalid-metric-unit", field, "Select a supported metric unit.");
  }
  if (!metric.label.trim() || !metric.context.trim()) {
    report(
      "missing-metric-context",
      field,
      "Provide a meaningful metric label and measurement context."
    );
  }
  if (metric.animate && metric.baseline === undefined) {
    report(
      "missing-metric-baseline",
      field,
      "Provide a documented baseline for an animated comparison."
    );
  }
  if (
    metric.publicationStatus !== "verified" &&
    (metric.publicationStatus !== "fixture" || project.published)
  ) {
    report(
      "invalid-metric-publication",
      field,
      "Published projects require verified metrics. Fixtures are development only."
    );
  }
  if (project.published && (!metric.method?.trim() || !metric.period?.trim())) {
    report(
      "review-metric-evidence",
      field,
      "Confirm the measurement method and period in the internal evidence record.",
      "warning"
    );
  }
}

export function validateProjectContent(project: Project, report: ReportContentIssue) {
  const technologies = new Set<string>();
  for (const { technologyId } of project.technologyUses) {
    if (!Object.hasOwn(TECHNOLOGIES, technologyId) || technologies.has(technologyId)) {
      report(
        "invalid-project-technology",
        "technologyUses",
        `Unknown or duplicated technology "${technologyId}".`
      );
    } else {
      technologies.add(technologyId);
    }
  }
  const validateTechnology = (id: string, field: string) => {
    if (!technologies.has(id)) {
      report(
        "unknown-project-technology",
        field,
        `Technology "${id}" needs verified usage on this project.`
      );
    }
  };

  const registeredAssets = [
    getStoryImages(project.assets),
    [project.assets.coverVideo, ...project.assets.videos].filter((video) => video != null),
  ];
  for (const assets of registeredAssets) {
    const sources = new Map<string, string>();
    for (const { id, src } of assets) {
      if (id === undefined) continue;
      if (!CONTENT_ID_PATTERN.test(id) || (sources.has(id) && sources.get(id) !== src)) {
        report(
          "ambiguous-story-asset",
          "assets",
          `Asset ID "${id}" must consistently identify one file.`
        );
      }
      sources.set(id, src);
    }
  }

  const features = new Map<string, Project["features"][number]>();
  project.features.forEach((feature, index) => {
    const field = `features[${index}]`;
    if (!CONTENT_ID_PATTERN.test(feature.id) || features.has(feature.id)) {
      report(
        "invalid-feature-id",
        field,
        `Each feature needs a unique lowercase ID. Check "${feature.id}".`
      );
    }
    features.set(feature.id, feature);

    if (feature.publicationStatus !== "draft" && feature.publicationStatus !== "published") {
      report("invalid-feature-publication", field, "Choose a draft or published feature state.");
    }
    if (
      feature.publicationStatus === "published" &&
      (!feature.title.trim() || !feature.summary.trim())
    ) {
      report("missing-feature-copy", field, "Published features need a title and summary.");
    }
    if (
      feature.displayOrder !== undefined &&
      (!Number.isInteger(feature.displayOrder) || feature.displayOrder < 0)
    ) {
      report("invalid-feature-order", field, "Feature order must be a non-negative integer.");
    }
    for (const id of feature.relatedTechnologies ?? []) validateTechnology(id, field);

    if (feature.media) {
      const { type, assetId } = feature.media;
      const media = getFeatureMedia(project.assets, feature.media);
      if (!["image", "laptop", "browser", "phone", "video"].includes(type) || !media) {
        report(
          "invalid-feature-media",
          `${field}.media`,
          `Asset "${assetId}" must resolve to the right media type in project assets.`
        );
      } else if (
        media.type === "phone" &&
        (media.asset.device === "desktop" || media.asset.width / media.asset.height > 0.9)
      ) {
        report(
          "invalid-feature-phone",
          `${field}.media`,
          "A phone feature requires a portrait mobile capture."
        );
      } else if (
        media.type === "video" &&
        (media.asset.autoplay || media.asset.mode === "decorative")
      ) {
        report(
          "invalid-feature-video",
          `${field}.media`,
          "Feature videos require user-initiated playback."
        );
      }
    }
  });

  const validateImageReference = (id: string | undefined, path: string) => {
    if (id !== undefined && !getStoryImage(project.assets, id)) {
      report("invalid-story-image", path, `Image "${id}" must be defined in project assets.`);
    }
  };
  const requireCopy = (copy: readonly string[], path: string) => {
    if (copy.some((text) => !text.trim())) {
      report("missing-story-copy", path, "Fill the required text or omit this entry.");
    }
  };

  project.sections.forEach((section, index) => {
    const field = `sections[${index}]`;
    if (
      section.theme !== undefined &&
      !["inherit", "light", "off-white", "dark"].includes(section.theme)
    ) {
      report("invalid-section-theme", field, "Select a supported case study surface.");
    }
    if (section.align !== undefined && !["start", "center"].includes(section.align)) {
      report("invalid-section-alignment", field, "Select an editorial heading alignment.");
    }
    if (section.hidden) return;

    switch (section.type) {
      case "features":
      case "feature-explorer": {
        if (!section.featureIds) {
          if (section.type === "features")
            section.items?.forEach((item) => requireCopy([item.title], field));
          break;
        }
        if (new Set(section.featureIds).size !== section.featureIds.length) {
          report(
            "duplicate-section-feature",
            field,
            "List each feature only once in this section."
          );
        }
        for (const id of section.featureIds) {
          const feature = features.get(id);
          if (!feature)
            report("unknown-section-feature", field, `Unknown project feature "${id}".`);
          else if (feature.publicationStatus === "draft") {
            report(
              "draft-section-feature",
              field,
              `Draft feature "${id}" will be omitted.`,
              "warning"
            );
          }
        }
        break;
      }
      case "architecture":
      case "solution":
        if (section.architecture)
          validateArchitecture(section.architecture, `${field}.architecture`, technologies, report);
        break;
      case "technology-stack":
        section.technologyIds?.forEach((id) => validateTechnology(id, field));
        if (section.groups && section.technologyIds) {
          report(
            "ambiguous-technology-stack",
            field,
            "Choose canonical technology references or legacy groups."
          );
        }
        break;
      case "technology-rationale":
        section.decisions.forEach((item) => {
          validateTechnology(item.technologyId, field);
          requireCopy([item.purpose, item.decision], field);
        });
        break;
      case "contribution":
        for (const item of section.contributions) {
          if (
            ![
              "personal",
              "team",
              "existing-infrastructure",
              "third-party",
              "open-source",
              "external-design",
            ].includes(item.scope)
          ) {
            report("invalid-contribution-scope", field, "Select a supported contribution scope.");
          }
          requireCopy([item.description], field);
        }
        break;
      case "workflow":
        section.steps.forEach((step, stepIndex) => {
          const path = `${field}.steps[${stepIndex}]`;
          requireCopy([step.title, step.description], path);
          validateImageReference(step.imageId, path);
          if (step.technologyId) validateTechnology(step.technologyId, path);
          if (step.architecture) {
            const { sectionId, nodeId } = step.architecture;
            const target = project.sections.find(({ id, hidden }) => id === sectionId && !hidden);
            if (
              (target?.type !== "architecture" && target?.type !== "solution") ||
              !target.architecture?.nodes.some(({ id }) => id === nodeId)
            ) {
              report(
                "invalid-workflow-architecture",
                path,
                "Select a visible diagram and an existing node."
              );
            }
          }
        });
        break;
      case "development-process":
        section.stages.forEach((stage, stageIndex) => {
          const path = `${field}.stages[${stageIndex}]`;
          requireCopy([stage.title, stage.description], path);
          validateImageReference(stage.imageId, path);
        });
        break;
      case "engineering-challenges":
        section.challenges.forEach(({ title, context, approach }) =>
          requireCopy([title, context, approach], field)
        );
        break;
      case "technical-decision":
        requireCopy([section.context, section.decision], field);
        if (
          section.status &&
          !["adopted", "superseded", "retrospective"].includes(section.status)
        ) {
          report("invalid-decision-status", field, "Select a supported decision status.");
        }
        break;
      case "technical-deep-dive":
        section.topics.forEach(({ title, paragraphs }) =>
          requireCopy([title, paragraphs.join("").trim()], field)
        );
        break;
      case "code-example":
        requireCopy([section.language, section.code], field);
        if (section.provenance !== "illustrative" && section.provenance !== "approved-excerpt") {
          report(
            "missing-code-provenance",
            field,
            "Code requires approval or an illustrative label."
          );
        }
        break;
      case "results":
        section.metrics?.forEach((metric, metricIndex) =>
          validateMetric(metric, `${field}.metrics[${metricIndex}]`, project, report)
        );
        section.outcomes?.forEach(({ title, description }) =>
          requireCopy([title, description], field)
        );
        section.items?.forEach(({ label, value, note }) => {
          requireCopy([label, value], field);
          if (project.published && !note?.trim())
            report(
              "review-legacy-metric",
              field,
              "Document the measurement context or switch to a qualitative outcome.",
              "warning"
            );
        });
        break;
      case "lessons-learned":
        section.items.forEach(({ title, insight }) => requireCopy([title, insight], field));
        break;
      case "future-improvements":
        section.plans.forEach(({ title, description, status }) => {
          requireCopy([title, description], field);
          if (!["planned", "exploring", "in-progress", "deferred"].includes(status)) {
            report("invalid-future-status", field, "Label the current status of each future plan.");
          }
        });
        break;
    }
  });
}
