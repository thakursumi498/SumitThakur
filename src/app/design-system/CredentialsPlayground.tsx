import { AwardsSection, LearningSection, MilestoneShowcase } from "@/components/achievements";
import { CertificationsSection } from "@/components/credentials";
import { EducationSection } from "@/components/education";
import { Container } from "@/components/layout/Container";
import {
  getPublishedAwards,
  getPublishedLearningRecords,
  getPublishedMilestones,
} from "@/lib/achievements/getAchievements";
import { getPublishedCredentials } from "@/lib/credentials/getCredentials";
import { getPublishedEducationRecords } from "@/lib/education/getEducationRecords";
import type {
  AcademicInstitution,
  AwardRecord,
  CredentialIssuer,
  EducationRecord,
  LearningRecord,
  ProfessionalCredential,
  ProfessionalMilestone,
} from "@/types";

// Clearly labeled geometric SVG development specimens — NEVER realistic fake issuer certificates
// and NEVER placed under public/.
function makeSpecimenSvg(label: string, subtitle: string, width: number, height: number): string {
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none">` +
        `<rect x="2" y="2" width="${width - 4}" height="${height - 4}" fill="#F8F8F9" stroke="#D8D8D8" stroke-width="2"/>` +
        `<rect x="36" y="36" width="${width - 72}" height="${height - 72}" fill="#FFFFFF" stroke="#1C1D20" stroke-width="1.5"/>` +
        `<rect x="64" y="64" width="44" height="6" fill="#455CE9"/>` +
        `<text x="64" y="114" fill="#66686B" font-family="system-ui, sans-serif" font-size="18" letter-spacing="3">DEVELOPMENT SPECIMEN — FICTIONAL PREVIEW</text>` +
        `<text x="64" y="${Math.round(height * 0.44)}" fill="#1C1D20" font-family="system-ui, sans-serif" font-size="38" font-weight="500">${label}</text>` +
        `<text x="64" y="${Math.round(height * 0.54)}" fill="#66686B" font-family="system-ui, sans-serif" font-size="24">${subtitle}</text>` +
        `<line x1="64" y1="${height - 120}" x2="${width - 64}" y2="${height - 120}" stroke="#D8D8D8" stroke-width="1.5"/>` +
        `<text x="64" y="${height - 82}" fill="#66686B" font-family="monospace" font-size="18">RATIO ${width}x${height} · NON-AUTHENTIC FIXTURE</text>` +
        `</svg>`
    )
  );
}

const SPECIMEN_INSTITUTION_LOGO =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">' +
      '<rect x="1" y="1" width="62" height="62" rx="3" fill="#1C1D20"/>' +
      '<path d="M16 44V20h32v24" stroke="#FFFFFF" stroke-width="2.5"/>' +
      '<circle cx="32" cy="32" r="5" fill="#455CE9"/>' +
      "</svg>"
  );

const pub = {
  contentStatus: "verified",
  publicationState: "published",
  published: true,
  approvedForPublication: true,
} as const;

const fixtureInstitutions: readonly AcademicInstitution[] = [
  {
    ...pub,
    id: "example-tech-university",
    slug: "example-tech-university",
    name: "Example Institute of Applied Engineering",
    institutionType: "university",
    location: "Example City",
    website: "https://example.org/",
    logo: {
      src: SPECIMEN_INSTITUTION_LOGO,
      alt: "Example Institute fictional geometric emblem",
      width: 56,
      height: 56,
      approvedForPublication: true,
      devSpecimen: true,
    },
  },
  {
    ...pub,
    id: "example-senior-academy",
    slug: "example-senior-academy",
    name: "Example Senior Secondary Academy (Text Fallback)",
    institutionType: "school",
    location: "Example District",
    logo: null,
  },
];

