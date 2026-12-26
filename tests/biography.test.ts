import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { biographyConfig } from "../src/config/biography";
import {
  buildPublishedBiography,
  getBiographyReadingTime,
  getPublishedChapters,
  validateBiography,
} from "../src/lib/biography";
import type { BiographyChapter, BiographyStatement } from "../src/types/biography";

function makeApprovedChapter(overrides: Partial<BiographyChapter> = {}): BiographyChapter {
  return {
    id: "chapter-one",
    slug: "chapter-one",
    title: "Building resilient software systems",
    shortTitle: "Chapter One",
    order: 1,
    summary: "Verified summary for chapter one.",
    layout: "text-led",
    theme: "light",
    publicationState: "published",
    published: true,
    approvedForPublication: true,
    contentBlocks: [
      {
        type: "paragraph",
        id: "p1",
        text: "A focused paragraph describing verified technical work and design decisions across digital products.",
      },
    ],
    ...overrides,
  };
}

describe("Biography Publication, Validation, Reading Time & Privacy (Prompt 22)", () => {
  it("excludes draft, review, approved-not-published, and unapproved chapters from public output", () => {
    const chapters: BiographyChapter[] = [
      makeApprovedChapter({
        id: "c-draft",
        slug: "c-draft",
        order: 1,
        publicationState: "draft",
        published: false,
        approvedForPublication: false,
      }),
      makeApprovedChapter({
        id: "c-review",
        slug: "c-review",
        order: 2,
        publicationState: "review",
        published: false,
        approvedForPublication: false,
      }),
      makeApprovedChapter({
        id: "c-approved",
        slug: "c-approved",
        order: 3,
        publicationState: "approved",
        published: false,
        approvedForPublication: true,
      }),
      makeApprovedChapter({
        id: "c-unapproved-flag",
        slug: "c-unapproved-flag",
        order: 4,
        publicationState: "published",
        published: true,
        approvedForPublication: false,
      }),
      makeApprovedChapter({
        id: "c-live",
        slug: "c-live",
        order: 5,
        internalVerificationNote: "PRIVATE INTERNAL NOTE",
      }),
    ];

    const published = getPublishedChapters(chapters);
    assert.equal(published.length, 1);
    assert.equal(published[0]?.id, "c-live");
    assert.equal(published[0]?.formattedNumber, "01");
    assert.equal(
      "internalVerificationNote" in (published[0] as unknown as Record<string, unknown>),
      false
    );
  });

  it("orders published chapters deterministically and computes tabular chapter numbers", () => {
    const chapters: BiographyChapter[] = [
      makeApprovedChapter({ id: "c-third", slug: "third", order: 3 }),
      makeApprovedChapter({ id: "c-first", slug: "first", order: 1 }),
      makeApprovedChapter({ id: "c-second-b", slug: "second-b", order: 2 }),
      makeApprovedChapter({ id: "c-second-a", slug: "second-a", order: 2 }),
    ];

    const published = getPublishedChapters(chapters);
    assert.deepEqual(
      published.map((c) => [c.id, c.formattedNumber]),
      [
        ["c-first", "01"],
        ["c-second-a", "02"],
        ["c-second-b", "03"],
        ["c-third", "04"],
      ]
    );
  });

  it("degrades photo-dependent layouts cleanly to text-led when approved media is missing or fails disk check", () => {
    const chapters: BiographyChapter[] = [
      makeApprovedChapter({
        id: "c-unapproved-photo",
        slug: "unapproved-photo",
        order: 1,
        layout: "text-left-image-right",
        media: {
          id: "m1",
          src: "/images/about/biography/workspace.webp",
          alt: "Workspace photo",
          width: 1200,
          height: 1500,
          aspectRatio: "4:5",
          approvedForPublication: false,
        },
      }),
      makeApprovedChapter({
        id: "c-missing-file",
        slug: "missing-file",
        order: 2,
        layout: "full-width-image",
        media: {
          id: "m2",
          src: "/images/about/biography/not-on-disk.webp",
          alt: "Missing file photo",
          width: 1600,
          height: 1000,
          aspectRatio: "16:10",
          approvedForPublication: true,
          privacyReviewed: true,
        },
      }),
    ];

    const data = buildPublishedBiography(chapters, {
      mediaExists: () => false,
    });

    assert.equal(data.chapters[0]?.layout, "text-led");
    assert.equal(data.chapters[0]?.media, null);
    assert.equal(data.chapters[1]?.layout, "text-led");
    assert.equal(data.chapters[1]?.media, null);
  });

  it("resolves only canonical published projects and strips unknown/unpublished references", () => {
    const chapters: BiographyChapter[] = [
      makeApprovedChapter({
        id: "c-projects",
        slug: "projects",
        order: 1,
        relatedProjectIds: ["staffsphere", "non-existent-slug", "relay", "staffsphere"],
      }),
    ];

    const data = buildPublishedBiography(chapters);
    assert.deepEqual(
      data.chapters[0]?.relatedProjects.map((p) => p.slug),
      ["staffsphere", "relay"]
    );
  });

  it("hides sticky chapter navigation on short biographies and enables it at >= minimumChapters", () => {
    const shortData = buildPublishedBiography([
      makeApprovedChapter({ id: "c1", slug: "c1", order: 1 }),
    ]);
    assert.equal(shortData.showNavigation, false);
    assert.equal(shortData.showProgress, false);

    const longData = buildPublishedBiography([
      makeApprovedChapter({ id: "c1", slug: "c1", order: 1 }),
      makeApprovedChapter({ id: "c2", slug: "c2", order: 2 }),
      makeApprovedChapter({ id: "c3", slug: "c3", order: 3 }),
    ]);
    assert.equal(longData.showNavigation, true);
    assert.equal(longData.showProgress, true);

    const emptyData = buildPublishedBiography([]);
    assert.equal(emptyData.chapters.length, 0);
    assert.equal(emptyData.darkStatement, null);
    assert.equal(emptyData.conclusion, null);
  });

  it("calculates reading time strictly from published prose and omits it below minimumWords", () => {
    const shortChapters = getPublishedChapters([makeApprovedChapter()]);
    assert.equal(getBiographyReadingTime(shortChapters), null);

    const longText = Array.from({ length: 240 }, () => "engineering").join(" ");
    const longChapters = getPublishedChapters([
      makeApprovedChapter({
        contentBlocks: [{ type: "paragraph", id: "p-long", text: longText }],
      }),
    ]);

    const estimate = getBiographyReadingTime(longChapters, {
      wordsPerMinute: biographyConfig.readingTime.wordsPerMinute,
      minimumWords: 220,
    });
    assert.ok(estimate !== null);
    assert.equal(estimate.minutes, 1);
    assert.equal(estimate.label, "1 min read");
  });

  it("withholds unapproved statements and validates duplicate IDs, bad slugs, empty chapters, duplicate image pairs, and invalid project refs", () => {
    const unapprovedStatement: BiographyStatement = {
      id: "st-1",
      text: "Unapproved draft statement.",
      approvedForPublication: false,
    };

    const data = buildPublishedBiography([makeApprovedChapter()], {
      darkStatement: unapprovedStatement,
    });
    assert.equal(data.darkStatement, null);

    const invalidResult = validateBiography([
      makeApprovedChapter({
        id: "dup-id",
        slug: "Invalid Slug!",
        order: 0,
        published: true,
        publicationState: "draft",
        approvedForPublication: false,
        contentBlocks: [],
        relatedProjectIds: ["fake-project"],
      }),
      makeApprovedChapter({
        id: "dup-id",
        slug: "valid-slug",
        order: 1,
        media: {
          id: "m1",
          src: "/images/about/biography/same.webp",
          alt: "Primary",
          width: 1200,
          height: 900,
          aspectRatio: "4:3",
          approvedForPublication: true,
          privacyReviewed: false,
        },
        secondaryMedia: {
          id: "m2",
          src: "/images/about/biography/same.webp",
          alt: "Duplicate secondary",
          width: 1200,
          height: 900,
          aspectRatio: "4:3",
          approvedForPublication: true,
        },
      }),
    ]);

    assert.equal(invalidResult.valid, false);
    assert.ok(invalidResult.errors.some((e) => e.field === "id"));
    assert.ok(invalidResult.errors.some((e) => e.field === "slug"));
    assert.ok(invalidResult.errors.some((e) => e.field === "published"));
    assert.ok(invalidResult.errors.some((e) => e.field === "contentBlocks"));
    assert.ok(invalidResult.errors.some((e) => e.field === "relatedProjectIds"));
    assert.ok(invalidResult.errors.some((e) => e.field === "media.privacyReviewed"));
    assert.ok(invalidResult.errors.some((e) => e.field === "secondaryMedia.src"));
  });
});
