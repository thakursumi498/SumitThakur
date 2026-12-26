import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildPublishedPersonalContent,
  deriveAboutPageChapters,
  getPersonalInterests,
  getPersonalPhotography,
  getPersonalValues,
  resolveAvailabilityForConclusion,
  resolvePublicAboutConclusion,
} from "@/lib/personal/getPublishedPersonalContent";
import {
  isSafeExternalHttpsUrl,
  isSafePublicPhotoPath,
  isValidInternalRoute,
  validatePersonalContent,
} from "@/lib/personal/validatePersonalContent";
import type {
  PersonalInterest,
  PersonalPhilosophy,
  PersonalPhotography,
  PersonalValue,
  RelatedExperienceRef,
  RelatedProjectRef,
  WorkingPrinciple,
} from "@/types/personal";

const PROJECT_MAP = new Map<string, RelatedProjectRef>([
  [
    "staffsphere",
    {
      id: "staffsphere",
      slug: "staffsphere",
      title: "StaffSphere",
      category: "Full-Stack",
      href: "/work/staffsphere",
    },
  ],
  [
    "relay",
    {
      id: "relay",
      slug: "relay",
      title: "Relay",
      category: "Digital Products",
      href: "/work/relay",
    },
  ],
]);

const EXPERIENCE_MAP = new Map<string, RelatedExperienceRef>([
  [
    "exp-verified-1",
    {
      id: "exp-verified-1",
      anchor: "experience-verified-1",
      roleTitle: "Software Engineer",
      companyName: "Example Co",
      href: "/experience#experience-verified-1",
    },
  ],
]);

describe("Personal Content Validation (Prompt 25 Section 90)", () => {
  it("flags duplicate IDs/slugs, unsafe URLs, traversal paths, and unknown references", () => {
    const values: PersonalValue[] = [
      {
        id: "val-1",
        slug: "clarity",
        title: "Clarity",
        shortStatement: "Keep systems clear.",
        relatedProjectIds: ["staffsphere", "nonexistent-project"],
        relatedExperienceIds: ["unknown-exp"],
        displayOrder: 1,
        approvalStatus: "published",
        published: true,
      },
      {
        id: "val-1",
        slug: "clarity",
        title: "Duplicate",
        shortStatement: "Duplicate row.",
        displayOrder: 2,
        approvalStatus: "draft",
        published: true,
      },
    ];

    const interests: PersonalInterest[] = [
      {
        id: "int-1",
        slug: "reading",
        title: "Reading",
        category: "reading",
        optionalExternalLink: { label: "Unsafe", href: "javascript:alert(1)" },
        imageId: "missing-photo-id",
        displayOrder: 1,
        approvalStatus: "published",
        published: true,
      },
    ];

    const photos: PersonalPhotography[] = [
      {
        id: "photo-bad",
        src: "/images/../../etc/passwd",
        alt: "",
        width: 0,
        height: -10,
        category: "workspace",
        displayOrder: 1,
        publicationApproval: true,
        published: true,
      },
    ];

    const issues = validatePersonalContent({
      philosophy: null,
      values,
      workingPrinciples: [],
      interests,
      photography: photos,
      futureDirection: null,
      signatureStatement: null,
      knownProjectIds: new Set(["staffsphere"]),
      knownExperienceIds: new Set(["exp-verified-1"]),
    });

    assert.ok(issues.some((i) => i.scope === "value" && i.field === "id"));
    assert.ok(issues.some((i) => i.scope === "value" && i.field === "slug"));
    assert.ok(issues.some((i) => i.scope === "value" && i.field === "approvalStatus"));
    assert.ok(issues.some((i) => i.scope === "value" && i.field === "relatedProjectIds"));
    assert.ok(issues.some((i) => i.scope === "value" && i.field === "relatedExperienceIds"));
    assert.ok(issues.some((i) => i.scope === "interest" && i.field === "optionalExternalLink"));
    assert.ok(issues.some((i) => i.scope === "photography" && i.field === "src"));
    assert.ok(issues.some((i) => i.scope === "photography" && i.field === "alt"));
  });

  it("validates external HTTPS URLs, safe public photo paths, and verified internal routes", () => {
    assert.equal(isSafeExternalHttpsUrl("https://example.com/profile"), true);
    assert.equal(isSafeExternalHttpsUrl("http://example.com"), false);
    assert.equal(isSafeExternalHttpsUrl("javascript:void(0)"), false);

    assert.equal(isSafePublicPhotoPath("/images/about/lifestyle/desk.webp"), true);
    assert.equal(isSafePublicPhotoPath("/images/../secrets/id.png"), false);
    assert.equal(isSafePublicPhotoPath("data:image/svg+xml,<svg/>", false), false);
    assert.equal(isSafePublicPhotoPath("data:image/svg+xml,<svg/>", true), true);

    const projectSlugs = new Set(["staffsphere"]);
    assert.equal(isValidInternalRoute("/contact", projectSlugs), true);
    assert.equal(isValidInternalRoute("/work/staffsphere", projectSlugs), true);
    assert.equal(isValidInternalRoute("/work/fake-slug", projectSlugs), false);
    assert.equal(isValidInternalRoute("/nonexistent-page", projectSlugs), false);
    assert.equal(isValidInternalRoute("//evil.example.com", projectSlugs), false);
  });
});

