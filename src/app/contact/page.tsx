import type { Metadata } from "next";
import { ContactPage } from "@/components/contact";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { contactConfig } from "@/config/contact";
import { getContactPageData, type RawContactSearchParams } from "@/lib/contact/server";
import { buildPageBreadcrumbJsonLd, buildRouteMetadata } from "@/lib/seo";
import "@/styles/contact.css";

export const metadata: Metadata = buildRouteMetadata({
  title: contactConfig.seo.title,
  description: contactConfig.seo.description,
  canonicalPath: contactConfig.seo.canonicalPath,
  keywords: [
    "Contact Sumit Thakur",
    "Software Engineering Inquiries",
    "Full-Stack Development",
    "Collaboration",
  ],
});

export default async function ContactRoutePage({
  searchParams,
}: {
  searchParams?: Promise<RawContactSearchParams>;
}) {
  const resolvedParams = searchParams ? await searchParams : undefined;
  const data = getContactPageData(resolvedParams);
  const breadcrumbJsonLd = buildPageBreadcrumbJsonLd("Contact", contactConfig.seo.canonicalPath);

  return (
    <>
      <JsonLdScript id="contact-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <ContactPage data={data} />
    </>
  );
}
