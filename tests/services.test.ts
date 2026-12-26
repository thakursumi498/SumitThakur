import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  resolveActiveRouteId,
  resolveRouteNavigationAppearance,
  resolveRouteTransitionTitle,
} from "@/lib/animations/navigation";
import { buildServicesJsonLd, buildServicesMetadata } from "@/lib/seo/services";
import {
  buildServiceAnchorId,
  buildServiceContactHref,
  buildServicesPageData,
  getAllServices,
  getFeaturedServices,
  getPublishedServiceBySlug,
  getPublishedServices,
  getServiceById,
  getServiceBySlug,
  getServiceCapabilities,
  getServiceContactOptions,
  getServiceNavigationItems,
  getServiceProjects,
  getServicesByCapability,
  getServiceTechnologies,
  reduceServiceAccordionState,
  resolveContactServiceContext,
  resolveDeepLinkedServiceId,
} from "@/lib/services/selectors";
import { isSafeServiceMediaSrc, validateServiceRegistry } from "@/lib/services/validation";
import type { ServiceCapabilitySource, ServiceRecord } from "@/types/service";
import type { TechnologyRelatedProject } from "@/types/technology";

const CAP_MAP = new Map<string, ServiceCapabilitySource>([
  ["cap-fs", { id: "cap-fs", title: "Full-Stack Engineering", description: "Web engineering." }],
  ["cap-ai", { id: "cap-ai", title: "AI & Automation", description: "AI workflows." }],
]);

const PROJ_MAP = new Map<string, TechnologyRelatedProject>([
  [
    "staffsphere",
    {
      id: "staffsphere",
      slug: "staffsphere",
      title: "StaffSphere",
      category: "SaaS Platform",
      href: "/work/staffsphere",
      thumbnailSrc: null,
    },
  ],
]);

function makeService(
  overrides: Partial<ServiceRecord> & { id: string; slug: string; title: string }
): ServiceRecord {
  return {
    shortTitle: overrides.title,
    summary: `${overrides.title} concise summary.`,
    description: `${overrides.title} approved detailed description.`,
    category: "frontend",
    categoryLabel: "Web Engineering",
    displayOrder: 1,
    featured: false,
    publicationStatus: "published",
    ...overrides,
  };
}

describe("Canonical Service Registry Validation (Prompt 28 Section 97)", () => {
  it("flags duplicate IDs/slugs, invalid status, prohibited guarantees, bad media, and unknown refs", () => {
    const records: ServiceRecord[] = [
      makeService({
        id: "srv-a",
        slug: "full-stack",
        title: "Full-Stack",
        deliverables: [
          { id: "d1", title: "App", description: "Web app", displayOrder: 1, tier: "typical" },
          {
            id: "d1",
            title: "Dup",
            description: "Unlimited revisions",
            displayOrder: 2,
            tier: "optional",
          },
        ],
        relatedCapabilityIds: ["cap-missing"],
        relatedTechnologyIds: ["unknown-tech"],
        relatedProjectIds: ["unpublished-project"],
        media: {
          id: "m1",
          type: "project-screenshot",
          src: "/etc/passwd",
          alt: "",
          publicationStatus: "published",
        },
      }),
      makeService({
        id: "srv-a",
        slug: "full-stack",
        title: "Duplicate Copy",
        displayOrder: -1,
        publicationStatus: "invalid-status" as ServiceRecord["publicationStatus"],
      }),
    ];

    const issues = validateServiceRegistry({
      services: records,
      knownCapabilityIds: new Set(["cap-fs"]),
      knownProjectIds: new Set(["staffsphere"]),
    });

    assert.ok(issues.some((i) => i.field === "id"));
    assert.ok(issues.some((i) => i.field === "slug"));
    assert.ok(issues.some((i) => i.field === "publicationStatus"));
    assert.ok(issues.some((i) => i.field === "displayOrder"));
    assert.ok(issues.some((i) => i.field === "deliverables"));
    assert.ok(issues.some((i) => i.field === "description"));
    assert.ok(issues.some((i) => i.field === "relatedCapabilityIds"));
    assert.ok(issues.some((i) => i.field === "relatedTechnologyIds"));
    assert.ok(issues.some((i) => i.field === "relatedProjectIds"));
    assert.ok(issues.some((i) => i.field === "media.src"));
    assert.ok(issues.some((i) => i.field === "media.alt"));
    assert.equal(isSafeServiceMediaSrc("/images/services/full-stack/showcase.webp"), true);
    assert.equal(isSafeServiceMediaSrc("javascript:alert(1)"), false);
  });
});

