import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { faqConfig } from "@/config/faq";
import { TECHNOLOGIES } from "@/config/technologies";
import {
  buildCollaborationSectionData,
  validateCollaborationRegistry,
} from "@/lib/collaboration/selectors";
import { buildContactInquiryHref, parseContactInquiryContext } from "@/lib/contact/inquiryContext";
import {
  buildFAQAnchorId,
  buildFAQSectionData,
  getAllFAQs,
  getFAQById,
  getFAQBySlug,
  getFAQCategories,
  getFAQCategoryCounts,
  getFAQsByCategory,
  getFAQsForService,
  getFeaturedFAQs,
  getPublishedFAQs,
  normalizeFAQSearchQuery,
  reduceFAQAccordionState,
  resolveFAQDeepLink,
  searchPublishedFAQs,
} from "@/lib/faq/selectors";
import {
  isSafeFAQExternalUrl,
  isSafeFAQInternalHref,
  validateFAQRegistry,
} from "@/lib/faq/validation";
import {
  getPublishedProjectsForService,
  getPublishedServicesForCapability,
  getPublishedServicesForTechnology,
  getPublishedTechnologiesForService,
} from "@/lib/relationships/skillsServices";
import type { CollaborationOpportunityRecord } from "@/types/collaboration";
import type { FAQItemRecord } from "@/types/faq";
import type { PublishedService } from "@/types/service";

const SAMPLE_FAQS: readonly FAQItemRecord[] = [
  {
    id: "f2",
    slug: "process-start",
    categoryId: "process",
    question: "How does a project start?",
    answer: [
      { type: "paragraph", text: "With discovery and clear alignment on goals." },
      { type: "internal-link", label: "See process", href: "/services#process" },
    ],
    keywords: ["kickoff", "discovery"],
    relatedServiceIds: ["full-stack"],
    displayOrder: 2,
    featured: true,
    publicationStatus: "published",
  },
  {
    id: "f1",
    slug: "tech-stack",
    categoryId: "technical",
    question: "Which technologies do you use?",
    answer: [{ type: "paragraph", text: "TypeScript, Next.js, React, and PostgreSQL." }],
    keywords: ["typescript", "nextjs"],
    relatedServiceIds: ["full-stack"],
    displayOrder: 1,
    publicationStatus: "published",
  },
  {
    id: "f-draft",
    slug: "hidden-draft",
    categoryId: "commercial",
    question: "What are your rates?",
    answer: [{ type: "paragraph", text: "Unpublished commercial policy." }],
    displayOrder: 3,
    publicationStatus: "pending-approval",
    privateNotes: "SECRET_PRICING_INTERNAL_NOTE",
  },
  {
    id: "f-spec",
    slug: "dev-specimen",
    categoryId: "general",
    question: "Specimen question?",
    answer: [{ type: "paragraph", text: "Specimen answer." }],
    displayOrder: 4,
    publicationStatus: "published",
    devSpecimen: true,
  },
];

