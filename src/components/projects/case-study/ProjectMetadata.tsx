import { cn } from "@/lib/utils";
import type { Project } from "@/types";

export interface CaseStudyMetadataEntry {
  key: string;
  label: string;
  value: string;
}

export interface ProjectCaseStudyMetadataProps {
  project: Project;
  className?: string;
}

const STATUS_LABELS: Record<Exclude<Project["status"], "unknown">, string> = {
  completed: "Completed",
  "in-progress": "In Progress",
  maintained: "Actively Maintained",
  archived: "Archived",
};

/**
 * Extracts strictly verified metadata entries in editorial priority order.
 * Unverified or missing optional fields are omitted completely — never rendered as blanks.
 */
export function getVerifiedCaseStudyMetadata(project: Project): readonly CaseStudyMetadataEntry[] {
  const entries: CaseStudyMetadataEntry[] = [];

  const roleOrServices = [
    project.role?.trim(),
    project.services.length > 0 ? project.services.join(" · ") : undefined,
  ]
    .filter((item): item is string => Boolean(item))
    .join(" — ");

  if (roleOrServices) {
    entries.push({
      key: "role-services",
      label: project.services.length > 0 && !project.role ? "Services" : "Role / Services",
      value: roleOrServices,
    });
  }

  entries.push({
    key: "project-type",
    label: "Project Type",
    value: project.projectType ?? project.primaryCategory,
  });

  if (project.client) {
    entries.push({
      key: "client",
      label: "Client",
      value: project.client,
    });
  }

  if (project.year) {
    entries.push({
      key: "year",
      label: "Year",
      value: project.year,
    });
  }

  if (project.duration) {
    entries.push({
      key: "duration",
      label: "Duration",
      value: project.duration,
    });
  }

  if (project.industry) {
    entries.push({
      key: "industry",
      label: "Industry",
      value: project.industry,
    });
  }

  if (project.technologies.length > 0) {
    entries.push({
      key: "technologies",
      label: "Technologies",
      value: project.technologies.join(" · "),
    });
  }

  if (project.status !== "unknown") {
    entries.push({
      key: "status",
      label: "Status",
      value: STATUS_LABELS[project.status],
    });
  }

  // Always show verified primary category alongside Project Type when limited metadata exists
  // so every published project has a balanced minimum 2-column editorial row without fabrication.
  if (entries.length === 1) {
    entries.push({
      key: "category",
      label: "Domain",
      value: project.primaryCategory,
    });
  }

  return entries;
}

/**
 * Dennis Snellenberg–inspired editorial metadata columns (Prompt 17 Sections 22–23).
 * Adapts cleanly from 2 to 4 columns based on actually available verified metadata.
 */
export function ProjectMetadata({ project, className }: ProjectCaseStudyMetadataProps) {
  const entries = getVerifiedCaseStudyMetadata(project);
  if (entries.length === 0) {
    return null;
  }

  const columnCount = Math.min(4, Math.max(1, entries.length));

  return (
    <section
      aria-label="Project details"
      data-cs-metadata=""
      className={cn("cs-metadata-band", className)}
    >
      <div className="cs-container cs-container--narrow">
        <dl className="cs-metadata-grid" data-columns={columnCount}>
          {entries.map((entry) => (
            <div key={entry.key} data-cs-metadata-item="" className="cs-metadata-item">
              <dt className="cs-metadata-label">{entry.label}</dt>
              <dd className="cs-metadata-value">{entry.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