describe("Publication Filtering, Privacy Stripping & Ordering", () => {
  it("excludes draft, owner-review, approved-but-unpublished, and devSpecimen records in production", () => {
    const philosophy: PersonalPhilosophy = {
      id: "phil-1",
      sectionLabel: "My Philosophy",
      headline: "Specimen headline",
      supportingParagraphs: ["Body"],
      displayOrder: 1,
      approvalStatus: "published",
      published: true,
      devSpecimen: true,
      reviewNote: "PRIVATE_NOTE",
    };

    const values: PersonalValue[] = [
      {
        id: "v-draft",
        slug: "v-draft",
        title: "Draft Value",
        shortStatement: "Hidden",
        displayOrder: 1,
        approvalStatus: "draft",
        published: false,
      },
      {
        id: "v-review",
        slug: "v-review",
        title: "Review Value",
        shortStatement: "Hidden",
        displayOrder: 2,
        approvalStatus: "owner-review",
        published: true,
      },
      {
        id: "v-approved-unpub",
        slug: "v-approved-unpub",
        title: "Approved Unpublished",
        shortStatement: "Hidden",
        displayOrder: 3,
        approvalStatus: "approved",
        published: false,
      },
      {
        id: "v-pub-2",
        slug: "second",
        title: "Second Published",
        shortStatement: "Concise statement only.",
        displayOrder: 20,
        approvalStatus: "published",
        published: true,
        reviewNote: "STRIP_ME",
      },
      {
        id: "v-pub-1",
        slug: "first",
        title: "First Published",
        shortStatement: "Primary value.",
        description: "Extended explanation.",
        relatedProjectIds: ["staffsphere", "invalid-slug"],
        relatedExperienceIds: ["exp-verified-1", "invalid-exp"],
        displayOrder: 10,
        approvalStatus: "published",
        published: true,
      },
    ];

    const prod = buildPublishedPersonalContent({
      philosophy,
      values,
      workingPrinciples: [],
      beyondCodingHeader: null,
      interests: [],
      photography: [],
      futureDirection: null,
      signatureStatement: null,
      projectMap: PROJECT_MAP,
      experienceMap: EXPERIENCE_MAP,
      allowDevSpecimens: false,
    });

    assert.equal(prod.philosophy, null, "devSpecimen philosophy must be rejected in production");
    assert.equal(prod.values.length, 2);
    assert.equal(prod.values[0]?.id, "v-pub-1");
    assert.equal(prod.values[0]?.formattedNumber, "01");
    assert.equal(prod.values[0]?.hasExpandableDetails, true);
    assert.equal(prod.values[0]?.relatedProjects.length, 1);
    assert.equal(prod.values[0]?.relatedExperiences.length, 1);
    assert.equal(prod.values[1]?.id, "v-pub-2");
    assert.equal(prod.values[1]?.formattedNumber, "02");
    assert.equal(prod.values[1]?.hasExpandableDetails, false);
    assert.equal("reviewNote" in prod.values[1], false);
  });

  it("filters photography by approval, publication, on-disk existence, and strips privacyNotes", () => {
    const photos: PersonalPhotography[] = [
      {
        id: "p-ok",
        src: "/images/about/lifestyle/real.webp",
        alt: "Approved photo",
        width: 1200,
        height: 800,
        category: "workspace",
        displayOrder: 1,
        publicationApproval: true,
        published: true,
        privacyNotes: "SENSITIVE_EXIF_REMOVED_NOTE",
      },
      {
        id: "p-missing",
        src: "/images/about/lifestyle/missing.webp",
        alt: "Missing file on disk",
        width: 1200,
        height: 800,
        category: "workspace",
        displayOrder: 2,
        publicationApproval: true,
        published: true,
      },
      {
        id: "p-unapproved",
        src: "/images/about/lifestyle/private.webp",
        alt: "Unapproved private photo",
        width: 1200,
        height: 800,
        category: "everyday",
        displayOrder: 3,
        publicationApproval: false,
        published: true,
      },
    ];

    const resolved = getPersonalPhotography(photos, {
      assetExists: (src) => src === "/images/about/lifestyle/real.webp",
      allowDevSpecimens: false,
    });

    assert.equal(resolved.length, 1);
    assert.equal(resolved[0]?.id, "p-ok");
    assert.equal("privacyNotes" in resolved[0], false);

    const photoMap = new Map(resolved.map((p) => [p.id, p]));
    const interests = getPersonalInterests(
      [
        {
          id: "int-1",
          slug: "design",
          title: "Design",
          category: "design",
          imageId: "p-ok",
          optionalExternalLink: { label: "Valid", href: "https://example.com" },
          displayOrder: 1,
          approvalStatus: "published",
          published: true,
        },
        {
          id: "int-2",
          slug: "bad-link",
          title: "Bad Link Stripped",
          category: "reading",
          imageId: "p-missing",
          optionalExternalLink: { label: "Bad", href: "javascript:alert(1)" },
          displayOrder: 2,
          approvalStatus: "published",
          published: true,
        },
      ],
      photoMap,
      PROJECT_MAP,
      false
    );

    assert.equal(interests.length, 2);
    assert.equal(interests[0]?.photo?.id, "p-ok");
    assert.equal(interests[0]?.externalLink?.href, "https://example.com");
    assert.equal(interests[1]?.photo, null);
    assert.equal(interests[1]?.externalLink, null);
  });

  it("handles stable working principle ordering and conditional section omission", () => {
    const principles: WorkingPrinciple[] = [
      {
        id: "wp-b",
        title: "Second",
        description: "Desc B",
        category: "design",
        displayOrder: 2,
        approvalStatus: "published",
        published: true,
      },
      {
        id: "wp-a",
        title: "First",
        description: "Desc A",
        category: "engineering",
        displayOrder: 1,
        approvalStatus: "published",
        published: true,
      },
    ];

    const res = buildPublishedPersonalContent({
      philosophy: null,
      values: [],
      workingPrinciples: principles,
      beyondCodingHeader: null,
      interests: [],
      photography: [],
      futureDirection: null,
      signatureStatement: null,
      projectMap: PROJECT_MAP,
      experienceMap: EXPERIENCE_MAP,
    });

    assert.equal(res.workingPrinciples.length, 2);
    assert.equal(res.workingPrinciples[0]?.title, "First");
    assert.equal(res.workingPrinciples[0]?.formattedNumber, "01");
    assert.equal(res.philosophy, null);
    assert.equal(res.beyondCodingHeader, null);
    assert.equal(res.futureDirection, null);
    assert.equal(res.signatureStatement, null);
    assert.equal(res.conclusion.contactHref, "/contact");
    assert.equal(res.conclusion.availabilityStatus, "hidden");
  });
});

