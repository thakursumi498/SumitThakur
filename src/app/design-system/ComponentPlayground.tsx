import { EmptyState, ErrorState, LoadingIndicator, Skeleton } from "@/components/feedback";
import {
  FormField,
  FormSuccess,
  NumberedFormField,
  SelectField,
  TextArea,
  TextInput,
} from "@/components/forms";
import {
  Container,
  DarkContactCtaSection,
  EditorialGrid,
  EditorialIntroSection,
  GridColumn,
  Inline,
  Section,
  SplitContentSection,
  Stack,
  TimelineSection,
  type TimelineEntryItem,
} from "@/components/layout";
import { DeviceMockup, ImageReveal, PortraitFrame, VideoFrame } from "@/components/media";
import {
  BrandSignature,
  FooterNavigation,
  MenuTrigger,
  NavigationLink,
  SocialNavigation,
} from "@/components/navigation";
import {
  ProjectCard,
  ProjectMetadata,
  ProjectNavigation,
  ProjectPreview,
  ProjectRow,
} from "@/components/projects";
import {
  LocalTime,
  LocationIndicator,
  TechnologyGroupGrid,
  TechnologyMarquee,
} from "@/components/shared";
import {
  AnimatedHeading,
  EditorialText,
  MarqueeText,
  SectionHeading,
  SplitTextReveal,
} from "@/components/typography";
import {
  ArrowLink,
  ArrowUpRight,
  Button,
  CircularButton,
  Eyebrow,
  ICON_STROKE_WIDTH,
  SectionDivider,
  SocialLink,
  StatusIndicator,
} from "@/components/ui";
import { defineProject, getPublishedProjects } from "@/lib/projects";
import { allCandidateTechnologies, technologyCategories } from "@/data/skills";
import type { Project, SocialProfile } from "@/types";

const sampleSocialProfiles: readonly SocialProfile[] = [
  {
    id: "github",
    label: "GitHub (Sample)",
    href: "https://github.com",
    handle: "sample",
    status: "draft",
  },
  {
    id: "linkedin",
    label: "LinkedIn (Sample)",
    href: "https://linkedin.com",
    handle: "sample",
    status: "draft",
  },
  {
    id: "x",
    label: "X (Sample)",
    href: null,
    handle: null,
    status: "draft",
  },
];

const sampleMetadataProject: Project = defineProject({
  id: "sample-metadata-demo",
  slug: "staffsphere",
  title: "StaffSphere (Playground Sample)",
  summary: "HRMS and enterprise workforce management platform.",
  primaryCategory: "Enterprise SaaS",
  categories: ["full-stack", "digital-products"],
  technologies: ["Next.js", "TypeScript", "Tailwind CSS", "PostgreSQL"],
  role: "Full-Stack Architecture & Engineering (Sample)",
  year: "2026 (Sample)",
  status: "in-progress",
  caseStudyStatus: "partial",
  featured: true,
  published: true,
  displayOrder: 1,
  theme: {
    coverBackground: "#22242A",
  },
  links: {
    live: {
      label: "Live Website",
      url: "https://example.com",
      type: "live",
      visibility: "public",
    },
  },
});

const sampleTimelineEntries: readonly TimelineEntryItem[] = [
  {
    id: "sample-tl-1",
    period: "Sample Entry 01",
    meta: "Delhi NCR, India",
    title: "Full-Stack & SaaS Architecture (Playground Sample)",
    subtitle: "Editable timeline structure — zero fabricated dates",
    description:
      "Demonstrates chronological hairline separation, responsive column stacking, and typographic restraint across light and off-white surfaces.",
  },
  {
    id: "sample-tl-2",
    period: "Batch of 2027 (Verified)",
    meta: "GGSIPU · Delhi NCR",
    title: "B.Tech in Artificial Intelligence and Machine Learning",
    subtitle: "Guru Gobind Singh Indraprastha University",
    description:
      "Academic foundation in machine learning, applied AI systems, and software engineering.",
  },
];

