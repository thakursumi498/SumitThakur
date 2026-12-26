import { siteConfig } from "@/config/site";
import { getPublishedProjectBySlug, getPublishedProjects } from "@/lib/projects";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderBrandOgImage } from "@/lib/seo/og-image";

export const alt = `Project Case Study — ${siteConfig.name}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export function generateStaticParams(): Array<{ slug: string }> {
  return getPublishedProjects().map((project) => ({
    slug: project.slug,
  }));
}

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getPublishedProjectBySlug(slug);

  if (!project) {
    return renderBrandOgImage({
      eyebrow: `${siteConfig.name} · Work`,
      badge: "Case Study",
      title: "Selected Work",
      subtitle: siteConfig.seo.defaultDescription,
    });
  }

  return renderBrandOgImage({
    eyebrow: `Case Study · ${project.primaryCategory}`,
    badge: "Work",
    title: project.title,
    subtitle: project.seo.description ?? project.summary,
    footerItems: [
      siteConfig.name,
      project.primaryCategory,
      ...(project.role ? [project.role] : []),
    ],
  });
}
