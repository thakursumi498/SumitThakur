import type { Metadata } from "next";
import { SkillsPage } from "@/components/skills";
import { serializeJsonLd } from "@/lib/projects";
import {
  getPublishedServicesForCapability,
  type SkillsToServiceLink,
} from "@/lib/relationships/skillsServices";
import { buildSkillsJsonLd, buildSkillsMetadata } from "@/lib/seo/skills";
import { getPublishedServicesPageData } from "@/lib/services/server";
import { getPublishedSkillsData, getPublishedTechnologyGraph } from "@/lib/technologies/server";
import "@/styles/about.css";
import "@/styles/skills.css";
import "@/styles/technology-ecosystem.css";
import "@/styles/personal-identity.css";
import "@/styles/credentials.css";

export function generateMetadata(): Metadata {
  return buildSkillsMetadata(getPublishedSkillsData());
}

export default function SkillsRoutePage() {
  const data = getPublishedSkillsData();
  const graph = getPublishedTechnologyGraph(data);
  const servicesData = getPublishedServicesPageData();
  const capabilityServices: Record<string, readonly SkillsToServiceLink[]> = {};

  for (const cap of data.capabilities) {
    const matched = getPublishedServicesForCapability(servicesData.services, cap.id);
    if (matched.length > 0) {
      capabilityServices[cap.id] = matched;
    }
  }

  const structuredData = serializeJsonLd(buildSkillsJsonLd(data));

  return (
    <>
      <script
        id="skills-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <SkillsPage data={data} graph={graph} capabilityServices={capabilityServices} />
    </>
  );
}
