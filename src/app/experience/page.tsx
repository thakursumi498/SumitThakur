import type { Metadata } from "next";
import { ExperiencePage } from "@/components/experience";
import { getPublishedEducationRecords } from "@/lib/education/server";
import { getProfessionalHistory, getPublicResume } from "@/lib/experience/server";
import { serializeJsonLd } from "@/lib/projects";
import { buildExperienceMetadata, buildExperiencePersonJsonLd } from "@/lib/seo/experience";
import "@/styles/about.css";
import "@/styles/experience.css";
import "@/styles/credentials.css";
import "@/styles/personal-identity.css";

// Refresh the explicit UTC month for ongoing roles, entirely on the server.
export const revalidate = 86400;

export function generateMetadata(): Metadata {
  return buildExperienceMetadata(getProfessionalHistory());
}

export default function ExperienceRoute() {
  const history = getProfessionalHistory();
  const primaryEducation = getPublishedEducationRecords()[0] ?? null;
  const personJsonLd = serializeJsonLd(buildExperiencePersonJsonLd(history));

  return (
    <>
      <script
        id="experience-person-jsonld"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: personJsonLd }}
      />
      <ExperiencePage
        history={history}
        resume={getPublicResume()}
        educationSummary={primaryEducation}
      />
    </>
  );
}
