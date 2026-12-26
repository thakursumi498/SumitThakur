import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getFeaturedAwards,
  getPublishedAwards,
  getPublishedLearningRecords,
  getPublishedMilestones,
} from "@/lib/achievements/getAchievements";
import { validateAchievements } from "@/lib/achievements/validateAchievement";
import {
  getCredentialById,
  getCredentialCategoryCounts,
  getCredentialsByCategory,
  getFeaturedCredentials,
  getPublishedCredentials,
} from "@/lib/credentials/getCredentials";
import { getCredentialValidity } from "@/lib/credentials/getCredentialValidity";
import { validateCredentials } from "@/lib/credentials/validateCredential";
import {
  getEducationById,
  getFeaturedEducationRecords,
  getInstitutionById,
  getPublishedEducationRecords,
} from "@/lib/education/getEducationRecords";
import {
  formatAcademicGrade,
  formatAcademicPeriod,
  validateEducation,
} from "@/lib/education/validateEducation";
import { buildPersonJsonLd } from "@/lib/seo/about";
import type {
  AcademicInstitution,
  AwardRecord,
  CredentialIssuer,
  EducationRecord,
  LearningRecord,
  ProfessionalCredential,
  ProfessionalMilestone,
} from "@/types";

const REF_MONTH = "2026-06";
const pub = {
  contentStatus: "verified",
  publicationState: "published",
  published: true,
  approvedForPublication: true,
} as const;

const inst: AcademicInstitution = {
  ...pub,
  id: "ggsipu",
  slug: "ggsipu",
  name: "Guru Gobind Singh Indraprastha University",
  institutionType: "university",
  location: "Delhi NCR, India",
};

const issuerA: CredentialIssuer = {
  ...pub,
  id: "issuer-a",
  slug: "issuer-a",
  name: "Issuer Alpha",
  website: "https://example.org/",
};

function makeEdu(overrides: Partial<EducationRecord> = {}): EducationRecord {
  return {
    ...pub,
    id: "edu-btech",
    slug: "edu-btech",
    institutionId: "ggsipu",
    qualification: "B.Tech in Artificial Intelligence and Machine Learning",
    qualificationType: "bachelors",
    fieldOfStudy: "Artificial Intelligence and Machine Learning",
    batchLabel: "Batch of 2027",
    datePrecision: "batch",
    status: "in-progress",
    displayOrder: 1,
    featured: true,
    ...overrides,
  };
}

function makeCred(overrides: Partial<ProfessionalCredential> = {}): ProfessionalCredential {
  return {
    ...pub,
    id: "cred-1",
    slug: "cred-1",
    title: "Cloud Architecture Credential",
    issuerId: "issuer-a",
    credentialType: "professional-certification",
    categoryIds: ["cloud-computing", "software-engineering"],
    issueDate: "2025-04",
    expirationDate: "2028-04",
    validityType: "expires",
    credentialUrl: "https://example.org/verify/1",
    verificationStatus: "verified",
    displayOrder: 1,
    featured: true,
    ...overrides,
  };
}

function makeAward(overrides: Partial<AwardRecord> = {}): AwardRecord {
  return {
    ...pub,
    id: "award-1",
    slug: "award-1",
    title: "Engineering Innovation Award",
    issuerName: "Tech Summit",
    awardType: "hackathon-award",
    awardDate: "2025-10",
    placement: "finalist",
    relatedProjectIds: ["staffsphere"],
    evidenceUrl: "https://example.org/award",
    evidenceReference: "private-evidence-token",
    displayOrder: 1,
    featured: true,
    ...overrides,
  };
}

