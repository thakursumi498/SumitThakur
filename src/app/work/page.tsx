import type { Metadata } from "next";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { WorkPage as WorkArchivePage } from "@/components/work";
import { seoConfig } from "@/config/seo";
import { workConfig } from "@/config/work";
import { resolveServerProjectAssets } from "@/lib/assets/server";
import { getPublishedProjects } from "@/lib/projects";
import { toProjectListing } from "@/lib/projects/projectListing";
import { buildRouteMetadata, buildWorkCollectionJsonLd } from "@/lib/seo";
import "@/styles/work.css";
import "@/styles/project-filters.css";
import "@/styles/project-grid.css";
import "@/styles/project-preview.css";
import "@/styles/selected-work.css";

export const metadata: Metadata = buildRouteMetadata({
  title: "Selected Work",
  description: workConfig.work.description,
  canonicalPath: "/work",
  keywords: [
    "Selected Work",
    seoConfig.siteName,
    "Full-Stack Projects",
    "SaaS Case Studies",
    "AI Automation Projects",
  ],
});

export default function WorkRoutePage() {
  const publishedProjects = getPublishedProjects()
    .map(resolveServerProjectAssets)
    .map(toProjectListing);
  const workJsonLd = buildWorkCollectionJsonLd(publishedProjects);

  return (
    <>
      <JsonLdScript id="work-collection-jsonld" data={workJsonLd} />
      <WorkArchivePage projects={publishedProjects} showClosingBand={false} />
    </>
  );
}