describe("Canonical FAQ Registry Validation & Selectors (Prompt 30 Section 93)", () => {
  it("flags duplicate IDs/slugs, unknown categories, empty answers, unsafe links, prohibited claims, and unknown refs", () => {
    const bad: readonly FAQItemRecord[] = [
      {
        id: "dup",
        slug: "Bad_Slug",
        categoryId: "unknown-cat" as "general",
        question: "",
        answer: [
          { type: "paragraph", text: "Includes guaranteed 24-hour response and 100% uptime." },
          { type: "external-link", label: "Evil", href: "javascript:alert(1)" },
          { type: "internal-link", label: "Traversal", href: "//evil.com/x" },
          { type: "related-service", serviceId: "unknown-svc" },
          { type: "related-project", projectId: "unknown-proj" },
          { type: "related-process-stage", stageId: "unknown-stage" },
        ],
        relatedServiceIds: ["unknown-svc"],
        relatedProjectIds: ["unknown-proj"],
        relatedProcessStageIds: ["unknown-stage"],
        displayOrder: -1,
        publicationStatus: "published",
      },
      {
        id: "dup",
        slug: "Bad_Slug",
        categoryId: "general",
        question: "Valid Q",
        answer: [],
        displayOrder: 1,
        publicationStatus: "invalid" as "published",
      },
    ];

    const issues = validateFAQRegistry({
      items: bad,
      knownServiceIds: new Set(["full-stack"]),
      knownProjectIds: new Set(["staffsphere"]),
      knownProcessStageIds: new Set(["discover"]),
    });

    const msgs = issues.map((i) => i.message);
    assert.ok(msgs.some((m) => m.includes("Duplicate FAQ ID")));
    assert.ok(msgs.some((m) => m.includes("kebab-case")));
    assert.ok(msgs.some((m) => m.includes("Unknown FAQ category")));
    assert.ok(msgs.some((m) => m.includes("non-empty question")));
    assert.ok(msgs.some((m) => m.includes("at least one structured answer block")));
    assert.ok(msgs.some((m) => m.includes("Unsafe external URL")));
    assert.ok(msgs.some((m) => m.includes("Unsafe internal link")));
    assert.ok(msgs.some((m) => m.includes("Unsupported commercial promise")));
    assert.ok(msgs.some((m) => m.includes("unknown service")));
    assert.ok(msgs.some((m) => m.includes("unknown project")));
    assert.ok(msgs.some((m) => m.includes("unknown process stage")));

    assert.equal(isSafeFAQExternalUrl("https://nextjs.org/docs"), true);
    assert.equal(isSafeFAQExternalUrl("http://insecure.example"), false);
    assert.equal(isSafeFAQInternalHref("/services#process"), true);
    assert.equal(isSafeFAQInternalHref("//evil.example"), false);
  });

  it("executes all 10 FAQ selectors, search normalization, deep links, and single/multiple accordion state", () => {
    assert.equal(getAllFAQs(SAMPLE_FAQS).length, 4);
    const pub = getPublishedFAQs(SAMPLE_FAQS);
    assert.deepEqual(
      pub.map((f) => f.id),
      ["f1", "f2"]
    );
    assert.equal(getFAQById(SAMPLE_FAQS, "f-draft"), undefined);
    assert.equal(getFAQBySlug(SAMPLE_FAQS, " PROCESS-START ")?.id, "f2");
    assert.equal(getFAQsByCategory(SAMPLE_FAQS, "technical").length, 1);
    assert.equal(getFAQsByCategory(SAMPLE_FAQS, "all").length, 2);
    assert.equal(getFAQsForService(SAMPLE_FAQS, "full-stack").length, 2);
    assert.equal(getFeaturedFAQs(SAMPLE_FAQS).length, 1);
    assert.equal(getFAQCategories(SAMPLE_FAQS).length, 2);
    assert.deepEqual(
      getFAQCategoryCounts(SAMPLE_FAQS).map((c) => `${c.id}:${c.count}`),
      ["technical:1", "process:1"]
    );

    const data = buildFAQSectionData({ items: SAMPLE_FAQS });
    assert.equal(data.totalPublishedCount, 2);
    assert.equal(data.showCategories, false); // below threshold 6
    assert.equal(data.showSearch, false); // below threshold 12
    assert.equal(buildFAQAnchorId("process-start"), "faq-process-start");
    assert.equal(normalizeFAQSearchQuery("  Next.JS   Stack "), "next.js stack");

    // Search matches question, answer, keywords, category — NEVER privateNotes
    assert.equal(searchPublishedFAQs(data.items, "kickoff").length, 1);
    assert.equal(searchPublishedFAQs(data.items, "postgresql").length, 1);
    assert.equal(searchPublishedFAQs(data.items, "SECRET_PRICING_INTERNAL_NOTE").length, 0);

    // Deep link resolution
    assert.equal(resolveFAQDeepLink(data.items, "#faq-process-start")?.id, "f2");
    assert.equal(resolveFAQDeepLink(data.items, "#faq-nonexistent"), null);

    // Accordion reducer: multiple vs single modes
    let st = { expandedIds: [] as readonly string[] };
    st = reduceFAQAccordionState(st, { type: "toggle", faqId: "f1", mode: "multiple" });
    st = reduceFAQAccordionState(st, { type: "toggle", faqId: "f2", mode: "multiple" });
    assert.deepEqual(st.expandedIds, ["f1", "f2"]);

    st = reduceFAQAccordionState(st, { type: "toggle", faqId: "f1", mode: "multiple" });
    assert.deepEqual(st.expandedIds, ["f2"]);

    st = reduceFAQAccordionState(st, { type: "toggle", faqId: "f1", mode: "single" });
    assert.deepEqual(st.expandedIds, ["f1"]);

    st = reduceFAQAccordionState(st, { type: "collapse-all" });
    assert.deepEqual(st.expandedIds, []);

    assert.equal(faqConfig.structuredData.emitFaqPageSchema, false);
  });
});

