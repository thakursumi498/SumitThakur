import type { Metadata } from "next";
import { PrivacyPage } from "@/components/privacy/PrivacyPage";
import { siteConfig } from "@/config/site";
import { buildRouteMetadata } from "@/lib/seo";
import "@/styles/privacy.css";

export const metadata: Metadata = buildRouteMetadata({
  title: "Privacy Policy",
  description: `Privacy policy, contact data handling, browser storage inventory, and optional analytics transparency for ${siteConfig.name}'s portfolio.`,
  canonicalPath: "/privacy",
});

export default function PrivacyRoute() {
  const verifiedEmail =
    siteConfig.contact.email.status === "verified" ? siteConfig.contact.email.value : null;

  return <PrivacyPage verifiedEmail={verifiedEmail} />;
}
