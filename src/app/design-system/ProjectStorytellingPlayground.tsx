import { Container, Section } from "@/components/layout";
import { ProjectCaseStudy } from "@/components/projects/case-study/ProjectCaseStudy";
import { SectionHeading } from "@/components/shared";
import { defineProject } from "@/lib/projects/defineProject";
import type { ArchitectureDiagramModel, ProjectImageAsset } from "@/types";

function fixtureImage(id: string, title: string, rows: readonly string[]): ProjectImageAsset {
  const list = rows
    .map((row, index) => {
      const y = 220 + index * 94;
      return `<path d="M304 ${y + 38}h588" stroke="#dadada"/><rect x="306" y="${y - 20}" width="26" height="26" fill="${index === 0 ? "#455ce9" : "#dedfe4"}"/><text x="350" y="${y}" fill="#1c1d20" font-size="24">${row}</text>`;
    })
    .join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="600" viewBox="0 0 960 600" font-family="system-ui, sans-serif">
    <rect width="960" height="600" fill="#f1f1f1"/><rect width="248" height="600" fill="#1c1d20"/>
    <rect x="35" y="45" width="13" height="13" fill="#8496ff"/><text x="62" y="59" fill="#fff" font-size="24">Review Desk</text>
    <text x="35" y="134" fill="#fff" font-size="18">Workspace</text><text x="35" y="179" fill="#b5b7ba" font-size="18">Activity</text>
    <text x="35" y="558" fill="#b5b7ba" font-size="15">DEVELOPMENT FIXTURE</text>
    <text x="305" y="69" fill="#334bd3" font-size="16" letter-spacing="2">ILLUSTRATIVE INTERFACE</text>
    <text x="305" y="147" fill="#1c1d20" font-size="49" letter-spacing="-2">${title}</text>
    ${list}
    <text x="307" y="554" fill="#66686b" font-size="16">Sample data for the design system</text>
  </svg>`;
  return {
    id,
    src: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    alt: `Illustrative Review Desk screen showing ${title.toLowerCase()} with sample entries.`,
    width: 960,
    height: 600,
    caption: "Illustrative interface with sample data",
    device: "desktop",
  };
}

const contextDiagram: ArchitectureDiagramModel = {
  id: "review-context",
  title: "Sample system context",
  diagramType: "system-context",
  accessibleSummary:
    "A contributor submits files to the review desk. An editor reads submissions and records an editorial decision.",
  nodes: [
    {
      id: "contributor",
      label: "Contributor",
      type: "user",
      description: "Submits documents for review.",
    },
    {
      id: "review-desk",
      label: "Review desk",
      type: "service",
      description: "Collects submissions and records decisions.",
    },
    {
      id: "editor",
      label: "Editor",
      type: "user",
      description: "Reads submissions and decides which ones to publish.",
    },
  ],
  edges: [
    {
      id: "submit",
      source: "contributor",
      target: "review-desk",
      label: "Submits a document",
      direction: "forward",
      relationship: "request",
    },
    {
      id: "review",
      source: "editor",
      target: "review-desk",
      label: "Reads and records a decision",
      direction: "both",
      relationship: "request",
    },
  ],
};

const applicationDiagram: ArchitectureDiagramModel = {
  id: "review-application",
  title: "From submission to decision",
  diagramType: "application",
  accessibleSummary:
    "The browser sends review actions to a service. The service records review decisions in a database and queues optional notifications.",
  groups: [
    {
      id: "workspace",
      label: "Workspace",
      description: "The browser and service are the author-facing application.",
    },
    {
      id: "storage",
      label: "Persistence",
      description: "Review records are stored separately from notification jobs.",
    },
  ],
  nodes: [
    {
      id: "browser",
      label: "Review workspace",
      type: "frontend",
      groupId: "workspace",
      description: "Shows incoming documents, editor notes and recorded decisions.",
      technologyIds: ["react"],
      position: { column: 1, row: 1 },
    },
    {
      id: "service",
      label: "Review service",
      type: "backend",
      groupId: "workspace",
      description: "Validates actions and records each decision against the current review record.",
      technologyIds: ["nodejs"],
      position: { column: 2, row: 1 },
    },
    {
      id: "database",
      label: "Review records",
      type: "database",
      groupId: "storage",
      description: "Stores submissions, assignments and editorial decisions.",
      technologyIds: ["postgresql"],
      position: { column: 3, row: 1 },
    },
    {
      id: "queue",
      label: "Notification queue",
      type: "queue",
      description: "Receives optional notifications after a decision is recorded.",
      position: { column: 2, row: 2 },
    },
  ],
  edges: [
    {
      id: "browser-service",
      source: "browser",
      target: "service",
      label: "Sends review actions",
      direction: "forward",
      relationship: "request",
    },
    {
      id: "service-database",
      source: "service",
      target: "database",
      label: "Reads and writes review records",
      direction: "both",
      relationship: "data",
    },
    {
      id: "service-queue",
      source: "service",
      target: "queue",
      label: "Queues notifications after a decision",
      direction: "forward",
      relationship: "async",
    },
  ],
  interactive: true,
  animate: true,
};

const specimen = defineProject({
  id: "storytelling-review-desk-fixture",
  slug: "storytelling-review-desk-fixture",
  title: "Review Desk",
  subtitle: "Development fixture for a document review workflow.",
  summary: "A shared workspace for reviewing submitted documents.",
  primaryCategory: "Full-Stack Engineering",
  categories: ["full-stack"],
  projectType: "Illustrative web application",
  status: "unknown",
  caseStudyStatus: "partial",
  published: false,
  featured: false,
  displayOrder: 990,
  technologyUses: [
    { technologyId: "react", usage: "Review workspace and document state." },
    { technologyId: "typescript", usage: "Shared rules for valid review states." },
    { technologyId: "nodejs", usage: "Review service and notification jobs." },
    { technologyId: "postgresql", usage: "Submissions and decision records." },
  ],
  assets: {
    gallery: [
      fixtureImage("queue-screen", "Review queue", ["Document A", "Document B", "Document C"]),
      fixtureImage("notes-screen", "Editorial notes", [
        "Opening paragraph",
        "Supporting sources",
        "Final review",
      ]),
      fixtureImage("history-screen", "Decision history", [
        "Submitted for review",
        "Changes requested",
        "Approved",
      ]),
    ],
  },
  features: [
    {
      id: "queue",
      title: "Review queue",
      summary: "Editors can scan incoming documents and see who is reviewing each submission.",
      description: "The queue shows the status editors need to decide what to pick up next.",
      media: { type: "browser", assetId: "queue-screen", enableLightbox: true },
      relatedTechnologies: ["react"],
      implementationNotes: [
        "The sample client reads status from the review record for each document.",
      ],
      publicationStatus: "published",
    },
    {
      id: "notes",
      title: "Editorial notes",
      summary: "Editors keep feedback attached to the draft under review.",
      description: "Contributors can see which part of a draft needs a follow-up.",
      media: { type: "image", assetId: "notes-screen", enableLightbox: true },
      publicationStatus: "published",
    },
    {
      id: "history",
      title: "Decision history",
      summary: "Every change in status appears in a document’s review history.",
      description: "The record includes the decision and the next step for the contributor.",
      media: { type: "laptop", assetId: "history-screen", enableLightbox: true },
      implementationNotes: ["The specimen models a decision as a recorded state transition."],
      publicationStatus: "published",
    },
    {
      id: "unpublished-example",
      title: "Unpublished fixture feature",
      summary: "",
      publicationStatus: "draft",
    },
  ],
  sections: [
    {
      id: "overview",
      type: "overview",
      heading: "A shared workspace for document review",
      lead: "The example follows a document from delivery to an editorial decision.",
      paragraphs: [
        "Each stage is illustrated with synthetic interface captures. The examples show how a narrative can connect the user experience to the system that supports it.",
      ],
    },
    {
      id: "challenge",
      type: "challenge",
      heading: "Where did this draft go?",
      statement:
        "The fixture starts with an editorial team managing reviews across several message threads.",
      paragraphs: [
        "Incoming versions, feedback and approval could land in separate places. A reviewer had to reconstruct the state of a document before making a decision.",
      ],
      constraints: ["Contributors and editors see different parts of a review record."],
    },
    {
      id: "solution",
      type: "solution",
      heading: "One record for each submission",
      statement: "The workspace keeps the draft, feedback and decision together.",
      paragraphs: [
        "The queue shows each document’s current status. Opening a record brings the draft and related notes into the same workflow.",
      ],
    },
    {
      id: "contribution",
      type: "contribution",
      heading: "Responsibilities in the example",
      contributions: [
        {
          scope: "personal",
          description: "Example assignment covering the review interface and state model.",
        },
        {
          scope: "team",
          description: "Example editorial team defining approval and revision policies.",
        },
        {
          scope: "existing-infrastructure",
          description: "Example accounts and permissions supplied by the host workspace.",
        },
      ],
    },
    {
      id: "showcase",
      type: "features",
      heading: "Inside the review queue",
      featureIds: ["queue"],
      theme: "off-white",
    },
    {
      id: "features",
      type: "feature-explorer",
      heading: "Explore the workflow",
      featureIds: ["queue", "notes", "history"],
      theme: "light",
    },
    { id: "stack", type: "technology-stack", heading: "Technologies in the example" },
    {
      id: "rationale",
      type: "technology-rationale",
      heading: "Why use a relational store?",
      decisions: [
        {
          technologyId: "postgresql",
          purpose: "Keep decisions related to the correct submission.",
          decision: "Record the decision and update the submission in one transaction.",
          tradeOff: "Archiving older records would need an explicit retention policy.",
        },
      ],
    },
    {
      id: "context",
      type: "architecture",
      heading: "The people and the system",
      architecture: contextDiagram,
      theme: "off-white",
    },
    {
      id: "architecture",
      type: "architecture",
      heading: "How the system fits together",
      eyebrow: "Architecture",
      architecture: applicationDiagram,
      theme: "dark",
    },
    {
      id: "workflow",
      type: "workflow",
      heading: "From draft to decision",
      steps: [
        { title: "Submit a draft", description: "A contributor adds a document to the workspace." },
        {
          title: "Review the document",
          description: "An editor reads the current version and adds notes.",
          technologyId: "react",
          architecture: { sectionId: "architecture", nodeId: "browser" },
        },
        {
          title: "Record the decision",
          description: "The decision becomes part of the document’s review history.",
        },
      ],
    },
    {
      id: "process",
      type: "development-process",
      heading: "Build the workflow in order",
      stages: [
        {
          title: "Map the review states",
          description: "The scenario starts by identifying when a document changes hands.",
        },
        {
          title: "Prototype the queue",
          description: "The first design gives editors one place to check new submissions.",
        },
        {
          title: "Exercise the decision rules",
          description: "Sample submissions cover revision, approval and overlapping edits.",
        },
      ],
    },
    {
      id: "engineering",
      type: "engineering-challenges",
      heading: "Handling overlapping edits",
      challenges: [
        {
          title: "Two reviewers, one decision",
          context: "Two editors can open the same draft at the same time.",
          difficulty: "Each can submit a decision based on the same earlier version.",
          approach: "Check the review version before accepting the update.",
          tradeOff: "An editor may need to reload after another decision was recorded.",
        },
      ],
    },
    {
      id: "decision",
      type: "technical-decision",
      heading: "A single decision record",
      context: "The exercise includes interrupted requests and repeated submissions.",
      decision: "Write the document status and review event together using a transaction boundary.",
      alternatives: ["Write the status and event in separate requests."],
      consequences: ["A successful request leaves the current status and its history consistent."],
      status: "adopted",
    },
    {
      id: "details",
      type: "technical-deep-dive",
      heading: "Read the implementation notes",
      topics: [
        {
          title: "State transitions",
          paragraphs: [
            "In this example, a document can move from submitted to changes requested or approved. The current document state defines the valid next actions.",
          ],
        },
        {
          title: "Notification timing",
          paragraphs: [
            "In the fixture, notification work follows the decision. The review record is available as soon as the decision commits.",
          ],
        },
      ],
    },
    {
      id: "snippet",
      type: "code-example",
      heading: "A version check in context",
      language: "TypeScript-style pseudocode",
      provenance: "illustrative",
      code: "const current = await reviewStore.get(documentId);\n\nif (current.version !== submittedVersion) {\n  return { status: 'conflict', message: 'Reload the latest review decision before submitting your changes.' };\n}\n\nawait reviewStore.recordDecision(current, submittedDecision);",
    },
    {
      id: "results",
      type: "results",
      heading: "Sample measurements",
      eyebrow: "Fixture results",
      theme: "off-white",
      metrics: [
        {
          label: "Reviewed within the sample time window",
          value: 36.5,
          baseline: 25,
          decimals: 1,
          unit: "percent",
          context: "Synthetic fixture for comparing two batches of 200 scripted submissions.",
          method: "Scripted sample",
          period: "Two illustrative batches",
          publicationStatus: "fixture",
          animate: true,
        },
        {
          label: "Sample median response",
          value: 260,
          unit: "ms",
          context: "Illustrative local benchmark value for the review service.",
          publicationStatus: "fixture",
        },
      ],
      outcomes: [
        {
          title: "Review history",
          description:
            "The scenario demonstrates how a delivered capability can be described without a business metric.",
        },
      ],
    },
    {
      id: "lessons",
      type: "lessons-learned",
      heading: "Make status visible at handoff",
      items: [
        {
          title: "Show the next action",
          insight:
            "The example pairs every review status with a concrete action so contributors can tell what to do next.",
        },
      ],
    },
    {
      id: "future",
      type: "future-improvements",
      heading: "A possible next iteration",
      plans: [
        {
          title: "Review reminders",
          description: "Explore how editors could set a reminder for an open review.",
          status: "exploring",
        },
      ],
    },
    {
      id: "missing-details",
      type: "technical-deep-dive",
      heading: "Unpublished empty section fixture",
      topics: [],
    },
  ],
});

export function ProjectStorytellingPlayground() {
  return (
    <Section
      id="case-study-storytelling"
      surface="off-white"
      spacing="lg"
      aria-labelledby="ds-storytelling"
    >
      <Container>
        <SectionHeading
          id="ds-storytelling"
          eyebrow="Development fixture"
          title="Case study storytelling"
          description="Review Desk is an illustrative project. Its interface, technical details and measurements are sample data for testing the case-study components."
        />
      </Container>
      <div className="mt-10">
        <ProjectCaseStudy
          project={specimen}
          heroHeadingAs="h3"
          sectionHeadingAs="h4"
          showBackLink={false}
          showNextNavigation={false}
          syncGlobalNavigation={false}
          omitCoverWhenMissing
          allowFixtureMetrics
        />
      </div>
    </Section>
  );
}
