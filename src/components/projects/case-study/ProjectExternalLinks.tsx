import { CircularMagneticButton } from "@/components/shared/CircularMagneticButton";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { getPrimaryProjectExternalLink, getPublicProjectLinks } from "@/lib/projects";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

export interface ProjectExternalLinksProps {
  project: Project;
  /** Align the circular CTA overlapping the upper-right cover edge on desktop (Dennis signature) */
  overlapCover?: boolean;
  /** Render only secondary links (used in the bottom action band when primary CTA is in header) */
  variant?: "header" | "footer";
  disableMotion?: boolean;
  className?: string;
}

/**
 * Validated external project links & Dennis-inspired circular magnetic CTA
 * (Prompt 17 Sections 25–26).
 *
 * Security & UX guarantees:
 * - Renders ONLY validated public `http(s)` links (returns `null` when none exist).
 * - Preserves native `<a>` semantics with `target="_blank" rel="noopener noreferrer"`.
 * - Never routes external URLs through `TransitionProvider` or acquires scroll locks.
 * - Includes explicit visible text + accessible context so WCAG 2.5.3 stays 100% clean.
 */
export function ProjectExternalLinks({
  project,
  overlapCover = true,
  variant = "header",
  disableMotion = false,
  className,
}: ProjectExternalLinksProps) {
  const publicLinks = getPublicProjectLinks(project);
  if (publicLinks.length === 0) {
    return null;
  }

  const primaryLink = getPrimaryProjectExternalLink(project);
  const secondaryLinks = primaryLink
    ? publicLinks.filter((link) => link.url !== primaryLink.url)
    : publicLinks;

  if (variant === "footer") {
    return (
      <section
        aria-label="Project external links"
        className={cn("cs-section cs-section--bordered", className)}
      >
        <div className="cs-container">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="cs-eyebrow">External Links</p>
              <p className="type-heading-sm mt-2 text-[var(--cs-fg)]">Explore {project.title}</p>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              {publicLinks.map((link) => (
                <a
                  key={`${link.type}-${link.url}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-external-link="true"
                  className="ds-link-underline type-body-lg inline-flex items-center gap-2 font-medium text-[var(--cs-fg)] transition-colors hover:text-[var(--cs-accent)]"
                >
                  <span>{link.label}</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div data-cs-external-cta="" className={cn("cs-container", className)}>
      {secondaryLinks.length > 0 ? (
        <div
          className={cn(
            "flex flex-wrap items-center justify-start gap-6",
            overlapCover && primaryLink ? "mb-4 lg:mb-2 lg:pr-56" : "mb-5"
          )}
        >
          {secondaryLinks.map((link) => (
            <a
              key={`${link.type}-${link.url}`}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              data-external-link="true"
              className="ds-link-underline type-body-sm inline-flex items-center gap-1.5 font-medium text-[var(--cs-fg)] transition-colors hover:text-[var(--cs-accent)]"
            >
              <span>{link.label}</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </div>
      ) : null}

      {primaryLink ? (
        <div
          className={cn(
            "cs-external-cta-anchor",
            overlapCover ? "cs-external-cta-anchor--overlap" : undefined
          )}
        >
          <CircularMagneticButton
            href={primaryLink.url}
            external
            variant={project.theme.buttonTheme}
            disableMotion={disableMotion}
            className="cs-external-circle-cta"
          >
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span>{primaryLink.label}</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span className="sr-only"> — {project.title} (opens in a new tab)</span>
            </span>
          </CircularMagneticButton>
        </div>
      ) : null}
    </div>
  );
}
