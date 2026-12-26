import { ExperiencePage } from "@/components/experience";
import { AboutExperiencePreview } from "@/components/about/AboutExperiencePreview";
import { Container } from "@/components/layout/Container";
import { getExperiencePageData } from "@/lib/experience/registry";
import type { ProfessionalExperience } from "@/types";

// Fictional data exists only in this development-only server module. Fixed calendar for repeatable checks.
const published = {
  contentStatus: "verified",
  published: true,
  publicationState: "published",
} as const;
const tasks = (...items: string[]) => items.map((text) => ({ ...published, text }));

// Clearly labeled fictional geometric emblem strictly for dev playground logo verification (never in public/).
const EXAMPLE_STUDIO_SPECIMEN_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">' +
      '<rect x="1" y="1" width="62" height="62" rx="4" fill="#1C1D20" stroke="#1C1D20" stroke-width="2"/>' +
      '<circle cx="32" cy="32" r="14" stroke="#FFFFFF" stroke-width="2.5"/>' +
      '<circle cx="44" cy="20" r="4" fill="#455CE9"/>' +
      "</svg>"
  );

const roles: ProfessionalExperience[] = [
  {
    ...published,
    id: "example-platform",
    slug: "example-platform",
    organizationId: "studio",
    roleTitle: "Platform Engineer",
    employmentType: "full-time",
    workArrangement: "hybrid",
    location: "Example City",
    period: { startDate: "2025-03", isCurrent: true, datePrecision: "month" },
    summary:
      "Built scheduling tools for a community workshop. Coordinators use the weekly calendar to reserve equipment and find a suitable space for each class.",
    responsibilities: tasks(
      "Maintained the calendar and booking forms.",
      "Reviewed changes to the reservation API.",
      "Tested the booking flow with keyboard users."
    ),
    contributions: [
      {
        ...published,
        title: "Conflict detection",
        summary: "Checked equipment availability before a coordinator could confirm a reservation.",
        technicalContext:
          "Server-side transactional slot checks preventing overlapping bookings across shared rooms.",
      },
      {
        ...published,
        title: "Calendar navigation",
        summary: "Kept keyboard focus on the selected day when visitors changed weeks.",
      },
    ],
    achievements: [
      {
        ...published,
        text: "Released a keyboard-accessible booking flow for the workshop.",
        evidenceId: "fictional-evidence-only",
        measurement: {
          metric: "Median reservation confirmation time",
          unit: "ms",
          baseline: 640,
          result: 210,
          period: "Q1 2026 — fictional specimen",
          approved: true,
        },
      },
    ],
    technologyIds: ["react", "typescript", "postgresql"],
    relatedProjectIds: ["staffsphere"],
  },
  {
    ...published,
    id: "example-web",
    slug: "example-web",
    organizationId: "library",
    roleTitle: "Frontend Developer",
    employmentType: "contract",
    workArrangement: "remote",
    period: { startDate: "2024-10", endDate: "2025-06", isCurrent: false, datePrecision: "month" },
    summary:
      "Worked with librarians on a public catalog where readers can find, reserve and renew books.",
    responsibilities: tasks(
      "Built search filters for authors and subjects.",
      "Added overdue notices and renewal options to the reader account."
    ),
    contributions: [
      {
        ...published,
        title: "Search history",
        summary: "Restored selected filters when readers returned to the results.",
      },
    ],
    technologyIds: ["nextjs", "typescript"],
  },
  {
    ...published,
    id: "example-intern",
    slug: "example-intern",
    organizationId: "studio",
    roleTitle: "Engineering Intern",
    employmentType: "internship",
    period: { startDate: "2024-03", endDate: "2024-12", isCurrent: false, datePrecision: "month" },
    responsibilities: tasks(
      "Documented the room booking interface.",
      "Added tests for recurring appointments."
    ),
  },
  {
    ...published,
    id: "example-archive",
    slug: "example-archive",
    organizationId: "archive",
    roleTitle: "Interface Developer for Digital Collections and Community Archives",
    period: { startDate: "2022", endDate: "2023", isCurrent: false, datePrecision: "year" },
    responsibilities: tasks(
      "Translated finding aids into searchable collections.",
      "Added keyboard support for the photo viewer.",
      "Maintained the exhibition index.",
      "Documented how to add transcripts.",
      "Reviewed captions with the catalog team.",
      "Checked long titles at narrow widths."
    ),
  },
  {
    id: "pending",
    slug: "pending",
    roleTitle: "Hidden role fixture",
    organizationId: "studio",
    contentStatus: "draft",
    published: false,
    period: { startDate: "2024", isCurrent: true, datePrecision: "year" },
  },
];

const path = "/design-system?section=experience";
export function ExperiencePlayground({
  view = "timeline",
  standalone = false,
}: {
  view?: string;
  standalone?: boolean;
}) {
  const count = view === "empty" ? 0 : view === "single" ? 1 : view === "total" ? 3 : roles.length;
  const history = getExperiencePageData(
    {
      organizations: [
        {
          ...published,
          id: "studio",
          name: "Example Studio",
          industry: "Community Software (Fictional)",
          website: "https://example.org/",
          logo: {
            src: EXAMPLE_STUDIO_SPECIMEN_SVG,
            alt: "Example Studio fictional development emblem",
            width: 56,
            height: 56,
            approved: true,
            devSpecimen: true,
          },
        },
        {
          ...published,
          id: "library",
          name: "Example Library",
          industry: "Public Catalog (Fictional)",
          description: "A lending library for neighborhood reading groups.",
        },
        {
          ...published,
          id: "archive",
          name: "Example Cooperative for Local History and Oral Traditions",
        },
      ],
      experiences: roles.slice(0, count),
      historyComplete: view === "total",
    },
    "2026-06"
  );

  const Heading = standalone ? "h1" : "h2";
  return (
    <section
      id="professional-experience"
      data-experience-playground=""
      className="bg-charcoal pt-28 text-white"
    >
      <Container>
        <Heading className="type-heading-lg">Professional Experience</Heading>
        <p className="mt-3 max-w-prose">
          Fictional examples for development. All roles, dates, organizations, achievements and
          project associations are illustrative. Reference month is June 2026.
        </p>
        <nav className="flex flex-wrap gap-5 py-8" aria-label="Experience examples">
          {["timeline", "single", "total", "reduced", "empty", "preview"].map((mode) => (
            <a
              key={mode}
              href={`${path}&view=${mode}`}
              aria-current={view === mode ? "page" : undefined}
              className="capitalize underline underline-offset-4"
            >
              {mode}
            </a>
          ))}
        </nav>
      </Container>
      {view !== "preview" && (
        <ExperiencePage
          history={history}
          specimen
          reduced={view === "reduced"}
          resume={
            view === "empty" ? null : { href: "/resume", isDownload: false, isExternal: false }
          }
        />
      )}
      {history.roles.length > 0 && (
        <div data-surface="light" className="text-charcoal bg-white pt-16">
          <Container>
            <p className="type-eyebrow">About preview · Fictional roles</p>
          </Container>
          <AboutExperiencePreview roles={history.roles} previewHref={path} />
        </div>
      )}
    </section>
  );
}
