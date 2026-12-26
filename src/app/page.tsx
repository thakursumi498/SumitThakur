import type { Metadata } from "next";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeIntroduction } from "@/components/home/HomeIntroduction";
import { SelectedWork } from "@/components/home/SelectedWork";
import { HorizontalShowcase } from "@/components/motion/HorizontalShowcase";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { SignatureShowcaseSection } from "@/components/three";
import { homepageSelectedWorkConfig } from "@/config/homepage";
import { seoConfig } from "@/config/seo";
import { siteConfig } from "@/config/site";
import { resolveServerAsset, resolveServerProjectAssets } from "@/lib/assets/server";
import { getPublishedProjects, getSelectedWorkProjects } from "@/lib/projects";
import { toProjectListing } from "@/lib/projects/projectListing";
import { buildHomePageJsonLd, buildRouteMetadata } from "@/lib/seo";
import { getPublishedServicesPageData } from "@/lib/services/server";
import { getPublishedSkillsData } from "@/lib/technologies/server";
import "@/styles/marquee.css";
import "@/styles/hero.css";
import "@/styles/introduction.css";
import "@/styles/three-showcase.css";
import "@/styles/project-preview.css";
import "@/styles/selected-work.css";

export const metadata: Metadata = buildRouteMetadata({
  title: seoConfig.defaultTitle,
  absoluteTitle: seoConfig.defaultTitle,
  description: `Explore ${siteConfig.name}'s software engineering projects, full-stack web platforms, AI automation workflows, and creative development work from ${siteConfig.location.display}.`,
  canonicalPath: "/",
  keywords: seoConfig.keywords,
});

export default async function HomePage() {
  const heroPortrait = resolveServerAsset("hero-portrait");
  const allPublishedProjects = getPublishedProjects()
    .map(resolveServerProjectAssets)
    .map(toProjectListing);
  const selectedProjects = getSelectedWorkProjects(
    homepageSelectedWorkConfig.featuredProjectIds,
    homepageSelectedWorkConfig.maxFeaturedProjects
  )
    .map(resolveServerProjectAssets)
    .map(toProjectListing);
  const totalPublishedCount = allPublishedProjects.length;
  const skillsData = getPublishedSkillsData();
  const servicesData = getPublishedServicesPageData();
  const homeJsonLd = buildHomePageJsonLd();

  const HomeSkillsPreview =
    skillsData.featuredTechnologies.length > 0
      ? (await import("@/components/home/HomeSkillsPreview")).HomeSkillsPreview
      : null;
  const HomeServicesPreview =
    servicesData.featuredServices.length > 0
      ? (await import("@/components/home/HomeServicesPreview")).HomeServicesPreview
      : null;

  return (
    <>
      <JsonLdScript id="home-website-person-jsonld" data={homeJsonLd} />

      {/* Prompts 11–13 — Fullscreen Cinematic Homepage Hero */}
      <HomeHero
        portraitSrcOverride={heroPortrait && !heroPortrait.isDemo ? heroPortrait.src : undefined}
        portraitAsset={
          heroPortrait
            ? {
                src: heroPortrait.src,
                alt: heroPortrait.alt,
                blurDataURL: heroPortrait.blurDataURL,
                focalPoint: heroPortrait.focalPoint,
                isDemo: heroPortrait.isDemo,
              }
            : null
        }
      />

      {/* Prompt 14 — Editorial Personal Introduction & Circular Magnetic About CTA */}
      <HomeIntroduction />

      {/* Phase 8.1 — Signature 3D Sculptural ST Monogram Creative Interlude */}
      <SignatureShowcaseSection />

      {/* Prompt 15 + Phase 8.2 — Editorial Selected Work Showcase & WebGL Floating Previews */}
      <SelectedWork projects={selectedProjects} totalPublishedCount={totalPublishedCount} />

      {/* Phase 8.3 — Signature Horizontal Project Showcase Reel */}
      <HorizontalShowcase projects={allPublishedProjects} />

      {/* Prompt 26 — Curated Featured Technology Stack Preview (omits cleanly when 0 approved) */}
      {HomeSkillsPreview ? (
        <HomeSkillsPreview technologies={skillsData.featuredTechnologies} />
      ) : null}

      {/* Prompt 28 — Approved Featured Services Preview (omits cleanly when 0 approved) */}
      {HomeServicesPreview ? (
        <HomeServicesPreview services={servicesData.featuredServices} />
      ) : null}
    </>
  );
}