const fixtureEducation: readonly EducationRecord[] = [
  {
    ...pub,
    id: "fixture-btech",
    slug: "fixture-btech",
    institutionId: "example-tech-university",
    qualification: "B.Tech in Distributed Systems & Machine Learning (Fictional Fixture)",
    qualificationType: "bachelors",
    fieldOfStudy: "Distributed Systems & Machine Learning",
    department: "School of Computing",
    startDate: "2023-08",
    expectedGraduation: "2027-05",
    datePrecision: "month",
    status: "in-progress",
    location: "Example City",
    description:
      "Fictional academic fixture demonstrating month-precision ongoing study, approved grade scale, coursework list, academic recognition, and canonical project linkage.",
    grade: { value: "8.9", scale: "10", format: "cgpa", approvedForPublication: true },
    relevantCoursework: [
      "Algorithms & Complexity",
      "Operating Systems",
      "Database Internals",
      "Applied Machine Learning",
      "Distributed Computing",
    ],
    academicHighlights: [
      "Completed systems capstone exploring reliable job queues and deterministic state machines.",
      "Contributed workshop notes for introductory web accessibility labs.",
    ],
    academicAchievements: [
      {
        ...pub,
        id: "fixture-merit",
        title: "Academic Merit Distinction (Fictional Specimen)",
        issuer: "Example Institute of Applied Engineering",
        date: "2025",
        description: "Illustrative academic recognition record.",
        evidenceReference: "internal-fictional-ref-01",
      },
    ],
    relatedProjectIds: ["staffsphere"],
    displayOrder: 1,
    featured: true,
  },
  {
    ...pub,
    id: "fixture-school",
    slug: "fixture-school",
    institutionId: "example-senior-academy",
    qualification: "Senior Secondary Diploma — Physics, Mathematics & Computer Science (Fixture)",
    qualificationType: "school",
    fieldOfStudy: "Science & Computing",
    startDate: "2021",
    endDate: "2023",
    datePrecision: "year",
    status: "completed",
    grade: { value: "94", format: "percentage", approvedForPublication: true },
    displayOrder: 2,
    featured: false,
  },
  {
    id: "fixture-draft-edu",
    slug: "fixture-draft-edu",
    institutionId: "example-tech-university",
    qualification: "Hidden Draft Education Fixture",
    qualificationType: "diploma",
    fieldOfStudy: "Hidden",
    datePrecision: "year",
    startDate: "2020",
    endDate: "2021",
    status: "completed",
    displayOrder: 3,
    featured: false,
    contentStatus: "draft",
    publicationState: "draft",
    published: false,
    approvedForPublication: false,
  },
];

const fixtureIssuers: readonly CredentialIssuer[] = [
  {
    ...pub,
    id: "issuer-cloud",
    slug: "issuer-cloud",
    name: "Example Cloud Authority",
    website: "https://example.org/",
  },
  {
    ...pub,
    id: "issuer-ai",
    slug: "issuer-ai",
    name: "Example AI Consortium",
    website: "https://example.org/",
  },
  {
    ...pub,
    id: "issuer-web",
    slug: "issuer-web",
    name: "Example Web Standards Lab",
  },
];

const LANDSCAPE_SVG_A = makeSpecimenSvg(
  "Cloud Architecture Associate",
  "Example Cloud Authority · Landscape 1600×1200",
  1600,
  1200
);
const PORTRAIT_SVG = makeSpecimenSvg(
  "Applied AI Systems",
  "Example AI Consortium · Portrait 1200×1600",
  1200,
  1600
);
const LANDSCAPE_SVG_B = makeSpecimenSvg(
  "TypeScript Systems Engineering",
  "Example Web Standards Lab · Landscape 1600×1130",
  1600,
  1130
);
const LANDSCAPE_SVG_C = makeSpecimenSvg(
  "Accessible Interface Design",
  "Example Web Standards Lab · Landscape 1600×1130",
  1600,
  1130
);
const LANDSCAPE_SVG_D = makeSpecimenSvg(
  "Legacy Container Operations",
  "Example Cloud Authority · Expired Specimen",
  1600,
  1130
);