describe("Education Registry, Formatting, Status & Grade Validation (Prompt 24)", () => {
  it("validates and selects verified published education records while stripping internal notes", () => {
    const records = getPublishedEducationRecords({
      institutions: [inst],
      records: [
        makeEdu({ internalNote: "private-academic-note" }),
        makeEdu({
          id: "edu-draft",
          slug: "edu-draft",
          contentStatus: "draft",
          publicationState: "draft",
          published: false,
          approvedForPublication: false,
        }),
      ],
    });
    assert.equal(records.length, 1);
    assert.equal(records[0]?.periodDisplay, "Batch of 2027");
    assert.equal(records[0]?.statusLabel, "Currently pursuing");
    assert.doesNotMatch(JSON.stringify(records), /private-academic-note/);
    assert.equal(getFeaturedEducationRecords(records).length, 1);
    assert.equal(getEducationById(records, "edu-btech")?.institution.id, "ggsipu");
    assert.equal(getInstitutionById(records, "ggsipu")?.name, inst.name);
  });

  it("formats month, year, ongoing expected, and batch academic periods accurately", () => {
    assert.equal(
      formatAcademicPeriod(
        makeEdu({ datePrecision: "month", startDate: "2023-08", expectedGraduation: "2027-05" })
      )?.display,
      "Aug 2023 — Expected May 2027"
    );
    assert.equal(
      formatAcademicPeriod(
        makeEdu({ datePrecision: "year", startDate: "2021", endDate: "2023", status: "completed" })
      )?.display,
      "2021 — 2023"
    );
    assert.equal(
      formatAcademicPeriod(
        makeEdu({ datePrecision: "year", startDate: "2025", endDate: "2023", status: "completed" })
      ),
      null
    );
  });

  it("enforces institution refs, status consistency, and grade original-scale rules", () => {
    assert.equal(
      formatAcademicGrade(
        makeEdu({
          grade: { value: "8.8", scale: "10", format: "cgpa", approvedForPublication: true },
        })
      ),
      "CGPA 8.8 / 10"
    );
    assert.equal(
      formatAcademicGrade(
        makeEdu({
          grade: { value: "8.8", scale: "10", format: "cgpa", approvedForPublication: false },
        })
      ),
      null
    );

    const errs = validateEducation({
      institutions: [inst],
      records: [
        makeEdu({ institutionId: "missing-inst" }),
        makeEdu({
          id: "bad-status",
          slug: "bad-status",
          status: "in-progress",
          datePrecision: "year",
          startDate: "2023",
          endDate: "2025",
        }),
        makeEdu({
          id: "bad-grade",
          slug: "bad-grade",
          grade: { value: "8.8", format: "cgpa", approvedForPublication: true },
        }),
      ],
    }).join("\n");
    assert.match(errs, /unknown or unpublished institutionId/);
    assert.match(errs, /in-progress qualification cannot have a completed endDate/);
    assert.match(errs, /original grading scale/);
  });
});

describe("Credential Validity, Categories, Verification & Privacy (Prompt 24)", () => {
  it("computes active, expired, no-expiration, and unknown validity without hiding expiration", () => {
    assert.equal(getCredentialValidity(makeCred(), REF_MONTH).state, "active");
    assert.equal(
      getCredentialValidity(makeCred({ expirationDate: "2025-03" }), REF_MONTH).state,
      "expired"
    );
    assert.equal(
      getCredentialValidity(
        makeCred({ validityType: "no-expiration", expirationDate: undefined }),
        REF_MONTH
      ).state,
      "no-expiration"
    );
    assert.equal(
      getCredentialValidity(
        makeCred({ validityType: "unknown", expirationDate: undefined }),
        REF_MONTH
      ).state,
      "unknown"
    );
  });

  it("derives dynamic non-empty categories, sorts deterministically, and filters drafts & private evidence", () => {
    const source = [
      makeCred({
        id: "c-old",
        slug: "c-old",
        issueDate: "2024-01",
        categoryIds: ["web-development"],
        featured: false,
      }),
      makeCred({
        id: "c-new",
        slug: "c-new",
        issueDate: "2025-11",
        categoryIds: ["artificial-intelligence", "software-engineering"],
        evidenceReference: "secret-pdf-hash",
      }),
      makeCred({
        id: "c-draft",
        slug: "c-draft",
        contentStatus: "draft",
        publicationState: "review",
        published: false,
        approvedForPublication: false,
      }),
    ];
    const items = getPublishedCredentials({ issuers: [issuerA], credentials: source }, REF_MONTH);
    assert.deepEqual(
      items.map((c) => c.id),
      ["c-new", "c-old"]
    );
    assert.doesNotMatch(JSON.stringify(items), /secret-pdf-hash/);
    assert.equal(getFeaturedCredentials(items).length, 1);
    assert.equal(getCredentialById(items, "c-new")?.issuer.name, "Issuer Alpha");

    const counts = getCredentialCategoryCounts(items);
    assert.equal(counts[0]?.id, "all");
    assert.equal(counts[0]?.count, 2);
    assert.equal(
      counts.some((c) => c.id === "cybersecurity"),
      false
    );
    assert.equal(getCredentialsByCategory(items, "web-development").length, 1);
  });

  it("rejects duplicate credential IDs, invalid issuers, unsafe URLs, and expired-before-issue dates", () => {
    const errs = validateCredentials(
      {
        issuers: [issuerA],
        credentials: [
          makeCred({ id: "dup", slug: "dup-1", issuerId: "missing" }),
          makeCred({ id: "dup", slug: "dup-2", credentialUrl: "javascript:alert(1)" }),
          makeCred({
            id: "bad-exp",
            slug: "bad-exp",
            issueDate: "2025-06",
            expirationDate: "2024-06",
            validityType: "expires",
          }),
        ],
      },
      REF_MONTH
    ).join("\n");
    assert.match(errs, /duplicate credential ID/);
    assert.match(errs, /unknown or unpublished issuerId/);
    assert.match(errs, /unsafe or non-HTTPS credentialUrl/);
    assert.match(errs, /expirationDate cannot precede issueDate/);
  });
});