describe("Collaboration Registry, Inquiry Context Contract & Skills-Services Relationships", () => {
  it("validates collaboration records, builds safe inquiry URLs, ignores invalid query params, and joins Skills<->Services", () => {
    const badOpps: readonly CollaborationOpportunityRecord[] = [
      {
        id: "dup",
        slug: "Bad_Opp",
        title: "Opp",
        summary: "Includes guaranteed response and unlimited support.",
        description: "Fixed hourly rate available.",
        displayOrder: 1,
        inquiryType: "collaboration",
        publicationStatus: "published",
      },
      {
        id: "dup",
        slug: "Bad_Opp",
        title: "Opp 2",
        summary: "Clean",
        description: "Clean",
        displayOrder: 2,
        inquiryType: "service",
        publicationStatus: "published",
      },
    ];
    const issues = validateCollaborationRegistry({ opportunities: badOpps });
    assert.ok(issues.some((i) => i.message.includes("Duplicate collaboration opportunity ID")));
    assert.ok(issues.some((i) => i.message.includes("Unsupported commercial claim")));

    // Safe inquiry URL builder rejects invalid slugs
    assert.equal(
      buildContactInquiryHref({
        serviceSlug: "full-stack-development",
        inquiryType: "service",
        sourcePage: "services",
      }),
      "/contact?service=full-stack-development&source=services"
    );
    assert.equal(
      buildContactInquiryHref({
        serviceSlug: "evil<script>",
        inquiryType: "collaboration",
        sourcePage: "services",
      }),
      "/contact?type=collaboration&source=services"
    );

    const mockPublishedService: PublishedService = {
      id: "full-stack",
      slug: "full-stack-development",
      anchorId: "service-full-stack-development",
      formattedNumber: "01",
      title: "Full-Stack Development",
      shortTitle: "Full-Stack",
      summary: "Web apps.",
      description: "Full-stack systems.",
      category: "frontend",
      categoryLabel: "Web",
      displayOrder: 1,
      featured: true,
      deliverables: [],
      useCases: [],
      idealCollaborators: [],
      capabilities: [{ id: "cap-fs", title: "Full-Stack", description: "Web engineering." }],
      technologies: [
        {
          id: "typescript",
          slug: "typescript",
          name: "TypeScript",
          shortName: "TS",
          brandColor: "#3178C6",
          icon: TECHNOLOGIES.typescript.icon,
        },
      ],
      relatedProjects: [
        {
          id: "staffsphere",
          slug: "staffsphere",
          title: "StaffSphere",
          category: "SaaS",
          href: "/work/staffsphere",
          thumbnailSrc: null,
        },
      ],
      media: null,
      previewMedia: null,
      visualTheme: "light",
      ctaLabel: "Discuss",
      contactSubject: "Full-Stack",
      contactHref: "/contact?service=full-stack-development",
    };

    // Valid service context parsed cleanly
    const ctx = parseContactInquiryContext({
      rawParams: { service: "full-stack-development", source: "services" },
      publishedServices: [mockPublishedService],
    });
    assert.equal(ctx?.inquiryType, "service");
    assert.equal(ctx?.serviceSlug, "full-stack-development");
    assert.equal(ctx?.sourcePage, "services");

    // Invalid / injected params return null safely
    const badCtx = parseContactInquiryContext({
      rawParams: { service: "draft<script>", type: "hacked" },
      publishedServices: [mockPublishedService],
    });
    assert.equal(badCtx, null);

    // Skills <-> Services <-> Projects selectors
    assert.equal(getPublishedServicesForTechnology([mockPublishedService], "typescript").length, 1);
    assert.equal(getPublishedServicesForCapability([mockPublishedService], "cap-fs").length, 1);
    assert.equal(getPublishedTechnologiesForService(mockPublishedService).length, 1);
    assert.equal(getPublishedProjectsForService(mockPublishedService).length, 1);

    // Unpublished collaboration collection returns hasPublishedContent: false
    const emptyCollab = buildCollaborationSectionData({
      opportunities: [
        {
          id: "pending",
          slug: "pending",
          title: "Pending",
          summary: "Pending",
          description: "Pending",
          displayOrder: 1,
          inquiryType: "collaboration",
          publicationStatus: "pending-approval",
        },
      ],
    });
    assert.equal(emptyCollab.hasPublishedContent, false);
  });
});