const fixtureCredentials: readonly ProfessionalCredential[] = [
  {
    ...pub,
    id: "cred-cloud-arch",
    slug: "cred-cloud-arch",
    title: "Distributed Cloud Architecture Associate (Specimen)",
    issuerId: "issuer-cloud",
    credentialType: "professional-certification",
    categoryIds: ["cloud-computing", "software-engineering"],
    issueDate: "2025-12",
    expirationDate: "2028-12",
    validityType: "expires",
    credentialId: "SPECIMEN-CLD-2025-041",
    credentialUrl: "https://example.org/verify/specimen-cld",
    description:
      "Fictional landscape certification fixture demonstrating active validity, verified issuer state, zoom up to 300%, and copyable public credential ID.",
    skills: ["Distributed Architecture", "Fault Tolerance", "Cloud Networking"],
    thumbnail: {
      src: LANDSCAPE_SVG_A,
      alt: "Fictional landscape preview for Distributed Cloud Architecture Associate specimen",
      width: 1600,
      height: 1200,
      orientation: "landscape",
      redactedPreview: true,
      approvedForPublication: true,
      devSpecimen: true,
    },
    verificationStatus: "verified",
    verificationCheckedAt: "2026-05-12",
    evidenceReference: "private-cred-evidence-01",
    displayOrder: 1,
    featured: true,
  },
  {
    ...pub,
    id: "cred-ai-systems",
    slug: "cred-ai-systems",
    title: "Applied AI Workflow Engineering (Portrait Specimen)",
    issuerId: "issuer-ai",
    credentialType: "assessment-credential",
    categoryIds: ["artificial-intelligence", "software-engineering"],
    issueDate: "2025-11",
    validityType: "no-expiration",
    credentialUrl: "https://example.org/verify/specimen-ai",
    description:
      "Fictional portrait certificate specimen demonstrating vertical aspect preservation without cropping and verification-link-available status.",
    skills: ["LLM Orchestration", "Evaluation Harnesses"],
    thumbnail: {
      src: PORTRAIT_SVG,
      alt: "Fictional portrait preview for Applied AI Workflow Engineering specimen",
      width: 1200,
      height: 1600,
      orientation: "portrait",
      approvedForPublication: true,
      devSpecimen: true,
    },
    verificationStatus: "verification-link-available",
    displayOrder: 2,
    featured: true,
  },
  {
    ...pub,
    id: "cred-ts-systems",
    slug: "cred-ts-systems",
    title: "Full-Stack TypeScript Engineering (Specimen)",
    issuerId: "issuer-web",
    credentialType: "course-completion",
    categoryIds: ["web-development", "software-engineering"],
    issueDate: "2024-09",
    validityType: "no-expiration",
    description:
      "Demonstrates course-completion classification distinct from accredited certifications and document-reviewed verification state.",
    thumbnail: {
      src: LANDSCAPE_SVG_B,
      alt: "Fictional landscape preview for Full-Stack TypeScript Engineering specimen",
      width: 1600,
      height: 1130,
      orientation: "landscape",
      approvedForPublication: true,
      devSpecimen: true,
    },
    verificationStatus: "document-reviewed",
    displayOrder: 3,
    featured: true,
  },
  {
    ...pub,
    id: "cred-a11y",
    slug: "cred-a11y",
    title: "Accessible Web Interfaces Assessment (Specimen)",
    issuerId: "issuer-web",
    credentialType: "digital-badge",
    categoryIds: ["web-development"],
    issueDate: "2025-02",
    validityType: "unknown",
    description:
      "Demonstrates unknown validity (never labeled lifetime) and verification-unavailable status.",
    thumbnail: {
      src: LANDSCAPE_SVG_C,
      alt: "Fictional preview for Accessible Web Interfaces Assessment specimen",
      width: 1600,
      height: 1130,
      orientation: "landscape",
      approvedForPublication: true,
      devSpecimen: true,
    },
    verificationStatus: "verification-unavailable",
    displayOrder: 4,
    featured: true,
  },
  {
    ...pub,
    id: "cred-missing-image",
    slug: "cred-missing-image",
    title: "Neural Systems Foundations (Missing Image Text Fallback)",
    issuerId: "issuer-ai",
    credentialType: "training-certificate",
    categoryIds: ["artificial-intelligence"],
    issueDate: "2024-06",
    validityType: "no-expiration",
    credentialUrl: "https://example.org/verify/specimen-text-only",
    description:
      "Demonstrates text-led fallback presentation both in the gallery card and inside the fullscreen Credential Viewer when no approved image exists.",
    thumbnail: null,
    verificationStatus: "unverified",
    displayOrder: 5,
    featured: true,
  },
  {
    ...pub,
    id: "cred-expired",
    slug: "cred-expired",
    title: "Container Operations License (Expired Specimen)",
    issuerId: "issuer-cloud",
    credentialType: "professional-license",
    categoryIds: ["cloud-computing"],
    issueDate: "2022-03",
    expirationDate: "2025-03",
    validityType: "expires",
    description:
      "Demonstrates explicit expired status rendering — expired licenses are never hidden or labeled active.",
    thumbnail: {
      src: LANDSCAPE_SVG_D,
      alt: "Fictional preview for expired Container Operations License specimen",
      width: 1600,
      height: 1130,
      orientation: "landscape",
      approvedForPublication: true,
      devSpecimen: true,
    },
    verificationStatus: "verified",
    displayOrder: 6,
    featured: true,
  },
  {
    ...pub,
    id: "cred-extra-seventh",
    slug: "cred-extra-seventh",
    title: "Systems Testing & Observability Workshop (7th Item Disclosure)",
    issuerId: "issuer-web",
    credentialType: "participation-certificate",
    categoryIds: ["software-engineering"],
    issueDate: "2021-11",
    validityType: "no-expiration",
    description:
      "Seventh credential triggering the accessible View all credentials progressive disclosure.",
    thumbnail: null,
    verificationStatus: "document-reviewed",
    displayOrder: 7,
    featured: false,
  },
  {
    id: "cred-hidden-draft",
    slug: "cred-hidden-draft",
    title: "Hidden Draft Credential Fixture",
    issuerId: "issuer-cloud",
    credentialType: "professional-certification",
    categoryIds: ["cloud-computing"],
    issueDate: "2025-01",
    validityType: "no-expiration",
    verificationStatus: "unverified",
    displayOrder: 8,
    featured: false,
    contentStatus: "draft",
    publicationState: "draft",
    published: false,
    approvedForPublication: false,
  },
];