describe("Service Selectors, Relationships, Contact Context & Accordion State", () => {
  const sampleRecords: ServiceRecord[] = [
    makeService({
      id: "srv-2",
      slug: "ai-automation",
      title: "AI Automation",
      displayOrder: 2,
      featured: false,
      relatedCapabilityIds: ["cap-ai"],
      relatedTechnologyIds: ["python"],
      relatedProjectIds: ["staffsphere", "unpublished-project"],
      media: {
        id: "m-missing",
        type: "project-screenshot",
        src: "/images/services/ai/missing.webp",
        alt: "AI preview",
        publicationStatus: "published",
      },
    }),
    makeService({
      id: "srv-1",
      slug: "full-stack-development",
      title: "Full-Stack Development",
      displayOrder: 1,
      featured: true,
      relatedCapabilityIds: ["cap-fs"],
      relatedTechnologyIds: ["typescript", "nextjs"],
      relatedProjectIds: ["staffsphere"],
    }),
    makeService({
      id: "srv-draft",
      slug: "draft-service",
      title: "Draft Offering",
      displayOrder: 3,
      publicationStatus: "pending-approval",
      privateNotes: "INTERNAL_ONLY",
    }),
    makeService({
      id: "srv-dev",
      slug: "dev-specimen",
      title: "Dev Specimen",
      displayOrder: 4,
      publicationStatus: "published",
      devSpecimen: true,
    }),
  ];

  it("filters unpublished/devSpecimens, orders deterministically, degrades missing media, and joins refs", () => {
    assert.equal(getAllServices(sampleRecords).length, 4);
    assert.equal(getServiceById(sampleRecords, "srv-1")?.slug, "full-stack-development");
    assert.equal(getServiceBySlug(sampleRecords, "AI-AUTOMATION")?.id, "srv-2");

    const published = getPublishedServices({
      services: sampleRecords,
      publishedCapabilities: CAP_MAP,
      publishedProjects: PROJ_MAP,
      mediaExistsCheck: () => false,
      allowDevSpecimens: false,
    });

    assert.equal(published.length, 2);
    assert.equal(published[0]!.slug, "full-stack-development");
    assert.equal(published[0]!.formattedNumber, "01");
    assert.equal(published[1]!.formattedNumber, "02");
    // Missing local file degrades gracefully to typography-led with undefined src
    assert.equal(published[1]!.media?.type, "typography-led");
    assert.equal(published[1]!.media?.src, undefined);
    // Unpublished project strictly excluded
    assert.equal(getServiceProjects(published[1]!).length, 1);
    assert.equal(getServiceCapabilities(published[0]!).length, 1);
    assert.equal(getServicesByCapability(published, "cap-ai").length, 1);
    assert.equal(getFeaturedServices(published).length, 1);
    assert.equal(getPublishedServiceBySlug(published, "draft-service"), null);
    assert.equal(getServiceTechnologies(published[0]!).length, 0); // 0 published techs passed
  });

  it("validates contact context, anchors, deep links, accordion reducer, SEO, and /services nav", (t) => {
    const pageData = buildServicesPageData({
      services: sampleRecords,
      publishedCapabilities: CAP_MAP,
      publishedProjects: PROJ_MAP,
      allowDevSpecimens: false,
    });

    assert.equal(buildServiceAnchorId("full-stack-development"), "service-full-stack-development");
    assert.equal(
      buildServiceContactHref("full-stack-development"),
      "/contact?service=full-stack-development"
    );
    assert.equal(getServiceContactOptions(pageData.services).length, 2);
    assert.equal(getServiceNavigationItems(pageData.services).length, 2);

    // Contact context validation rejects drafts and arbitrary injection strings
    assert.equal(
      resolveContactServiceContext(pageData.services, "full-stack-development")?.slug,
      "full-stack-development"
    );
    assert.equal(resolveContactServiceContext(pageData.services, "draft-service"), null);
    assert.equal(
      resolveContactServiceContext(pageData.services, "<script>alert(1)</script>"),
      null
    );

    // Deep-link hash resolution
    assert.equal(resolveDeepLinkedServiceId(pageData.services, "#service-ai-automation"), "srv-2");
    assert.equal(resolveDeepLinkedServiceId(pageData.services, "#service-unknown"), null);

    // Accordion reducer transitions
    const validIds = new Set(pageData.services.map((s) => s.id));
    let state = {
      expandedServiceId: "srv-1" as string | null,
      hoveredServiceId: null as string | null,
    };
    state = reduceServiceAccordionState(state, { type: "toggle", serviceId: "srv-1" }, validIds);
    assert.equal(state.expandedServiceId, null);
    state = reduceServiceAccordionState(state, { type: "expand", serviceId: "srv-2" }, validIds);
    assert.equal(state.expandedServiceId, "srv-2");
    state = reduceServiceAccordionState(state, { type: "collapse-all" }, validIds);
    assert.equal(state.expandedServiceId, null);
    state = reduceServiceAccordionState(state, { type: "hover", serviceId: "srv-1" }, validIds);
    assert.equal(state.hoveredServiceId, "srv-1");
    state = reduceServiceAccordionState(state, { type: "reset" }, validIds);
    assert.deepEqual(state, { expandedServiceId: null, hoveredServiceId: null });

    // SEO & JSON-LD truthfulness
    const originalEnv = process.env;
    t.after(() => {
      process.env = originalEnv;
    });
    process.env = {
      ...originalEnv,
      NODE_ENV: "production",
      VERCEL_ENV: "production",
      VERCEL_TARGET_ENV: "production",
      NEXT_PUBLIC_SITE_URL: "https://example.com",
      NEXT_PUBLIC_ENABLE_INDEXING: "true",
    };
    const metaPublished = buildServicesMetadata(pageData);
    assert.deepEqual(metaPublished.robots, { index: true, follow: true });
    const jsonLd = buildServicesJsonLd(pageData);
    assert.equal(jsonLd["@graph"].filter((n) => n["@type"] === "Service").length, 2);

    const emptyData = buildServicesPageData({ services: [] });
    assert.deepEqual(buildServicesMetadata(emptyData).robots, { index: false, follow: true });
    assert.equal(
      buildServicesJsonLd(emptyData)["@graph"].filter((n) => n["@type"] === "Service").length,
      0
    );

    // Route nav appearance & transition title
    assert.equal(resolveRouteNavigationAppearance("/services"), "light");
    assert.equal(resolveActiveRouteId("/services"), "services");
    assert.equal(resolveRouteTransitionTitle("/services"), "Services");
  });
});
