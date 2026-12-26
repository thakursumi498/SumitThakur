import { ArrowLink } from "@/components/ui/ArrowLink";
import { getPublicProjectLinks } from "@/lib/projects";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

export interface ProjectMetadataProps {
  project: Project;
  clientOrProduct?: string;
  columns?: 2 | 3;
  /**
   * Preserved for backwards compatibility; canonical projects only store verified values
   * so unverified fields remain omitted cleanly.
   */
  includeDraftFields?: boolean;
  className?: string;
}

interface MetadataEntry {
  label: string;
  value: string;
}

export function ProjectMetadata({
  project,
  clientOrProduct,
  columns = 3,
  className,
}: ProjectMetadataProps) {
  const entries: MetadataEntry[] = [];

  const resolvedClient = clientOrProduct ?? project.client;
  if (resolvedClient) {
    entries.push({ label: "Client / Product", value: resolvedClient });
  }

  entries.push({ label: "Category", value: project.primaryCategory });

  const roleOrServices =
    project.role ?? (project.services.length > 0 ? project.services.join(", ") : undefined);
  if (roleOrServices) {
    entries.push({ label: "Role / Services", value: roleOrServices });
  }

  if (project.projectType) {
    entries.push({ label: "Project Type", value: project.projectType });
  }

  if (project.year) {
    entries.push({ label: "Year", value: project.year });
  }

  if (project.duration) {
    entries.push({ label: "Duration", value: project.duration });
  }

  if (project.status !== "unknown") {
    const formattedStatus = project.status
      .replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
    entries.push({ label: "Status", value: formattedStatus });
  }

  if (project.technologies.length > 0) {
    entries.push({ label: "Technologies", value: project.technologies.join(" · ") });
  }

  const publicLinks = getPublicProjectLinks(project);

  return (
    <div data-project-metadata className={cn("w-full", className)}>
      <dl
        className={cn(
          "grid gap-x-8 gap-y-8",
          columns === 3 ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1 sm:grid-cols-2"
        )}
      >
        {entries.map((entry) => (
          <div key={entry.label} className="border-t border-[var(--color-border)] pt-5">
            <dt className="type-meta text-[var(--color-text-secondary)]">{entry.label}</dt>
            <dd className="type-body mt-2.5 text-[var(--color-text-primary)]">{entry.value}</dd>
          </div>
        ))}

        {publicLinks.length > 0 ? (
          <div className="border-t border-[var(--color-border)] pt-5">
            <dt className="type-meta text-[var(--color-text-secondary)]">Links</dt>
            <dd className="mt-2.5 flex flex-wrap gap-x-6 gap-y-2">
              {publicLinks.map((link) => (
                <ArrowLink
                  key={`${link.type}-${link.url}`}
                  href={link.url}
                  direction="up-right"
                  external
                >
                  {link.label}
                </ArrowLink>
              ))}
            </dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