const fixtureAwards: readonly AwardRecord[] = [
  {
    ...pub,
    id: "award-hackathon",
    slug: "award-hackathon",
    title: "Best Applied AI Prototype (Fictional Hackathon Specimen)",
    issuerName: "Example Engineering Summit",
    awardType: "hackathon-award",
    awardDate: "2025-10",
    eventName: "BuildFest 2025 (Fictional)",
    placement: "finalist",
    teamName: "Team Northstar (3 engineers)",
    teamContribution: "Architected realtime voice pipeline and accessible operator console.",
    description:
      "Demonstrates verified team recognition, explicit placement without inflating finalist to winner, canonical project link, and official evidence URL.",
    relatedProjectIds: ["ai-voice-calling-agent"],
    evidenceUrl: "https://example.org/awards/specimen-buildfest",
    evidenceReference: "private-award-evidence-01",
    displayOrder: 1,
    featured: true,
  },
  {
    ...pub,
    id: "award-text-only",
    slug: "award-text-only",
    title: "Departmental Engineering Merit Recognition (Non-Linked Specimen)",
    issuerName: "Example Institute of Applied Engineering",
    awardType: "academic-award",
    awardDate: "2024-05",
    description:
      "Demonstrates an understated non-clickable award row when no public external evidence URL exists.",
    displayOrder: 2,
    featured: true,
  },
];

const fixtureMilestones: readonly ProfessionalMilestone[] = [
  {
    ...pub,
    id: "ms-2025",
    sourceType: "project",
    sourceId: "staffsphere",
    date: "2025-08",
    title: "Shipped multi-module enterprise HRMS architecture (Specimen)",
    description:
      "Demonstrates concise chronological milestone presentation linked to canonical source records without duplicating full timelines.",
    displayOrder: 1,
  },
  {
    ...pub,
    id: "ms-2023",
    sourceType: "education",
    sourceId: "fixture-btech",
    date: "2023-08",
    title: "Began B.Tech in Artificial Intelligence & Machine Learning (Specimen)",
    description: "Illustrative academic milestone entry.",
    displayOrder: 2,
  },
];

const fixtureLearning: readonly LearningRecord[] = [
  {
    ...pub,
    id: "learn-eval",
    title: "Deterministic Evaluation Harnesses for Voice & Agent Systems",
    topicArea: "AI Systems",
    status: "currently-learning",
    description:
      "Exploring latency budgets, streaming turn detection, and reproducible evaluation suites.",
    displayOrder: 1,
  },
  {
    ...pub,
    id: "learn-perf",
    title: "Browser Rendering Pipeline & GPU Compositing Patterns",
    topicArea: "Frontend Engineering",
    status: "exploring",
    description: "Studying zero-CLS scroll choreography and native modal top-layer primitives.",
    displayOrder: 2,
  },
];

