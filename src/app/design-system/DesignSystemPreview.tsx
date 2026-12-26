import {
  Container,
  EditorialGrid,
  FullBleed,
  GridColumn,
  Inline,
  Section,
  Stack,
} from "@/components/layout";
import { DisplayHeading, MediaFrame, SectionHeading } from "@/components/shared";
import {
  ArrowDown,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Button,
  CircularButton,
  ContactButton,
  Download,
  ExternalLink,
  Eyebrow,
  FilterButton,
  GithubSocialIcon,
  GridViewIcon,
  ICON_STROKE_WIDTH,
  IconButton,
  InstagramSocialIcon,
  LinkedinSocialIcon,
  ListViewIcon,
  MagneticButton,
  Mail,
  MapPin,
  OutlineButton,
  SectionDivider,
  StatusIndicator,
  TextLink,
  TwoLineMenuIcon,
  WireframeGlobeIcon,
  X,
  XSocialIcon,
} from "@/components/ui";
import { MOTION_TOKENS } from "@/lib/animations";
import { ExperiencePlayground } from "./ExperiencePlayground";
import { AboutPlayground } from "./AboutPlayground";
import { AnimationPlayground } from "./AnimationPlayground";
import { BiographyPlayground } from "./BiographyPlayground";
import { CaseStudyPlayground } from "./CaseStudyPlayground";
import { ComponentPlayground } from "./ComponentPlayground";
import { CredentialsPlayground } from "./CredentialsPlayground";
import { PersonalIdentityPlayground } from "./PersonalIdentityPlayground";
import { SkillsPlayground } from "./SkillsPlayground";
import { EcosystemPlayground } from "./EcosystemPlayground";
import { ServicesPlayground } from "./ServicesPlayground";
import { ProcessPlayground } from "./ProcessPlayground";
import { FAQCollaborationPlayground } from "./FAQCollaborationPlayground";
import { HeroDetailsPlayground } from "./HeroDetailsPlayground";
import { HeroMotionPlayground } from "./HeroMotionPlayground";
import { InteractionPlayground } from "./InteractionPlayground";
import { IntroductionPlayground } from "./IntroductionPlayground";
import { NavigationPlayground } from "./NavigationPlayground";
import { PreloaderPlayground } from "./PreloaderPlayground";
import { ProjectMediaPlayground } from "./ProjectMediaPlayground";
import { ProjectNavigationPlayground } from "./ProjectNavigationPlayground";
import { ProjectShowcasePlayground } from "./ProjectShowcasePlayground";
import { ProjectStorytellingPlayground } from "./ProjectStorytellingPlayground";
import { ScrollPlayground } from "./ScrollPlayground";
import { WorkArchivePlayground } from "./WorkArchivePlayground";

const coreSwatches = [
  { name: "Charcoal Black", hex: "#1C1D20", token: "--color-charcoal", darkText: false },
  { name: "Deep Black", hex: "#101113", token: "--color-deep-black", darkText: false },
  { name: "Pure White", hex: "#FFFFFF", token: "--color-white", darkText: true },
  { name: "Off White", hex: "#F1F1F1", token: "--color-off-white", darkText: true },
  { name: "Neutral Grey", hex: "#999D9E", token: "--color-neutral-grey", darkText: true },
  { name: "Electric Blue", hex: "#455CE9", token: "--color-electric-blue", darkText: false },
  { name: "Light Border", hex: "#D8D8D8", token: "--color-border-light-raw", darkText: true },
  { name: "Dark Border", hex: "#38393C", token: "--color-border-dark-raw", darkText: false },
  { name: "Muted Dark Text", hex: "#66686B", token: "--color-muted-dark-text", darkText: false },
  { name: "Muted Light Text", hex: "#B5B7BA", token: "--color-muted-light-text", darkText: true },
] as const;

const spacingScale = [
  { token: "--space-2xs", rem: "0.25rem", px: "4px" },
  { token: "--space-xs", rem: "0.5rem", px: "8px" },
  { token: "--space-sm", rem: "0.75rem", px: "12px" },
  { token: "--space-md", rem: "1.25rem", px: "20px" },
  { token: "--space-lg", rem: "2rem", px: "32px" },
  { token: "--space-xl", rem: "3rem", px: "48px" },
  { token: "--space-2xl", rem: "4.5rem", px: "72px" },
  { token: "--space-3xl", rem: "7rem", px: "112px" },
  { token: "--space-4xl", rem: "10rem", px: "160px" },
] as const;

