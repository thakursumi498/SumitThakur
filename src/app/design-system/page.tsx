import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/styles/marquee.css";
import "@/styles/hero.css";
import "@/styles/introduction.css";
import "@/styles/project-preview.css";
import "@/styles/selected-work.css";
import "@/styles/work.css";
import "@/styles/project-filters.css";
import "@/styles/project-grid.css";
import "@/styles/case-study.css";
import "@/styles/case-study-storytelling.css";
import "@/styles/next-project.css";
import "@/styles/project-architecture.css";
import "@/styles/project-media.css";
import "@/styles/device-mockups.css";
import "@/styles/project-gallery.css";
import "@/styles/project-lightbox.css";
import "@/styles/about.css";
import "@/styles/biography.css";
import "@/styles/experience.css";
import "@/styles/credentials.css";
import "@/styles/personal-identity.css";
import "@/styles/skills.css";
import "@/styles/technology-ecosystem.css";
import "@/styles/services.css";
import "@/styles/process.css";
import "@/styles/faq-collaboration.css";
import "@/styles/contact.css";
import "@/styles/resume.css";
import "@/styles/three-showcase.css";
import "@/styles/playground.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Design System Specimen (Dev Only)",
  description:
    "Internal development specimen verifying tokens, typography, grids, buttons, and media frames.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default async function DesignSystemPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; view?: string }>;
}) {
  if (process.env.NODE_ENV === "development") {
    const { section, view } = await searchParams;
    if (section === "experience") {
      const { ExperiencePlayground } = await import("./ExperiencePlayground");
      return <ExperiencePlayground view={view} standalone />;
    }
    if (section === "biography") {
      const { BiographyPlayground } = await import("./BiographyPlayground");
      return <BiographyPlayground initialMode={view} standalone />;
    }
    if (section === "credentials") {
      const { CredentialsPlayground } = await import("./CredentialsPlayground");
      return <CredentialsPlayground view={view} standalone />;
    }
    if (section === "personal") {
      const { PersonalIdentityPlayground } = await import("./PersonalIdentityPlayground");
      return <PersonalIdentityPlayground view={view} standalone />;
    }
    if (section === "skills") {
      const { SkillsPlayground } = await import("./SkillsPlayground");
      return <SkillsPlayground view={view} standalone />;
    }
    if (section === "ecosystem") {
      const { EcosystemPlayground } = await import("./EcosystemPlayground");
      return <EcosystemPlayground view={view} standalone />;
    }
    if (section === "services") {
      const { ServicesPlayground } = await import("./ServicesPlayground");
      return <ServicesPlayground view={view} standalone />;
    }
    if (section === "process") {
      const { ProcessPlayground } = await import("./ProcessPlayground");
      return <ProcessPlayground view={view} standalone />;
    }
    if (section === "faq") {
      const { FAQCollaborationPlayground } = await import("./FAQCollaborationPlayground");
      return <FAQCollaborationPlayground view={view} standalone />;
    }
    const { DesignSystemPreview } = await import("./DesignSystemPreview");
    return <DesignSystemPreview />;
  }
  return notFound();
}
