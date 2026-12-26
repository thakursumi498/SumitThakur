import type { Metadata } from "next";
import { ServicesPage } from "@/components/services";
import { resolveServerApprovedAvatar } from "@/lib/assets/server";
import { getPublishedCollaborationSectionData } from "@/lib/collaboration/server";
import { getPublishedFAQSectionData } from "@/lib/faq/server";
import { getPublishedProcessPageData } from "@/lib/process/server";
import { serializeJsonLd } from "@/lib/projects";
import { buildServicesJsonLd, buildServicesMetadata } from "@/lib/seo/services";
import { getPublishedServicesPageData } from "@/lib/services/server";
import "@/styles/about.css";
import "@/styles/services.css";
import "@/styles/process.css";
import "@/styles/faq-collaboration.css";
import "@/styles/personal-identity.css";
import "@/styles/experience.css";

export function generateMetadata(): Metadata {
  return buildServicesMetadata(getPublishedServicesPageData());
}

export default function ServicesRoutePage() {
  const data = getPublishedServicesPageData();
  const processData = getPublishedProcessPageData();
  const collaborationData = getPublishedCollaborationSectionData();
  const faqData = getPublishedFAQSectionData();
  const structuredData = serializeJsonLd(buildServicesJsonLd(data));

  return (
    <>
      <script
        id="services-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData }}
      />
      <ServicesPage
        data={data}
        contactPortrait={resolveServerApprovedAvatar()}
        processData={processData}
        collaborationData={collaborationData}
        faqData={faqData}
      />
    </>
  );
}
