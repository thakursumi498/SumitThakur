import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatDuration,
  formatExperiencePeriod,
  getExperienceDuration,
  getTotalExperience,
  parseEmploymentDate,
  validatePeriod,
} from "@/lib/experience/dates";
import {
  getExperiencePageData,
  getFeaturedExperiences,
  getPublishedExperiences,
  validateExperience,
  type ExperienceRegistry,
} from "@/lib/experience/registry";
import {
  resolveRouteNavigationAppearance,
  resolveRouteTransitionTitle,
} from "@/lib/animations/navigation";
import { buildExperienceMetadata, buildExperiencePersonJsonLd } from "@/lib/seo/experience";
import type { ExperiencePeriod, ProfessionalExperience } from "@/types/experience";

const reference = "2026-06";
const published = { contentStatus: "verified", published: true } as const;
const finished = (
  startDate: string,
  endDate: string,
  datePrecision: "month" | "year" = "month"
): ExperiencePeriod => ({ startDate, endDate, datePrecision, isCurrent: false });
const current: ExperiencePeriod = { startDate: "2025-03", datePrecision: "month", isCurrent: true };
function role(
  id: string,
  period: ExperiencePeriod = current,
  overrides: Partial<ProfessionalExperience> = {}
): ProfessionalExperience {
  return {
    ...published,
    id,
    slug: id,
    roleTitle: id,
    organizationId: "example",
    employmentType: "contract",
    period,
    ...overrides,
  };
}
const registry = (...experiences: ProfessionalExperience[]): ExperienceRegistry => ({
  organizations: [{ ...published, id: "example", name: "Example" }],
  experiences,
  historyComplete: true,
});
const errors = (...items: ProfessionalExperience[]) =>
  validateExperience(registry(...items), reference).join("\n");

describe("Employment dates and month accounting", () => {
  it("parses only calendar years and valid two-digit months", () => {
    for (const value of [
      undefined,
      "",
      "0000",
      "2026-00",
      "2026-13",
      "2025-4",
      "2024-02-01",
      "2026 ",
      "Dec 2025",
    ])
      assert.equal(parseEmploymentDate(value), null);
    assert.deepEqual(parseEmploymentDate("2024-02"), { year: 2024, month: 2, label: "Feb 2024" });
    assert.equal(parseEmploymentDate("2026")?.month, null);
  });
  it("formats current roles against an explicit reference month", () => {
    assert.deepEqual(formatExperiencePeriod(current, reference), {
      start: "Mar 2025",
      end: "Present",
    });
    assert.equal(getExperienceDuration(current, reference), "1 year 4 months");
    assert.equal(getExperienceDuration(current, "2025-03"), "1 month");
    assert.equal(getExperienceDuration(current, "2025"), null);
  });
  it("preserves year precision and never creates month durations for it", () => {
    const years = finished("2022", "2023", "year");
    assert.deepEqual(formatExperiencePeriod(years, reference), { start: "2022", end: "2023" });
    assert.equal(getExperienceDuration(years, reference), null);
    assert.equal(
      getExperienceDuration({ ...current, startDate: "2026", datePrecision: "year" }, reference),
      null
    );
    assert.equal(getTotalExperience([role("a", years)], reference, true), null);
  });
  it("counts both endpoint months including the same month only once", () => {
    const same = finished("2024-12", "2024-12");
    assert.equal(getExperienceDuration(same, reference), "1 month");
    assert.deepEqual(formatExperiencePeriod(same, reference), { start: "Dec 2024", end: null });
    assert.equal(getExperienceDuration(finished("2024-12", "2025-01"), reference), "2 months");
    assert.equal(getExperienceDuration(finished("2024-07", "2025-06"), reference), "1 year");
    assert.equal(formatDuration(11), "11 months");
    assert.equal(formatDuration(25), "2 years 1 month");
    assert.equal(formatDuration(0), null);
  });
  it("fails closed for reversed, incomplete, inconsistent, or future dates", () => {
    for (const period of [
      finished("", "2024-10"),
      finished("2025-08", "2025-07"),
      finished("2025-01", "2026-07"),
      finished("2025", "2026"),
      finished("2025-02", "2026", "month"),
      finished("2025-02", ""),
      { ...current, startDate: "2027-08" },
      { ...current, endDate: "2026-02" },
      { ...current, isCurrent: undefined },
    ] as ExperiencePeriod[]) {
      assert.ok(validatePeriod(period, reference));
      assert.equal(getExperienceDuration(period, reference), null);
      assert.equal(formatExperiencePeriod(period, reference), null);
    }
  });
  it("merges nested, touching, disjoint, and concurrent roles without counting gaps", () => {
    const periods = [
      role("a"),
      role("b", finished("2025-01", "2025-05")),
      role("c", finished("2025-03", "2025-04")),
      role("d", finished("2024-06", "2024-07")),
      role("e", finished("2024-07", "2024-09")),
      role("f"),
    ];
    assert.equal(getTotalExperience(periods, reference, true), "1 year 10 months");
    assert.equal(getTotalExperience(periods.reverse(), reference, true), "1 year 10 months");
  });
  it("withholds incomplete totals and excludes volunteer roles", () => {
    assert.equal(getTotalExperience([role("a")], reference, false), null);
    for (const employmentType of [undefined, "other", "volunteer"] as const) {
      assert.equal(
        getTotalExperience([role("a", current, { employmentType })], reference, true),
        null
      );
    }
    assert.equal(
      getTotalExperience(
        [role("a"), role("b", finished("2022-01", "2023-01"), { employmentType: "volunteer" })],
        reference,
        true
      ),
      "1 year 4 months"
    );
    assert.equal(
      getTotalExperience([role("a", current, { published: false })], reference, true),
      null
    );
  });
});

