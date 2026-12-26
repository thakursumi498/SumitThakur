import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PlaygroundGrid } from "@/components/playground";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { seoConfig } from "@/config/seo";
import { getEnabledPlaygroundExperiments } from "@/data/experiments";
import { resolveServerAsset } from "@/lib/assets/server";
import { featureFlags } from "@/lib/interactions/feature-flags";
import { buildPageBreadcrumbJsonLd, buildRouteMetadata } from "@/lib/seo";
import "@/styles/playground.css";

export const metadata: Metadata = buildRouteMetadata({
  title: "Creative Playground",
  description:
    "Personal creative engineering experiments by Sumit Thakur exploring pointer physics, variable typography, real-time PBR materials, GLSL shaders, and bounded spatial UI.",
  canonicalPath: "/playground",
  routeIndexable: seoConfig.playgroundIndexingEnabled,
  keywords: [
    "Creative Playground",
    "WebGL Experiments",
    "GLSL Shaders",
    "Variable Typography",
    "Interactive Microinteractions",
    seoConfig.siteName,
  ],
});

export default function PlaygroundPage() {
  if (!featureFlags.playgroundEnabled) {
    notFound();
  }

  const experiments = getEnabledPlaygroundExperiments();
  const breadcrumbJsonLd = buildPageBreadcrumbJsonLd("Creative Playground", "/playground");

  const staffsphereCover = resolveServerAsset("staffsphere-cover");
  const relayCover = resolveServerAsset("relay-cover");
  const distortionSamples = [
    staffsphereCover
      ? {
          id: "staffsphere",
          label: "StaffSphere",
          src: staffsphereCover.src,
          alt: staffsphereCover.alt,
        }
      : null,
    relayCover
      ? {
          id: "relay",
          label: "Relay",
          src: relayCover.src,
          alt: relayCover.alt,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <>
      <JsonLdScript id="playground-breadcrumb-jsonld" data={breadcrumbJsonLd} />
      <PlaygroundGrid experiments={experiments} distortionSamples={distortionSamples} />
    </>
  );
}