const BASE_PATH = "/design-system?section=credentials";

export function CredentialsPlayground({
  view = "all",
  standalone = false,
}: {
  view?: string;
  standalone?: boolean;
}) {
  const isReduced = view === "reduced";
  const isEmpty = view === "empty";
  const isSingleEdu = view === "single-education";

  const education = isEmpty
    ? []
    : getPublishedEducationRecords({
        institutions: fixtureInstitutions,
        records: isSingleEdu ? fixtureEducation.slice(0, 1) : fixtureEducation,
      });

  const credentials = isEmpty
    ? []
    : getPublishedCredentials(
        { issuers: fixtureIssuers, credentials: fixtureCredentials },
        "2026-06"
      );

  const awards = isEmpty ? [] : getPublishedAwards({ awards: fixtureAwards });
  const milestones = isEmpty
    ? []
    : getPublishedMilestones(
        { awards: fixtureAwards, milestones: fixtureMilestones },
        { educationIds: new Set(fixtureEducation.map((e) => e.id)) }
      );
  const learning = isEmpty ? [] : getPublishedLearningRecords({ learning: fixtureLearning });

  const Heading = standalone ? "h1" : "h2";

  return (
    <section
      id="education-credentials"
      data-credentials-playground=""
      className="bg-charcoal pt-28 text-white"
    >
      <Container>
        <p className="type-eyebrow text-muted-light">
          Development Specimen — Prompt 24 (Fictional Fixtures Only)
        </p>
        <Heading className="type-heading-lg mt-2">
          Education, Credentials, Awards &amp; Milestones
        </Heading>
        <p className="mt-3 max-w-prose text-[#B5B7BA]">
          Exercises all 31 Prompt 24 Section 100 items with clearly labeled non-realistic SVG
          specimens: single &amp; multi-qualification timelines, institution logo &amp; text
          fallbacks, grades, coursework, GSAP Flip category filters, landscape/portrait/missing
          certificates, validity &amp; verification states, fullscreen accessible CredentialViewer
          (zoom 100%–300%, pan, loading/error states, keyboard, scroll-lock), awards, milestones,
          and continuous learning. Reference month: June 2026.
        </p>

        <nav className="flex flex-wrap gap-5 py-8" aria-label="Credentials playground modes">
          {[
            ["all", "Full Showcase"],
            ["single-education", "Single Qualification"],
            ["reduced", "Reduced Motion"],
            ["empty", "Empty Fallback"],
          ].map(([mode, label]) => (
            <a
              key={mode}
              href={`${BASE_PATH}&view=${mode}`}
              aria-current={view === mode ? "page" : undefined}
              className="underline underline-offset-4"
            >
              {label}
            </a>
          ))}
        </nav>
      </Container>

      <div data-surface="light" className="text-charcoal bg-white">
        {isEmpty ? (
          <Container>
            <div className="py-16">
              <p className="cred-eyebrow">Empty Content Fallback Verified</p>
              <p className="text-muted-dark mt-2 max-w-prose">
                When zero published records exist, EducationSection, CertificationsSection,
                AwardsSection, MilestoneShowcase, and LearningSection each return null — rendering
                zero empty shells or fake placeholders publicly.
              </p>
            </div>
          </Container>
        ) : (
          <>
            <EducationSection
              records={education}
              sectionId={standalone ? "education" : "ds-education"}
              headingAs={standalone ? "h2" : "h3"}
              reduced={isReduced}
            />
            <CertificationsSection
              credentials={credentials}
              sectionId={standalone ? "certifications" : "ds-certifications"}
              headingAs={standalone ? "h2" : "h3"}
              reduced={isReduced}
              enableDevViewerStateButtons
            />
            <AwardsSection
              awards={awards}
              sectionId={standalone ? "recognition" : "ds-recognition"}
              headingAs={standalone ? "h2" : "h3"}
            />
            <MilestoneShowcase
              milestones={milestones}
              sectionId={standalone ? "milestones" : "ds-milestones"}
              headingAs={standalone ? "h2" : "h3"}
            />
            <LearningSection
              records={learning}
              sectionId={standalone ? "learning" : "ds-learning"}
              headingAs={standalone ? "h2" : "h3"}
            />
          </>
        )}
      </div>
    </section>
  );
}
