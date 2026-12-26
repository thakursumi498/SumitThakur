"use client";

import { useState } from "react";
import { Container, Section } from "@/components/layout";
import { ProjectNavigation } from "@/components/projects/case-study/ProjectNavigation";
import { SectionHeading } from "@/components/shared";
import { Button } from "@/components/ui";
import { aiVoiceCallingAgentProject, relayProject } from "@/content/projects";
import { getProjectNavigationContext } from "@/lib/projects/getNextProject";
import type { Project } from "@/types";

const motionGraphic = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1060" viewBox="0 0 1200 1060">
  <rect width="1200" height="1060" fill="#e3e5eb"/>
  <path d="M0 160H1200M0 530H1200M0 900H1200M240 0V1060M600 0V1060M960 0V1060" fill="none" stroke="#a5a9b5" stroke-width="2"/>
  <rect x="240" y="268" width="720" height="524" fill="#1c1d20"/>
  <circle cx="600" cy="530" r="192" fill="#455ce9"/>
  <path d="M494 636 706 424M706 424H553M706 424V577" fill="none" stroke="#fff" stroke-width="6"/>
  <text x="276" y="319" fill="#fff" font-size="20" font-family="sans-serif" letter-spacing="3">DEVELOPMENT SPECIMEN</text>
  <text x="276" y="751" fill="#fff" font-size="20" font-family="sans-serif" letter-spacing="3">PREVIEW MOTION STUDY</text>
</svg>`;

const mediaSpecimen: Project = {
  ...aiVoiceCallingAgentProject,
  assets: {
    ...aiVoiceCallingAgentProject.assets,
    thumbnail: {
      src: `data:image/svg+xml;utf8,${encodeURIComponent(motionGraphic)}`,
      alt: "Development geometry with a blue circle and diagonal arrow on a grid.",
      caption: "Development image for testing preview expansion and parallax",
      width: 1200,
      height: 1060,
      objectFit: "cover",
    },
  },
};

const mediaNavigation = getProjectNavigationContext(mediaSpecimen.slug);
const textNavigation = getProjectNavigationContext(relayProject.slug);

export function ProjectNavigationPlayground() {
  const [still, setStill] = useState(false);
  return (
    <Section id="project-navigation-playground" surface="off-white" spacing="lg">
      <Container>
        <SectionHeading
          title="Project navigation"
          eyebrow="Development specimen"
          description="The graphic is a motion test. Project titles and links use the verified portfolio registry."
        />
        <div className="mt-6">
          <Button
            variant="outline"
            size="sm"
            aria-pressed={still}
            onClick={() => setStill((value) => !value)}
          >
            Static preview
          </Button>
        </div>
      </Container>
      <div className="mt-10 space-y-8">
        <div data-navigation-fixture="media">
          <ProjectNavigation
            sourceId="preview-specimen"
            headingAs="h3"
            nextProject={mediaSpecimen}
            nextPosition={mediaNavigation ?? undefined}
            previousProject={mediaNavigation?.previous}
            disableMotion={still}
            disableTransition={still}
          />
        </div>
        <div data-navigation-fixture="text">
          <ProjectNavigation
            sourceId="text-specimen"
            headingAs="h3"
            nextProject={relayProject}
            nextPosition={textNavigation ?? undefined}
            disableMotion={still}
            disableTransition={still}
          />
        </div>
        <div data-navigation-fixture="single">
          <ProjectNavigation sourceId="single-specimen" nextProject={null} disableMotion={still} />
        </div>
      </div>
    </Section>
  );
}