describe("Awards, Milestones, Continuous Learning & Person JSON-LD (Prompt 24)", () => {
  it("validates award references, milestone source links, and strips private evidence", () => {
    const awards = getPublishedAwards({ awards: [makeAward()] });
    assert.equal(awards.length, 1);
    assert.equal(awards[0]?.placementLabel, "Finalist");
    assert.equal(awards[0]?.relatedProjects[0]?.slug, "staffsphere");
    assert.doesNotMatch(JSON.stringify(awards), /private-evidence-token/);
    assert.equal(getFeaturedAwards(awards).length, 1);

    const ms: ProfessionalMilestone = {
      ...pub,
      id: "ms-1",
      sourceType: "project",
      sourceId: "staffsphere",
      date: "2025-08",
      title: "Launched StaffSphere",
      description: "Milestone description.",
      displayOrder: 1,
    };
    const milestones = getPublishedMilestones({ awards: [makeAward()], milestones: [ms] });
    assert.equal(milestones[0]?.year, "2025");

    const learn: LearningRecord = {
      ...pub,
      id: "learn-1",
      title: "Systems Verification",
      topicArea: "Engineering",
      status: "currently-learning",
      displayOrder: 1,
    };
    const learning = getPublishedLearningRecords({ learning: [learn] });
    assert.equal(learning[0]?.statusLabel, "Currently learning");

    const errs = validateAchievements(
      {
        awards: [makeAward({ relatedProjectIds: ["non-existent-project"] })],
        milestones: [{ ...ms, id: "ms-bad", sourceType: "education", sourceId: "unknown-edu" }],
        learning: [],
      },
      { educationIds: new Set(["edu-btech"]) }
    ).join("\n");
    assert.match(errs, /unknown or unpublished relatedProjectId/);
    assert.match(errs, /unknown education sourceId/);
  });

  it("enriches canonical Person JSON-LD with verified alumniOf, hasCredential, and award without private IDs", () => {
    const education = getPublishedEducationRecords({
      institutions: [inst],
      records: [makeEdu()],
    });
    const credentials = getPublishedCredentials(
      { issuers: [issuerA], credentials: [makeCred({ credentialId: "PRIVATE-SHOULD-NOT-LEAK" })] },
      REF_MONTH
    );
    const awards = getPublishedAwards({ awards: [makeAward()] });

    const jsonLd = buildPersonJsonLd(undefined, [], { education, credentials, awards });
    assert.equal(jsonLd["@type"], "Person");
    const primaryAlumni = Array.isArray(jsonLd.alumniOf) ? jsonLd.alumniOf[0] : jsonLd.alumniOf;
    assert.equal(primaryAlumni?.name, "Guru Gobind Singh Indraprastha University");
    assert.equal(jsonLd.hasCredential?.[0]?.["@type"], "EducationalOccupationalCredential");
    assert.equal(jsonLd.award?.[0], "Engineering Innovation Award");
    assert.doesNotMatch(JSON.stringify(jsonLd), /PRIVATE-SHOULD-NOT-LEAK/);
  });
});
