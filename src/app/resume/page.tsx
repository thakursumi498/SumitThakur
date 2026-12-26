import type { Metadata } from "next";
import { ResumePageClient } from "@/components/resume";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { buildResumeMetadata } from "@/lib/resume/selectors";
import { getResumePageData } from "@/lib/resume/server";
import { buildPageBreadcrumbJsonLd } from "@/lib/seo";
import "@/styles/resume.css";

export const metadata: Metadata = buildResumeMetadata();

/**
 * Statically rendered `/resume` route consuming all verified portfolio registries
 * via `getResumePageData()`. Client-side view mode sync handles `/resume?view=recruiter`
 * without opting the route out of static optimization.
 */
export default function ResumePage() {
  const data = getResumePageData();
  const breadcrumbJsonLd = buildPageBreadcrumbJsonLd("Resume", "/resume");
  return (
    <>
      <JsonLdScript id="resume-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <ResumePageClient data={data} />
    </>
  );
}