describe("Chapter Derivation, Availability & Conclusion Safety", () => {
  it("derives chapter navigation strictly from rendered sections with exact DOM anchor IDs", () => {
    const publicCurrent = deriveAboutPageChapters({
      hasIntroduction: true,
      hasBiography: false,
      hasPhilosophy: false,
      hasValues: false,
      hasExperience: false,
      hasEducation: true,
      hasCredentials: false,
      hasRecognition: false,
      hasBeyondCoding: false,
      hasFuture: false,
      hasConclusion: true,
    });

    assert.deepEqual(
      publicCurrent.map((c) => c.id),
      ["about-profile", "education", "connect"]
    );
    assert.deepEqual(
      publicCurrent.map((c) => c.formattedNumber),
      ["01", "02", "03"]
    );

    const allRendered = deriveAboutPageChapters({
      hasIntroduction: true,
      hasBiography: true,
      hasPhilosophy: true,
      hasValues: true,
      hasExperience: true,
      hasEducation: true,
      hasCredentials: true,
      hasRecognition: true,
      hasBeyondCoding: true,
      hasFuture: true,
      hasConclusion: true,
    });
    assert.equal(allRendered.length, 11);
    assert.ok(allRendered.some((c) => c.id === "recognition"));
    assert.ok(allRendered.some((c) => c.id === "experience-preview"));
  });

  it("never claims unverified availability and validates conclusion related links", () => {
    const defaultAvailability = resolveAvailabilityForConclusion();
    assert.equal(defaultAvailability.status, "hidden");

    const customAvailability = resolveAvailabilityForConclusion({
      status: "open-collaboration",
      label: "Open to select collaborations",
    });
    assert.equal(customAvailability.status, "open-collaboration");

    const conclusion = resolvePublicAboutConclusion();
    assert.equal(conclusion.contactHref, "/contact");
    assert.ok(conclusion.relatedLinks.every((r) => isValidInternalRoute(r.href)));
    assert.ok(getPersonalValues([], PROJECT_MAP, EXPERIENCE_MAP).length === 0);
  });
});
