import Link from "next/link";
import { Container, Section, Stack } from "@/components/layout";
import { ProjectImage } from "@/components/media/ProjectImage";
import { DisplayHeading } from "@/components/typography/DisplayHeading";
import { OutlineButton } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";
import type { Project } from "@/types";

export interface ProjectNavigationProps {
  nextProject: Project;
  allWorkHref?: string;
  totalProjects?: number;
  className?: string;
}

/**
 * Dennis Snellenberg–inspired dark case-study closing navigation block.
 * Prepares hover thumbnail rise beneath the horizontal hairline for Phase 3 transitions.
 */
export function ProjectNavigation({
  nextProject,
  allWorkHref = "/work",
  totalProjects,
  className,
}: ProjectNavigationProps) {
  return (
    <Section
      surface="dark"
      spacing="lg"
      aria-label="Next project navigation"
      className={cn(className)}
    >
      <Container>
        <Stack gap="lg" align="center" className="text-center">
          <Eyebrow>Next Case</Eyebrow>

          <Link
            href={`/work/${nextProject.slug}`}
            data-cursor="view"
            data-next-project-trigger={nextProject.slug}
            className="group/project block w-full max-w-4xl"
          >
            <DisplayHeading
              as="h2"
              variant="page"
              align="center"
              className="transition-editorial group-hover/project:opacity-75"
            >
              {nextProject.name}
            </DisplayHeading>

            <div className="mx-auto mt-10 max-w-md overflow-hidden border-t border-[var(--color-border)] pt-8">
              <div className="transition-editorial group-hover/project:-translate-y-2">
                <ProjectImage
                  media={nextProject.coverImage}
                  projectName={nextProject.name}
                  aspectRatio="16:9"
                  hoverZoom={false}
                />
              </div>
            </div>
          </Link>

          <div className="pt-4">
            <OutlineButton href={allWorkHref}>
              <span>All work</span>
              {typeof totalProjects === "number" ? (
                <sup className="text-[0.7em] tabular-nums opacity-70">{totalProjects}</sup>
              ) : null}
            </OutlineButton>
          </div>
        </Stack>
      </Container>
    </Section>
  );
}