export function DesignSystemPreview() {
  return (
    <>
      {/* 00 — Editorial Specimen Hero */}
      <Section surface="dark" spacing="lg">
        <Container>
          <Stack gap="lg">
            <Inline justify="between" align="center">
              <Eyebrow index="DS">Development Specimen — Prompt 03</Eyebrow>
              <StatusIndicator
                status="available"
                label="Development environment only (404 in production)"
              />
            </Inline>

            <DisplayHeading variant="page">Editorial Design System</DisplayHeading>

            <EditorialGrid>
              <GridColumn span={4} mdSpan={6} lgSpan={7}>
                <p className="type-body-lg text-[var(--color-text-secondary)]">
                  Visual verification specimen for Sumit Thakur&apos;s portfolio: monochromatic
                  editorial hierarchy, optical-size DM Sans typography, fluid spacing, alternating
                  surfaces, and strategic Electric Blue accents.
                </p>
              </GridColumn>
              <GridColumn
                span={4}
                mdSpan={2}
                lgSpan={4}
                lgStart={9}
                className="flex items-end lg:justify-end"
              >
                <TextLink href="/" variant="underline">
                  Return to Portfolio Home
                </TextLink>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 01 — Colour & Semantic Surface System */}
      <Section surface="light" spacing="lg" aria-labelledby="ds-colours">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-colours"
              index="01"
              eyebrow="Colour Architecture"
              title="Monochromatic Restraint & Electric Blue"
              description="Ten core primitives mapped to sixteen semantic CSS variables across contextual surfaces — without a user theme switcher."
            />

            <EditorialGrid density="tight">
              {coreSwatches.map((swatch) => (
                <GridColumn key={swatch.token} span={2} mdSpan={4} lgSpan={3}>
                  <div className="border border-[var(--color-border)]">
                    <div
                      className="flex h-28 items-end justify-between p-4"
                      style={{
                        backgroundColor: swatch.hex,
                        color: swatch.darkText ? "#1C1D20" : "#FFFFFF",
                      }}
                    >
                      <span className="type-meta tabular-nums">{swatch.hex}</span>
                    </div>
                    <div className="bg-[var(--color-background)] p-4">
                      <p className="type-body-sm font-medium text-[var(--color-text-primary)]">
                        {swatch.name}
                      </p>
                      <p className="type-caption mt-1 text-[var(--color-text-secondary)]">
                        {swatch.token}
                      </p>
                    </div>
                  </div>
                </GridColumn>
              ))}
            </EditorialGrid>

            <SectionDivider />

            <div>
              <Eyebrow className="mb-6">Contextual Surface Alternation</Eyebrow>
              <EditorialGrid density="tight">
                {(
                  [
                    {
                      surface: "light",
                      label: "Light (#FFFFFF)",
                      note: "Primary editorial canvas for Work rows & Case Studies.",
                    },
                    {
                      surface: "off-white",
                      label: "Off White (#F1F1F1)",
                      note: "Secondary light rhythm for Introduction & Experience.",
                    },
                    {
                      surface: "neutral",
                      label: "Neutral Grey (#999D9E)",
                      note: "Fullscreen Hero canvas behind editorial portrait & marquee.",
                    },
                    {
                      surface: "dark",
                      label: "Charcoal (#1C1D20)",
                      note: "Contact experience, navigation drawer & global footer CTA.",
                    },
                  ] as const
                ).map((item) => (
                  <GridColumn key={item.surface} span={4} mdSpan={4} lgSpan={3}>
                    <div
                      data-surface={item.surface}
                      className="section-surface flex h-full flex-col justify-between gap-6 border border-[var(--color-border)] p-6"
                    >
                      <div>
                        <p className="type-meta text-[var(--color-text-secondary)]">
                          data-surface=&quot;{item.surface}&quot;
                        </p>
                        <p className="type-heading-sm mt-3 text-[var(--color-text-primary)]">
                          {item.label}
                        </p>
                        <p className="type-body-sm mt-2 text-[var(--color-text-secondary)]">
                          {item.note}
                        </p>
                      </div>
                      <Inline gap="sm">
                        <span className="type-caption text-[var(--color-success)]">Success</span>
                        <span className="type-caption text-[var(--color-error)]">Error</span>
                        <span className="type-caption text-[var(--color-accent-text)]">Accent</span>
                      </Inline>
                    </div>
                  </GridColumn>
                ))}
              </EditorialGrid>
            </div>
          </Stack>
        </Container>
      </Section>

      {/* 02 — Complete Fluid Typography Scale (14 Categories) */}
      <Section surface="off-white" spacing="lg" aria-labelledby="ds-typography">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-typography"
              index="02"
              eyebrow="Primary Typeface — DM Sans (Variable opsz)"
              title="Fluid Typographic Hierarchy"
              description="Fourteen editorial text roles scaled cleanly with clamp() across 320px through 2560px viewports with tight display optical tracking."
            />

            <div className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
              <div className="py-8">
                <Eyebrow index="01">Cinematic Display — .type-cinematic</Eyebrow>
                <p className="type-cinematic mt-4 text-[var(--color-text-primary)]">Sumit Thakur</p>
              </div>

              <div className="py-8">
                <Eyebrow index="02">
                  Hero Name Marquee (Clipped Container) — .type-hero-marquee
                </Eyebrow>
                <FullBleed
                  clipOverflow
                  className="mt-4 bg-[var(--color-neutral-grey)] bg-[linear-gradient(to_top,rgba(28,29,32,0.34),rgba(28,29,32,0.16))] py-6"
                >
                  <p className="type-hero-marquee text-[var(--color-white)]">
                    Sumit Thakur — Sumit Thakur —
                  </p>
                </FullBleed>
              </div>

              <div className="py-8">
                <Eyebrow index="03">Page Title — .type-page-title</Eyebrow>
                <p className="type-page-title mt-4 text-[var(--color-text-primary)]">
                  Selected Digital Systems
                </p>
              </div>

              <div className="py-8">
                <Eyebrow index="04">Section Heading — .type-section-heading</Eyebrow>
                <p className="type-section-heading mt-4 text-[var(--color-text-primary)]">
                  Engineering meets editorial craft
                </p>
              </div>

              <div className="py-8">
                <Eyebrow index="05">Large Editorial Statement — .type-editorial-statement</Eyebrow>
                <p className="type-editorial-statement mt-4 max-w-4xl text-[var(--color-text-primary)]">
                  I don&apos;t just build websites. I build digital products, intelligent systems,
                  and meaningful experiences.
                </p>
              </div>

              <div className="py-8">
                <Eyebrow index="06">Project Title — .type-project-title</Eyebrow>
                <p className="type-project-title mt-4 text-[var(--color-text-primary)]">
                  StaffSphere · Relay · Property25
                </p>
              </div>

              <div className="grid gap-8 py-8 md:grid-cols-2">
                <div>
                  <Eyebrow index="07">Body Large — .type-body-lg</Eyebrow>
                  <p className="type-body-lg mt-3 text-[var(--color-text-primary)]">
                    Production web architectures, AI voice workflows, and SaaS systems built with
                    clarity, speed, and long-term maintainability.
                  </p>
                </div>
                <div>
                  <Eyebrow index="08">Body Regular — .type-body</Eyebrow>
                  <p className="type-body mt-3 text-[var(--color-text-secondary)]">
                    Balanced measure and optical spacing preserve reading comfort across technical
                    case studies, architecture notes, and personal background essays without heavy
                    weights.
                  </p>
                </div>
              </div>

              <div className="grid gap-8 py-8 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <Eyebrow index="09">Small Descriptive — .type-body-sm</Eyebrow>
                  <p className="type-body-sm mt-3 text-[var(--color-text-secondary)]">
                    Enterprise HRMS · Delhi NCR, India · Batch of 2027
                  </p>
                </div>
                <div>
                  <Eyebrow index="10">Navigation Text — .type-nav</Eyebrow>
                  <p className="type-nav mt-3 text-[var(--color-text-primary)]">
                    Work · About · Experience · Services · Contact
                  </p>
                </div>
                <div>
                  <Eyebrow index="11">Metadata — .type-meta</Eyebrow>
                  <p className="type-meta mt-3 text-[var(--color-text-secondary)]">
                    01 / FULL-STACK &amp; AI SYSTEMS — IST 13:15
                  </p>
                </div>
                <div>
                  <Eyebrow index="12">Form Labels — .type-form-label</Eyebrow>
                  <p className="type-form-label mt-3 text-[var(--color-text-primary)]">
                    What&apos;s your organization?
                  </p>
                </div>
                <div>
                  <Eyebrow index="13">Button Labels — .type-button</Eyebrow>
                  <p className="type-button mt-3 text-[var(--color-text-primary)]">
                    Get in touch · Send it! · More work
                  </p>
                </div>
                <div>
                  <Eyebrow index="14">Captions — .type-caption</Eyebrow>
                  <p className="type-caption mt-3 text-[var(--color-text-secondary)]">
                    Fig. 01 — Fluid editorial viewport verification across 10 breakpoints.
                  </p>
                </div>
              </div>
            </div>
          </Stack>
        </Container>
      </Section>

      {/* 03 — Responsive Spacing & 4/8/12-Column Editorial Grid */}
      <Section surface="light" spacing="lg" aria-labelledby="ds-grid">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-grid"
              index="03"
              eyebrow="Layout & Rhythm"
              title="Spacing Scale & Editorial Grid"
              description="4 columns on mobile, 8 columns on tablet, and 12 columns on desktop with generous responsive container gutters."
            />

            <Stack gap="sm">
              <Eyebrow>
                Asymmetric 7 + 5 Editorial Split (4/4 mobile · 5/3 tablet · 7/5 desktop)
              </Eyebrow>
              <EditorialGrid>
                <GridColumn span={4} mdSpan={5} lgSpan={7}>
                  <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                    <p className="type-meta text-[var(--color-text-secondary)]">Primary Column</p>
                    <p className="type-body-sm mt-2 text-[var(--color-text-primary)]">
                      span=4 / mdSpan=5 / lgSpan=7 — Editorial statements, project narratives, and
                      contact form column.
                    </p>
                  </div>
                </GridColumn>
                <GridColumn span={4} mdSpan={3} lgSpan={5}>
                  <div className="h-full border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
                    <p className="type-meta text-[var(--color-text-secondary)]">Secondary Column</p>
                    <p className="type-body-sm mt-2 text-[var(--color-text-primary)]">
                      span=4 / mdSpan=3 / lgSpan=5 — Supporting copy, circular CTA anchor, and
                      metadata column.
                    </p>
                  </div>
                </GridColumn>
              </EditorialGrid>
            </Stack>

            <Stack gap="sm">
              <Eyebrow>Fluid Spacing Tokens (--space-2xs through --space-4xl)</Eyebrow>
              <div className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
                {spacingScale.map((item) => (
                  <div key={item.token} className="grid grid-cols-12 items-center gap-4 py-3">
                    <span className="type-caption col-span-5 text-[var(--color-text-primary)] sm:col-span-3">
                      {item.token}
                    </span>
                    <span className="type-caption col-span-3 text-[var(--color-text-secondary)] sm:col-span-2">
                      {item.px}
                    </span>
                    <div className="col-span-4 sm:col-span-7">
                      <div
                        aria-hidden="true"
                        className="h-2.5 bg-[var(--color-charcoal)]"
                        style={{ width: `min(100%, var(${item.token}))` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Stack>
          </Stack>
        </Container>
      </Section>

      {/* 04 — Button System & Iconography (Light Surface) */}
      <Section surface="off-white" spacing="lg" aria-labelledby="ds-buttons">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-buttons"
              index="04"
              eyebrow="Interactive Foundations"
              title="Buttons, Links & Iconography"
              description="Tactile circular CTAs, pill controls, filter buttons, minimal text links, and Lucide + custom editorial SVG icons. Magnetic engine hooks prepared for Prompt 09."
            />

            <Stack gap="md">
              <Eyebrow>
                Circular Buttons (sm 64–80px · md 100–120px · lg 140–180px · cta up to 200px)
              </Eyebrow>
              <Inline gap="lg" align="center">
                <MagneticButton>
                  <CircularButton size="sm" variant="charcoal">
                    Go
                  </CircularButton>
                </MagneticButton>
                <MagneticButton>
                  <CircularButton size="md" variant="outline">
                    Explore
                  </CircularButton>
                </MagneticButton>
                <MagneticButton>
                  <CircularButton size="lg" variant="charcoal">
                    About me
                  </CircularButton>
                </MagneticButton>
                <MagneticButton>
                  <ContactButton href="/contact">Get in touch</ContactButton>
                </MagneticButton>
              </Inline>
            </Stack>

            <SectionDivider />

            <Stack gap="md">
              <Eyebrow>Pill, Outline, Filter, Loading &amp; Disabled States</Eyebrow>
              <Inline gap="md">
                <Button variant="charcoal">Primary Action</Button>
                <Button variant="blue">Electric Blue</Button>
                <OutlineButton href="/work">More work</OutlineButton>
                <Button variant="charcoal" loading>
                  Sending
                </Button>
                <Button variant="outline" disabled>
                  Disabled
                </Button>
              </Inline>

              <Inline gap="sm" className="mt-2">
                <FilterButton label="All" count={6} active />
                <FilterButton label="Full-Stack" count={4} />
                <FilterButton label="AI & Automation" count={2} />
                <FilterButton label="SaaS" count={2} />
                <IconButton aria-label="List view" variant="outline" pressed>
                  <ListViewIcon />
                </IconButton>
                <IconButton aria-label="Grid view" variant="outline" pressed={false}>
                  <GridViewIcon />
                </IconButton>
              </Inline>
            </Stack>

            <SectionDivider />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={5}>
                <Stack gap="md">
                  <Eyebrow>Editorial Text Links</Eyebrow>
                  <Inline gap="lg">
                    <TextLink href="/work" variant="dot" active>
                      Work (Active)
                    </TextLink>
                    <TextLink href="/about" variant="dot">
                      About
                    </TextLink>
                    <TextLink href="/contact" variant="underline">
                      Contact Underline
                    </TextLink>
                    <TextLink
                      href="https://dennissnellenberg.com"
                      variant="underline"
                      external
                      showExternalIcon
                    >
                      Reference
                    </TextLink>
                  </Inline>
                </Stack>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={7}>
                <Stack gap="md">
                  <Eyebrow>Minimal Iconography (Consistent 1.5px Stroke)</Eyebrow>
                  <Inline gap="md" className="text-[var(--color-text-primary)]">
                    <TwoLineMenuIcon />
                    <X className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    <WireframeGlobeIcon />
                    <MapPin
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <ArrowRight
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <ArrowLeft
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <ArrowDown
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <ArrowUpRight
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <ArrowDownRight
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <ExternalLink
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <Download
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <Mail className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                    <GithubSocialIcon />
                    <LinkedinSocialIcon />
                    <InstagramSocialIcon />
                    <XSocialIcon />
                    <ListViewIcon />
                    <GridViewIcon />
                  </Inline>
                </Stack>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 05 — Dark Surface Form Field Foundations & Intersecting Circular CTA */}
      <Section surface="dark" spacing="lg" aria-labelledby="ds-form">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-form"
              index="05"
              eyebrow="Dark Editorial Surface & Form Foundations"
              title="Numbered Contact Fields"
              description="Preview of the dark charcoal enquiry typography, accessible label bindings, focus-within Electric Blue underline, and validation state."
            />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={8} lgSpan={8}>
                <form
                  aria-label="Design system form field preview"
                  className="border-t border-[var(--color-border)]"
                >
                  <div className="ds-field-underline grid grid-cols-12 gap-4 border-b border-[var(--color-border)] py-7">
                    <span className="type-meta col-span-2 pt-1.5 text-[var(--color-text-muted)] sm:col-span-1">
                      01
                    </span>
                    <div className="col-span-10 sm:col-span-11">
                      <label
                        htmlFor="ds-name"
                        className="type-form-label block text-[var(--color-text-primary)]"
                      >
                        What&apos;s your name?
                      </label>
                      <input
                        id="ds-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        placeholder="Aarav Mehta *"
                        className="type-body-lg mt-3 min-h-12 w-full bg-transparent py-2 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none forced-colors:focus:outline-solid"
                      />
                    </div>
                  </div>

                  <div className="ds-field-underline grid grid-cols-12 gap-4 border-b border-[var(--color-border)] py-7">
                    <span className="type-meta col-span-2 pt-1.5 text-[var(--color-text-muted)] sm:col-span-1">
                      02
                    </span>
                    <div className="col-span-10 sm:col-span-11">
                      <label
                        htmlFor="ds-email"
                        className="type-form-label block text-[var(--color-text-primary)]"
                      >
                        What&apos;s your email?
                      </label>
                      <input
                        id="ds-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        placeholder="hello@company.com *"
                        aria-invalid="true"
                        aria-describedby="ds-email-error"
                        className="type-body-lg mt-3 min-h-12 w-full bg-transparent py-2 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:outline-none forced-colors:focus:outline-solid"
                      />
                      <p
                        id="ds-email-error"
                        className="type-body-sm mt-2 text-[var(--color-error)]"
                      >
                        Validation preview: Please provide a valid email address.
                      </p>
                    </div>
                  </div>
                </form>

                <div className="mt-10">
                  <SectionDivider
                    accentSlot={
                      <ContactButton size="lg" variant="blue">
                        Send it!
                      </ContactButton>
                    }
                  />
                </div>
              </GridColumn>

              <GridColumn span={4} mdSpan={8} lgSpan={3} lgStart={10}>
                <Stack gap="lg">
                  <div>
                    <Eyebrow>Dark Surface Buttons</Eyebrow>
                    <Inline gap="sm" className="mt-4">
                      <Button variant="white" size="sm">
                        White Filled
                      </Button>
                      <OutlineButton size="sm">Outline Dark</OutlineButton>
                    </Inline>
                  </div>
                  <div>
                    <Eyebrow>Icon Trigger</Eyebrow>
                    <Inline gap="sm" className="mt-4">
                      <IconButton aria-label="Open navigation drawer" variant="blue" size="lg">
                        <TwoLineMenuIcon />
                      </IconButton>
                      <IconButton aria-label="Close modal" variant="outline" size="md">
                        <X className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      </IconButton>
                    </Inline>
                  </div>
                </Stack>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 06 — MediaFrame Aspect Ratio System */}
      <Section surface="light" spacing="lg" aria-labelledby="ds-media">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-media"
              index="06"
              eyebrow="Image & Media Proportions"
              title="MediaFrame Aspect Ratios"
              description="Sharp architectural frames preserving aspect ratios with parallax/reveal hooks and explicit development placeholders until authentic photography and product screenshots are added."
            />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={4}>
                <MediaFrame
                  src={null}
                  alt="1:1 Square Editorial Frame"
                  aspectRatio="1:1"
                  placeholderLabel="Avatar / Tile"
                  caption="1:1 — Mobile project tiles and square previews."
                />
              </GridColumn>
              <GridColumn span={4} mdSpan={4} lgSpan={4}>
                <MediaFrame
                  src={null}
                  alt="4:5 Editorial Portrait Frame"
                  aspectRatio="4:5"
                  placeholderLabel="Portrait Slot"
                  parallax
                  caption="4:5 — Hero & About vertical photography."
                />
              </GridColumn>
              <GridColumn span={4} mdSpan={8} lgSpan={4}>
                <MediaFrame
                  src={null}
                  alt="4:3 Work Archive Frame"
                  aspectRatio="4:3"
                  placeholderLabel="Work Preview"
                  reveal
                  caption="4:3 — Selected Work floating matte preview."
                />
              </GridColumn>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <MediaFrame
                  src={null}
                  alt="3:2 Editorial Composition"
                  aspectRatio="3:2"
                  placeholderLabel="Editorial Capture"
                  caption="3:2 — Full-width editorial showcase."
                />
              </GridColumn>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <MediaFrame
                  src={null}
                  alt="16:9 Desktop Product Capture"
                  aspectRatio="16:9"
                  placeholderLabel="Desktop Screen"
                  caption="16:9 — SaaS dashboards & walkthrough videos."
                />
              </GridColumn>
              <GridColumn span={4} mdSpan={8} lgSpan={12}>
                <MediaFrame
                  src={null}
                  alt="21:9 Cinematic Case Study Banner"
                  aspectRatio="21:9"
                  placeholderLabel="Cinematic Banner"
                  parallax
                  caption="21:9 — Wide atmospheric breaks inside Case Studies."
                />
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* 07 — Motion & Z-Index Token Ledger */}
      <Section surface="deep-dark" spacing="lg" aria-labelledby="ds-motion">
        <Container>
          <Stack gap="xl">
            <SectionHeading
              id="ds-motion"
              index="07"
              eyebrow="Centralized Engineering Tokens"
              title="Motion & Z-Index Standards"
              description="Unified durations, GSAP/CSS easing curves, and deterministic stacking layers (0 to 100)."
            />

            <EditorialGrid>
              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <Eyebrow className="mb-4">Motion Durations &amp; Easings</Eyebrow>
                <dl className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
                  {Object.entries(MOTION_TOKENS.durationsMs).map(([name, ms]) => (
                    <div key={name} className="flex items-baseline justify-between gap-4 py-3">
                      <dt className="type-body-sm text-[var(--color-text-primary)]">{name}</dt>
                      <dd className="type-caption text-[var(--color-text-secondary)] tabular-nums">
                        {ms}ms ({ms / 1000}s)
                      </dd>
                    </div>
                  ))}
                </dl>
              </GridColumn>

              <GridColumn span={4} mdSpan={4} lgSpan={6}>
                <Eyebrow className="mb-4">Standardized Z-Index Ladder</Eyebrow>
                <dl className="divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]">
                  {Object.entries(MOTION_TOKENS.layers).map(([layer, z]) => (
                    <div key={layer} className="flex items-baseline justify-between gap-4 py-3">
                      <dt className="type-body-sm text-[var(--color-text-primary)]">{layer}</dt>
                      <dd className="type-caption text-[var(--color-text-secondary)] tabular-nums">
                        z-index: {z}
                      </dd>
                    </div>
                  ))}
                </dl>
              </GridColumn>
            </EditorialGrid>
          </Stack>
        </Container>
      </Section>

      {/* Prompt 04 — Reusable Component Library Playground */}
      <ComponentPlayground />

      {/* Prompt 05 — Motion & Animation System Playground */}
      <AnimationPlayground />

      {/* Prompt 06 — Cinematic Multilingual Preloader Playground */}
      <PreloaderPlayground />

      {/* Prompt 07 — Advanced Smooth Scrolling & Scroll Architecture Playground */}
      <ScrollPlayground />

      {/* Prompt 09 — Pointer, Cursor, Magnetic & Hover Interactions Playground */}
      <InteractionPlayground />

      {/* Prompt 10 — Global Navigation, Floating Menu & Curved Overlay Playground */}
      <NavigationPlayground />

      {/* Prompt 12 — Cinematic Hero Motion & Seamless Marquee Playground */}
      <HeroMotionPlayground />

      {/* Prompt 13 — Animated 3D Wireframe Globe, Location Badge & Availability Playground */}
      <HeroDetailsPlayground />

      {/* Prompt 14 — Editorial Personal Introduction & Circular Magnetic CTA Playground */}
      <IntroductionPlayground />

      {/* Prompt 15 — Editorial Selected Work & Floating Project Preview Playground */}
      <ProjectShowcasePlayground />

      {/* Prompt 16 — Dedicated Work Archive, Filters & GSAP Flip Playground */}
      <WorkArchivePlayground />

      {/* Prompt 17 — Dynamic Project Case Study Architecture Playground */}
      <CaseStudyPlayground />

      {/* Prompt 18 — Cinematic Project Media System Playground */}
      <ProjectMediaPlayground />

      <ProjectStorytellingPlayground />

      <ProjectNavigationPlayground />

      {/* Prompt 21 — About Page & Personal Branding System Playground */}
      <AboutPlayground />

      {/* Prompt 22 — Biography & Editorial Storytelling System Playground */}
      <BiographyPlayground />

      <ExperiencePlayground />

      {/* Prompt 24 — Education, Credentials, Awards & Milestones Playground */}
      <CredentialsPlayground />

      {/* Prompt 25 — Personal Identity, Philosophy, Values, Lifestyle & About Conclusion Playground */}
      <PersonalIdentityPlayground />

      {/* Prompt 26 — Skills & Technology Ecosystem Playground */}
      <SkillsPlayground />

      {/* Prompt 27 — Interactive Technology Ecosystem & Constellation Playground */}
      <EcosystemPlayground />

      {/* Prompt 28 — Editorial Services Experience Playground */}
      <ServicesPlayground />

      {/* Prompt 29 — Service Delivery Methodology & Process Playground */}
      <ProcessPlayground />

      {/* Prompt 30 — Editorial FAQ & Collaboration Playground */}
      <FAQCollaborationPlayground />
    </>
  );
}
