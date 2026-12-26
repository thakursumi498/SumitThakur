import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectCaseStudy } from "@/components/projects/case-study";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { resolveServerProjectAssets } from "@/lib/assets/server";
import {
  buildProjectMetadata,
  getProjectNavigationContext,
  getPublishedProjectBySlug,
  getPublishedProjects,
  validateProjectsCollection,
} from "@/lib/projects";
import { buildProjectPageJsonLd } from "@/lib/seo/json-ld";
import "@/styles/case-study.css";
import "@/styles/case-study-storytelling.css";
import "@/styles/next-project.css";
import "@/styles/project-architecture.css";
import "@/styles/project-media.css";
import "@/styles/device-mockups.css";
import "@/styles/project-gallery.css";
import "@/styles/project-lightbox.css";

/**
 * Dynamic segment contract (Prompt 17 Sections 16–17):
 * - All published project routes are statically prerendered at build time via `generateStaticParams()`.
 * - `dynamicParams = true` routes unknown or unpublished `/work/[slug]` requests into this page's
 *   strict `getPublishedProjectBySlug(slug)` guard, which invokes `notFound()` so Next.js renders
 *   the project-branded `src/app/work/[slug]/not-found.tsx` (HTTP 404, Pure White surface matching
 *   Charcoal navigation ink) instead of bypassing the segment boundary to the root 404 page.
 */
export const dynamicParams = true;

interface ProjectCaseStudyPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams(): Array<{ slug: string }> {
  const { errors } = validateProjectsCollection();
  if (errors.length) {
    const fields = errors.map(({ projectId, field, code }) => `${projectId}/${field} (${code})`);
    throw new Error(`Invalid portfolio project content: ${fields.join(", ")}`);
  }

  return getPublishedProjects().map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({ params }: ProjectCaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getPublishedProjectBySlug(slug);

  if (!project) {
    return {
      title: "Project Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  return buildProjectMetadata(project);
}

export default async function ProjectCaseStudyPage({ params }: ProjectCaseStudyPageProps) {
  const { slug } = await params;
  const rawProject = getPublishedProjectBySlug(slug);

  if (!rawProject) {
    notFound();
  }

  const project = resolveServerProjectAssets(rawProject);
  const rawNavigation = getProjectNavigationContext(project.slug);
  const navigation = rawNavigation
    ? {
        ...rawNavigation,
        next: rawNavigation.next
          ? {
              ...rawNavigation.next,
              project: resolveServerProjectAssets(rawNavigation.next.project),
            }
          : null,
      }
    : null;
  const jsonLd = buildProjectPageJsonLd(project);

  return (
    <>
      <JsonLdScript id={`project-jsonld-${project.id}`} data={jsonLd} />

      <ProjectCaseStudy key={project.id} project={project} navigation={navigation} />
    </>
  );
}