describe("Experience registry and disclosure privacy", () => {
  it("groups by chronology across roles at the same organization with stable ties", () => {
    const data = registry(
      role("z"),
      role("c", finished("2020-03", "2025-12")),
      role("a"),
      role("b", current, { displayOrder: 1 }),
      role("d", finished("2023-04", "2025-11"), { displayOrder: 0 })
    );
    const history = getExperiencePageData(data, reference);
    assert.deepEqual(
      history.roles.map((item) => item.id),
      ["b", "a", "z", "c", "d"]
    );
    assert.equal(history.organizationCount, 1);
    assert.equal(data.experiences[0]?.id, "z");
    assert.equal(getFeaturedExperiences(history.roles).length, 3);
  });
  it("filters drafts, approved but unpublished items and private evidence from the public model", () => {
    const draft = { contentStatus: "draft", published: false } as const;
    const data = registry(
      role("active", current, {
        featured: true,
        responsibilities: [
          { ...draft, text: "private task" },
          { ...published, text: "Reviewed forms." },
        ],
        contributions: [{ ...draft, title: "private design", summary: "private code" }],
        achievements: [
          { ...published, text: "Shipped a form.", evidenceId: "private-source" },
          { ...draft, text: "private", evidenceId: "private" },
        ],
      }),
      role("private-role", current, draft),
      role("private-other", current, { published: false }),
      role("second")
    );
    const rows = getPublishedExperiences(data, reference);
    assert.doesNotMatch(JSON.stringify(rows), /private/);
    assert.deepEqual(rows[0]?.responsibilities, ["Reviewed forms."]);
    assert.deepEqual(
      getFeaturedExperiences(rows).map((item) => item.id),
      ["active"]
    );
    assert.equal(rows.length, 2);
  });
  it("rejects invalid employers, website URLs and logos", () => {
    assert.match(errors(role("a", current, { organizationId: "missing" })), /organization/);
    for (const overrides of [
      { published: false },
      { website: "javascript:alert(1)" },
      { website: "https://user@example.org" },
      { logo: { approved: true, src: "/unknown.svg", width: 20, height: 20, alt: "" } },
    ] as const) {
      const data = {
        ...registry(role("a")),
        organizations: [{ ...published, id: "example", name: "Example", ...overrides }],
      };
      assert.ok(validateExperience(data, reference).length);
    }
  });
  it("joins only published cases and registered technologies", () => {
    assert.match(
      errors(role("a", current, { relatedProjectIds: ["unknown"] })),
      /unpublished project/
    );
    assert.match(
      errors(role("a", current, { technologyIds: ["unknown" as "react"] })),
      /Unknown technology/
    );
    const [entry] = getPublishedExperiences(
      registry(
        role("a", current, {
          relatedProjectIds: ["relay"],
          technologyIds: ["react"],
          workArrangement: "remote",
        })
      ),
      reference
    );
    assert.deepEqual(entry?.technologies, ["React"]);
    assert.equal(entry?.projects[0]?.slug, "relay");
    assert.equal(entry?.place, "Remote");
  });
  it("rejects duplicate identifiers, slugs, and repeated records", () => {
    assert.match(errors(role("a"), role("a")), /duplicate role ID/);
    assert.match(errors(role("a"), role("b", current, { slug: "a" })), /duplicate role slug/);
    assert.match(errors(role("a"), role("b", current, { roleTitle: "a" })), /Duplicate employment/);
  });
  it("rejects unpublished approvals, blank headings, responsibilities and unsupported metrics", () => {
    assert.match(errors(role("a", current, { contentStatus: "draft" })), /publication status/);
    assert.match(errors(role("a", current, { roleTitle: " " })), /title required/);
    assert.match(
      errors(role("a", current, { responsibilities: [{ ...published, text: "" }] })),
      /Empty responsibility/
    );
    assert.match(
      errors(role("a", current, { achievements: [{ ...published, text: "Won", evidenceId: "" }] })),
      /evidence/
    );
    assert.match(
      errors(
        role("a", current, {
          achievements: [
            {
              ...published,
              text: "Reduced time",
              evidenceId: "id",
              measurement: {
                metric: "Time",
                unit: "ms",
                baseline: 20,
                result: 10,
                period: "",
                approved: true,
              },
            },
          ],
        })
      ),
      /metric/
    );
  });
  it("uses the light header and registered transition title on deep links", () => {
    assert.equal(resolveRouteNavigationAppearance("/experience"), "light");
    assert.equal(resolveRouteTransitionTitle("/experience#experience-example"), "Experience");
  });

  it("enforces the 4-state publication workflow (draft, review, approved, published)", () => {
    const data = registry(
      role("pub", current, { publicationState: "published" }),
      role("rev", current, { publicationState: "review", published: false }),
      role("app", current, { publicationState: "approved", published: false }),
      role("drf", current, {
        contentStatus: "draft",
        publicationState: "draft",
        published: false,
      })
    );
    const rows = getPublishedExperiences(data, reference);
    assert.deepEqual(
      rows.map((r) => r.id),
      ["pub"]
    );
    assert.equal(rows[0]?.company.initials, "EX");
    assert.equal(rows[0]?.navYears, "2025 — Present");

    // Rejects published: true when publicationState is not "published"
    assert.match(
      errors(role("bad-state", current, { publicationState: "approved", published: true })),
      /publication status/
    );
  });

  it("builds truthful Experience SEO metadata and Person JSON-LD without former worksFor or JobPosting", (t) => {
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
    const emptyHistory = getExperiencePageData(registry(), reference);
    const emptyMeta = buildExperienceMetadata(emptyHistory);
    assert.deepEqual(emptyMeta.robots, { index: false, follow: true });
    const emptyJsonLd = buildExperiencePersonJsonLd(emptyHistory);
    assert.equal(emptyJsonLd["@type"], "Person");
    assert.equal(emptyJsonLd.worksFor, undefined);
    assert.equal(emptyJsonLd.hasOccupation, undefined);

    const populatedData: ExperienceRegistry = {
      organizations: [
        {
          ...published,
          id: "current-org",
          name: "Current Studio",
          website: "https://example.org/",
        },
        { ...published, id: "former-org", name: "Former Studio" },
      ],
      experiences: [
        role("current-role", current, { organizationId: "current-org", roleTitle: "Lead Dev" }),
        role("former-role", finished("2023-01", "2024-06"), {
          organizationId: "former-org",
          roleTitle: "Junior Dev",
        }),
      ],
      historyComplete: true,
    };
    const populatedHistory = getExperiencePageData(populatedData, reference);
    const populatedMeta = buildExperienceMetadata(populatedHistory);
    assert.deepEqual(populatedMeta.robots, { index: true, follow: true });

    const populatedJsonLd = buildExperiencePersonJsonLd(populatedHistory);
    assert.equal(populatedJsonLd["@type"], "Person");
    assert.deepEqual(populatedJsonLd.worksFor, [
      { "@type": "Organization", name: "Current Studio", url: "https://example.org/" },
    ]);
    assert.equal(populatedJsonLd.hasOccupation?.length, 2);
    assert.doesNotMatch(JSON.stringify(populatedJsonLd), /JobPosting/);
  });
});