const sampleServiceOptions = [
  { value: "fullstack", label: "Full-Stack Software Development" },
  { value: "saas", label: "Custom SaaS Development" },
  { value: "ai-automation", label: "AI & WhatsApp / Voice Automation" },
  { value: "creative-web", label: "Creative Website Development" },
] as const;

export function ComponentPlayground() {
  const catalogProjects = getPublishedProjects();
  const showcaseRows = catalogProjects.slice(0, 3);
  const showcaseCards = catalogProjects.slice(0, 2);
  const nextSampleProject = catalogProjects[1] ?? catalogProjects[0];

  return (
    <>
      {/* 08 — Navigation Foundations, Brand Signature, Availability & Time (Light + Dark Pair) */}
      <Section surface="light" spacing="lg" aria-labelledby="pg-navigation">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="pg-navigation"
              index="08"
              eyebrow="Component Playground — Prompt 04"
              title="Navigation, Signature, Status & Time"
              description="Monochromatic brand signature, route-aware links, floating menu trigger, configurable availability states, Delhi NCR location hanger, and hydration-safe IST clock."
            />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <div className="flex h-full flex-col justify-between gap-8 border border-[var(--color-border)] bg-[var(--color-background)] p-6 md:p-8">
                  <Stack gap="md">
                    <Eyebrow>Light Surface Navigation</Eyebrow>
                    <Inline gap="lg" justify="between">
                      <BrandSignature variant="code" />
                      <BrandSignature variant="name" />
                    </Inline>
                    <Inline gap="lg">
                      <NavigationLink href="/work">Work</NavigationLink>
                      <NavigationLink href="/about">About</NavigationLink>
                      <NavigationLink href="/experience">Experience</NavigationLink>
                      <NavigationLink href="/services">Services</NavigationLink>
                      <NavigationLink href="/contact">Contact</NavigationLink>
                    </Inline>
                    <Inline gap="lg">
                      <ArrowLink href="/work" direction="right">
                        Explore Work
                      </ArrowLink>
                      <ArrowLink href="/work" direction="left">
                        Back
                      </ArrowLink>
                      <SocialLink profile={sampleSocialProfiles[0]!} showIcon showArrow />
                    </Inline>
                  </Stack>

                  <Inline gap="md" align="center" justify="between">
                    <MenuTrigger variant="inline" />
                    <MenuTrigger variant="floating" />
                  </Inline>
                </div>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <div
                  data-surface="dark"
                  className="section-surface flex h-full flex-col justify-between gap-8 border border-[var(--color-border)] p-6 md:p-8"
                >
                  <Stack gap="md">
                    <Eyebrow>Dark Surface Navigation &amp; Footer Links</Eyebrow>
                    <Inline gap="lg" justify="between">
                      <BrandSignature variant="code" />
                      <MenuTrigger variant="inline" isOpen />
                    </Inline>
                    <FooterNavigation />
                    <SocialNavigation
                      profiles={sampleSocialProfiles}
                      showIcons
                      showUnverifiedDrafts
                    />
                  </Stack>

                  <Inline gap="lg" align="end" justify="between">
                    <LocationIndicator variant="inline" />
                    <LocalTime />
                  </Inline>
                </div>
              </GridColumn>
            </EditorialGrid>

            <SectionDivider />

            <EditorialGrid align="center">
              <GridColumn span={4} mdSpan={4} lgSpan={7}>
                <Stack gap="sm">
                  <Eyebrow>
                    Configurable Availability States (Sample States + Config Default)
                  </Eyebrow>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    <StatusIndicator status="available-work" pulse />
                    <StatusIndicator status="selected-projects" />
                    <StatusIndicator status="open-collaboration" />
                    <StatusIndicator status="unavailable" />
                  </div>
                </Stack>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={5}>
                <Stack gap="sm" align="start">
                  <Eyebrow>Hero Geographic Hanger &amp; Circular Icon CTA</Eyebrow>
                  <Inline gap="lg" align="center" className="mt-2">
                    <LocationIndicator variant="hanger" />
                    <CircularButton
                      size="md"
                      variant="blue"
                      icon={
                        <ArrowUpRight
                          className="h-4 w-4"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      }
                    >
                      View
                    </CircularButton>
                  </Inline>
                </Stack>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 09 — Editorial Typography Primitives & Marquee */}
      <Section surface="off-white" spacing="lg" aria-labelledby="pg-typography">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="pg-typography"
              index="09"
              eyebrow="Editorial Typography Primitives"
              title="AnimatedHeading, SplitTextReveal & MarqueeText"
              description="Animation-ready DOM boundaries that preserve full SSR readability and single-node screen-reader semantics."
            />

            <SplitTextReveal splitBy="lines" masked>
              <AnimatedHeading as="h3" size="statement" revealMode="lines">
                Typography, proportion, and restraint carry the interface before a single animation
                runs.
              </AnimatedHeading>
            </SplitTextReveal>

            <EditorialText size="lg" measure="editorial">
              EditorialText enforces disciplined reading measures across case study narratives,
              about essays, and architectural explanations while adapting cleanly to surface tokens.
            </EditorialText>

            <div className="border-t border-b border-[var(--color-border)] py-6">
              <MarqueeText
                text="Sumit Thakur"
                variant="editorial"
                durationSeconds={24}
                pauseOnHover
              />
            </div>
          </Stack>
        </Container>
      </Section>

      {/* 10 — Project Rows, Cards, Preview & Metadata */}
      <Section surface="light" spacing="lg" aria-labelledby="pg-projects">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="pg-projects"
              index="10"
              eyebrow="Project Presentation System"
              title="ProjectRow, ProjectCard, Preview & Metadata"
              description="Data-driven project showcases with desktop outward hover shift, mobile static captures, matte framing, and optional-field omission."
            />

            <div>
              <Eyebrow className="mb-4">ProjectRow (Desktop Shift / Mobile Capture)</Eyebrow>
              <ul>
                {showcaseRows.map((project, idx) => (
                  <ProjectRow key={project.id} project={project} index={idx} />
                ))}
              </ul>
            </div>

            <div>
              <Eyebrow className="mb-6">ProjectCard (Editorial Grid Mode)</Eyebrow>
              <EditorialGrid>
                {showcaseCards.map((project) => (
                  <GridColumn key={project.id} span={4} mdSpan={4} lgSpan={6}>
                    <ProjectCard project={project} showDescription />
                  </GridColumn>
                ))}
              </EditorialGrid>
            </div>

            <EditorialGrid align="start">
              <GridColumn span={4} mdSpan={4} lgSpan={5}>
                <Eyebrow className="mb-4">ProjectPreview Shell</Eyebrow>
                <ProjectPreview project={sampleMetadataProject} />
              </GridColumn>
              <GridColumn span={4} mdSpan={4} lgSpan={7}>
                <Eyebrow className="mb-4">
                  ProjectMetadata (Omits Unavailable Optional Fields — GitHub Hidden Here)
                </Eyebrow>
                <ProjectMetadata
                  project={sampleMetadataProject}
                  clientOrProduct="StaffSphere Enterprise"
                  columns={2}
                />
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 11 — Media Presentation & Device Mockups */}
      <Section surface="off-white" spacing="lg" aria-labelledby="pg-media">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="pg-media"
              index="11"
              eyebrow="Media Presentation"
              title="PortraitFrame, VideoFrame & DeviceMockup"
              description="Minimal architectural framing across desktop, laptop, tablet, and mobile devices plus accessible muted-only VideoFrame placeholders."
            />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={4}>
                <ImageReveal direction="up" parallaxSpeed={0.06}>
                  <PortraitFrame
                    src={null}
                    alt="Sumit Thakur editorial portrait slot"
                    variant="editorial"
                    caption="PortraitFrame (editorial 4:5, object-top framing)."
                  />
                </ImageReveal>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={8}>
                <Stack gap="lg">
                  <VideoFrame
                    src={null}
                    title="StaffSphere interactive walkthrough (Sample)"
                    caption="VideoFrame — explicit Play/Pause + Mute controls, never autoplays with sound."
                  />
                  <Inline gap="md" align="center">
                    <PortraitFrame
                      src={null}
                      alt="Sumit Thakur circular avatar slot"
                      variant="avatar"
                    />
                    <EditorialText size="sm" measure="reading">
                      Circular avatar variant reserved for the Contact header and global Footer CTA.
                    </EditorialText>
                  </Inline>
                </Stack>
              </GridColumn>
            </EditorialGrid>

            <EditorialGrid align="end">
              <GridColumn span={4} mdSpan={5} lgSpan={8}>
                <DeviceMockup
                  device="desktop"
                  src={null}
                  alt="Desktop browser mockup slot"
                  label="staffsphere.app (sample)"
                  caption="Desktop minimal browser bar — maximizes actual product visibility."
                />
              </GridColumn>
              <GridColumn span={4} mdSpan={3} lgSpan={4}>
                <DeviceMockup
                  device="mobile"
                  src={null}
                  alt="Mobile application mockup slot"
                  label="Mobile Flow"
                  caption="Mobile minimal bezel."
                />
              </GridColumn>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <DeviceMockup
                  device="laptop"
                  src={null}
                  alt="Laptop application mockup slot"
                  label="Relay Campaigns"
                  caption="Laptop minimal frame."
                />
              </GridColumn>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <DeviceMockup
                  device="tablet"
                  src={null}
                  alt="Tablet viewport mockup slot"
                  label="Property25 Marketplace"
                  caption="Tablet minimal frame."
                />
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 12 — Technology Display Components */}
      <Section surface="light" spacing="lg" aria-labelledby="pg-tech">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="pg-tech"
              index="12"
              eyebrow="Editable Candidate Stack (Draft)"
              title="Technology Marquee & Categorized Ledger"
              description="Controlled monochrome marquee with accessible Pause/Play toggle plus 5 categorized engineering rows — zero skill percentage bars."
            />

            <TechnologyMarquee items={allCandidateTechnologies} durationSeconds={40} />
            <TechnologyGroupGrid groups={technologyCategories} />
          </Stack>
        </Container>
      </Section>

      {/* 13 — Numbered Contact Form Components (Dark Surface) */}
      <Section surface="dark" spacing="lg" aria-labelledby="pg-forms">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="pg-forms"
              index="13"
              eyebrow="Editorial Contact Form Components"
              title="NumberedFormField, SelectField & Feedback"
              description="Transparent underline fields compatible with React Hook Form and Zod, shown in default, select, textarea, error, and success states."
            />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={8} lgSpan={8}>
                <form aria-label="Component playground contact fields">
                  <NumberedFormField index="01" id="pg-name" label="What's your name?" required>
                    <TextInput
                      id="pg-name"
                      name="name"
                      autoComplete="name"
                      placeholder="Your name here *"
                    />
                  </NumberedFormField>

                  <NumberedFormField
                    index="02"
                    id="pg-email"
                    label="What's your email?"
                    required
                    error="Sample validation state: please enter a valid email address."
                  >
                    <TextInput
                      id="pg-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      hasError
                      aria-describedby="pg-email-error"
                      placeholder="you@organization.com *"
                    />
                  </NumberedFormField>

                  <NumberedFormField
                    index="03"
                    id="pg-org"
                    label="What's your organization?"
                    optionalLabel="Optional"
                  >
                    <TextInput
                      id="pg-org"
                      name="organization"
                      autoComplete="organization"
                      placeholder="Organization name"
                    />
                  </NumberedFormField>

                  <NumberedFormField
                    index="04"
                    id="pg-services"
                    label="What services are you looking for?"
                    required
                  >
                    <SelectField
                      id="pg-services"
                      name="services"
                      placeholder="Select primary discipline"
                      options={sampleServiceOptions}
                    />
                  </NumberedFormField>

                  <NumberedFormField
                    index="05"
                    id="pg-project"
                    label="Tell me about your project."
                    required
                    hint="Share scope, goals, and ideal timeline."
                  >
                    <TextArea
                      id="pg-project"
                      name="message"
                      placeholder="Describe your product, automation workflow, or engineering challenge..."
                    />
                  </NumberedFormField>
                </form>
              </GridColumn>

              <GridColumn span={4} mdSpan={8} lgSpan={4}>
                <Stack gap="lg">
                  <FormSuccess message="Sample confirmation: your inquiry has been logged cleanly for Sumit Thakur." />
                  <FormField
                    id="pg-light-input"
                    label="Standalone FormField"
                    optionalLabel="Optional"
                    hint="Compact non-numbered variant for secondary forms."
                  >
                    <TextInput id="pg-light-input" placeholder="Budget estimate (optional)" />
                  </FormField>
                </Stack>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 14 — Feedback & State Primitives */}
      <Section surface="light" spacing="lg" aria-labelledby="pg-feedback">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="pg-feedback"
              index="14"
              eyebrow="Feedback Primitives"
              title="Loading, Skeleton, Empty & Error States"
              description="Restrained architectural feedback components free of dashboard spinners."
            />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={4}>
                <Stack gap="md">
                  <Eyebrow>LoadingIndicator &amp; Skeleton</Eyebrow>
                  <LoadingIndicator label="Preparing case study" />
                  <Stack gap="sm" className="mt-2">
                    <Skeleton variant="heading" />
                    <Skeleton variant="line" />
                    <Skeleton variant="line" className="w-2/3" />
                  </Stack>
                </Stack>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={4}>
                <EmptyState
                  eyebrow="Empty Filter Result"
                  title="No matching projects yet"
                  description="Clear the active filter to view all projects in the archive."
                  action={
                    <Button variant="outline" size="sm">
                      Reset Filter
                    </Button>
                  }
                />
              </GridColumn>

              <GridColumn span={4} mdSpan={8} lgSpan={4}>
                <ErrorState
                  eyebrow="Recoverable Fault"
                  title="Unable to reach service"
                  description="Retry the action or email directly using the verified address."
                  action={
                    <Button variant="charcoal" size="sm">
                      Retry
                    </Button>
                  }
                />
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 15 — Reusable Section Pattern Compositions */}
      <EditorialIntroSection
        index="15A"
        eyebrow="Reusable Pattern — EditorialIntroSection"
        statement="I build digital products, intelligent systems, and meaningful web experiences."
        description="Sample editorial introduction pairing asymmetric statement typography with a circular magnetic-ready CTA."
        cta={
          <CircularButton href="/about" size="lg" variant="charcoal">
            About me
          </CircularButton>
        }
      />

      <SplitContentSection
        index="15B"
        eyebrow="Reusable Pattern — SplitContentSection"
        title="Reversible text and media composition"
        body="Supports symmetric 6-6 or asymmetric 7-5 / 5-7 ratios with reverseOnDesktop for rhythmic editorial storytelling across case studies and About sections."
        media={
          <PortraitFrame
            src={null}
            alt="SplitContentSection sample media frame"
            variant="editorial"
          />
        }
      />

      <TimelineSection
        index="15C"
        eyebrow="Reusable Pattern — TimelineSection"
        title="Chronological Hairline Timeline"
        entries={sampleTimelineEntries}
      />

      {nextSampleProject ? (
        <ProjectNavigation nextProject={nextSampleProject} totalProjects={catalogProjects.length} />
      ) : null}

      <DarkContactCtaSection
        eyebrow="Reusable Pattern — DarkContactCtaSection"
        heading="Let's work together"
        contactInfo={
          <Inline gap="xl" justify="between">
            <LocationIndicator variant="inline" />
            <LocalTime />
          </Inline>
        }
      />
    </>
  );
}
