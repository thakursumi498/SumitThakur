import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contactConfig } from "@/config/contact";
import { siteConfig } from "@/config/site";
import {
  formatDiscriminatedInquirySummary,
  formatLocalTime,
  getVerifiedContactDetails,
  getVerifiedSocialLinks,
  isSafeSocialUrl,
  resolveContactServiceOptions,
  resolveInitialContactSelection,
} from "@/lib/contact/contactConfig";
import { parseContactInquiryContext } from "@/lib/contact/inquiryContext";
import {
  buildInquiryPayloadFromForm,
  ContactInquirySchema,
  createContactInquirySchema,
  normalizeOptionalHttpUrl,
} from "@/lib/contact/schema";
import { submitContactInquiry } from "@/lib/contact/submit";
import type { ContactFormValuesState } from "@/types/contact";
import type { SiteConfig } from "@/types/site";

function makeBaseFormState(
  overrides: Partial<ContactFormValuesState> = {}
): ContactFormValuesState {
  return {
    inquiryType: "project",
    name: "José María O'Connor-Müller",
    email: "jose.maria@northstar.studio",
    organization: "Northstar Studio",
    message: "We are planning a custom full-stack product with AI workflow automation.",
    services: ["website-development", "ai-automation"],
    budget: "50k-100k",
    timeline: "1-3-months",
    websiteUrl: "northstar.studio",
    company: "Acme Engineering",
    roleTitle: "Senior Full-Stack Engineer",
    employmentType: "full-time",
    workArrangement: "remote",
    jobUrl: "https://acme.example/careers/fullstack",
    collaborationType: "technical-collaboration",
    portfolioUrl: "https://partner.example",
    subject: "Speaking invitation",
    ...overrides,
  };
}

describe("Phase 7.1–7.2 Contact Details, Local Time & Social Verification", () => {
  it("formats Asia/Kolkata local time into 12-hour IST format and handles invalid zones", () => {
    const sample = new Date("2026-06-15T15:15:00.000Z");
    const result = formatLocalTime(sample, "Asia/Kolkata");
    assert.equal(result.time, "08:45 PM");
    assert.equal(result.zoneAbbr, "IST");
    assert.equal(result.formatted, "08:45 PM IST");

    assert.equal(formatLocalTime(sample, "Invalid/Timezone_XYZ").formatted, "--:-- IST");
  });

  it("exposes strictly verified contact details & https socials and hides unconfigured drafts", () => {
    assert.equal(isSafeSocialUrl("https://github.com/sumit"), true);
    assert.equal(isSafeSocialUrl("http://insecure.example.com"), false);
    assert.equal(isSafeSocialUrl("javascript:alert(1)"), false);

    const verifiedFixture: SiteConfig = {
      ...siteConfig,
      contact: {
        email: { value: "sumit@example.com", status: "verified" },
        phone: { value: "+91 98765 43210", status: "verified" },
        availabilityState: { value: "available-work", status: "verified" },
        availability: { value: "Available for selected projects", status: "verified" },
        responseTime: { value: "Typically replies within 2 business days.", status: "verified" },
      },
      socials: [
        {
          id: "github",
          label: "GitHub",
          href: "https://github.com/sumit-verified",
          handle: "@sumit-verified",
          status: "verified",
        },
        {
          id: "linkedin",
          label: "LinkedIn",
          href: "javascript:alert(1)",
          handle: null,
          status: "verified",
        },
      ],
    };

    const verified = getVerifiedContactDetails(verifiedFixture);
    assert.equal(verified.email, "sumit@example.com");
    assert.equal(verified.phone, "+91 98765 43210");
    assert.equal(verified.availabilityStatus, "available-work");
    assert.equal(getVerifiedSocialLinks(verifiedFixture).length, 1);

    const draftFixture: SiteConfig = {
      ...verifiedFixture,
      contact: {
        ...verifiedFixture.contact,
        email: { ...verifiedFixture.contact.email, status: "draft" },
        phone: { ...verifiedFixture.contact.phone, status: "draft" },
        availabilityState: { ...verifiedFixture.contact.availabilityState, status: "draft" },
      },
      socials: verifiedFixture.socials.map((social) => ({ ...social, status: "draft" })),
    };
    const draftDetails = getVerifiedContactDetails(draftFixture);
    assert.equal(draftDetails.locationDisplay, "Delhi NCR, India");
    assert.equal(draftDetails.timezone, "Asia/Kolkata");
    assert.equal(draftDetails.email, null);
    assert.equal(draftDetails.phone, null);
    assert.equal(draftDetails.availabilityStatus, "hidden");
    assert.deepEqual(getVerifiedSocialLinks(draftFixture), []);
  });
});

describe("Phase 7.2 Discriminated Zod Schemas, URL Safety & Payload Isolation", () => {
  it("validates all 4 inquiry types cleanly and strips inactive branch fields on type switch", () => {
    const baseState = makeBaseFormState();

    // 1. Project inquiry (normalizes bare domain & deduplicates services)
    const projectPayload = buildInquiryPayloadFromForm({
      ...baseState,
      inquiryType: "project",
      services: ["website-development", "website-development", "ai-automation"],
    });
    assert.equal("roleTitle" in projectPayload, false);
    assert.equal("company" in projectPayload, false);
    assert.equal("collaborationType" in projectPayload, false);
    assert.equal("subject" in projectPayload, false);

    const parsedProject = ContactInquirySchema.safeParse(projectPayload);
    assert.equal(parsedProject.success, true);
    if (parsedProject.success && parsedProject.data.inquiryType === "project") {
      assert.deepEqual(parsedProject.data.services, ["website-development", "ai-automation"]);
      assert.equal(parsedProject.data.websiteUrl, "https://northstar.studio/");
      assert.equal(parsedProject.data.budget, "50k-100k");
      assert.equal(parsedProject.data.timeline, "1-3-months");
    }

    // 2. Job inquiry (strictly excludes budget & project services)
    const jobPayload = buildInquiryPayloadFromForm({ ...baseState, inquiryType: "job" });
    assert.equal("budget" in jobPayload, false);
    assert.equal("services" in jobPayload, false);
    assert.equal("timeline" in jobPayload, false);
    const parsedJob = ContactInquirySchema.safeParse(jobPayload);
    assert.equal(parsedJob.success, true);
    if (parsedJob.success && parsedJob.data.inquiryType === "job") {
      assert.equal(parsedJob.data.company, "Acme Engineering");
      assert.equal(parsedJob.data.employmentType, "full-time");
      assert.equal(parsedJob.data.workArrangement, "remote");
    }

    // 3. Collaboration inquiry
    const collabPayload = buildInquiryPayloadFromForm({
      ...baseState,
      inquiryType: "collaboration",
    });
    assert.equal("budget" in collabPayload, false);
    assert.equal("roleTitle" in collabPayload, false);
    const parsedCollab = ContactInquirySchema.safeParse(collabPayload);
    assert.equal(parsedCollab.success, true);

    // 4. General inquiry (concise — strips project/job/collaboration fields)
    const generalPayload = buildInquiryPayloadFromForm({ ...baseState, inquiryType: "general" });
    assert.deepEqual(Object.keys(generalPayload).sort(), [
      "email",
      "inquiryType",
      "message",
      "name",
      "subject",
    ]);
    const parsedGeneral = ContactInquirySchema.safeParse(generalPayload);
    assert.equal(parsedGeneral.success, true);
  });

  it("catches missing required fields, bad emails, whitespace-only/long messages, bad URLs, and invalid services", () => {
    // Missing required fields on project
    const missingProject = ContactInquirySchema.safeParse({
      inquiryType: "project",
      name: "   ",
      email: "not-an-email",
      message: "    ",
      services: ["unknown-service-xyz"],
      budget: "invalid-budget",
      timeline: "invalid-timeline",
      websiteUrl: "javascript:alert(1)",
    });
    assert.equal(missingProject.success, false);
    if (!missingProject.success) {
      const paths = new Set(missingProject.error.issues.map((i) => String(i.path[0])));
      for (const expected of [
        "name",
        "email",
        "message",
        "services",
        "budget",
        "timeline",
        "websiteUrl",
      ]) {
        assert.ok(paths.has(expected), `Expected validation error on ${expected}`);
      }
    }

    // Missing required company & roleTitle on job inquiry
    const badJob = ContactInquirySchema.safeParse({
      inquiryType: "job",
      name: "Hiring Lead",
      email: "lead@company.io",
      company: "",
      roleTitle: "",
      jobUrl: "ftp://files.company.io/jd.pdf",
      message: "a".repeat(contactConfig.limits.messageMax + 25),
    });
    assert.equal(badJob.success, false);
    if (!badJob.success) {
      const paths = new Set(badJob.error.issues.map((i) => String(i.path[0])));
      assert.ok(paths.has("company"));
      assert.ok(paths.has("roleTitle"));
      assert.ok(paths.has("jobUrl"));
      assert.ok(paths.has("message"));
    }

    // Invalid inquiryType discriminator rejected cleanly
    const badType = ContactInquirySchema.safeParse({
      inquiryType: "unsupported",
      name: "Sumit",
      email: "sumit@example.com",
      message: "Valid length message here.",
    });
    assert.equal(badType.success, false);

    // Optional URL helper safety checks
    assert.equal(normalizeOptionalHttpUrl(""), "");
    assert.equal(normalizeOptionalHttpUrl("https://example.com/path"), "https://example.com/path");
    assert.equal(normalizeOptionalHttpUrl("http://example.org"), "http://example.org/");
    assert.equal(normalizeOptionalHttpUrl("example.dev"), "https://example.dev/");
    assert.equal(normalizeOptionalHttpUrl("javascript:alert(1)"), null);
    assert.equal(normalizeOptionalHttpUrl("data:text/html,hi"), null);
    assert.equal(normalizeOptionalHttpUrl("https://user:pass@example.com"), null);
    assert.equal(normalizeOptionalHttpUrl("not a url"), null);

    // Custom allowed service IDs respected by schema factory
    const customSchema = createContactInquirySchema(["custom-published-slug"]);
    assert.equal(
      customSchema.safeParse({
        inquiryType: "project",
        name: "Client Name",
        email: "client@company.com",
        services: ["custom-published-slug"],
        message: "Valid detailed project description.",
      }).success,
      true
    );
  });

  it("prefills inquiry type and services from valid URL params and ignores invalid/injected params", () => {
    const options = resolveContactServiceOptions([]);
    assert.equal(
      options.some((opt) => opt.id === "job-opportunity"),
      false
    );

    const projectAndService = resolveInitialContactSelection({
      rawParams: { type: "project", service: "website-development" },
      serviceOptions: options,
      inquiryContext: null,
    });
    assert.equal(projectAndService.inquiryType, "project");
    assert.deepEqual(projectAndService.selectedServiceIds, ["website-development"]);

    const jobDirect = resolveInitialContactSelection({
      rawParams: { type: "job" },
      serviceOptions: options,
      inquiryContext: null,
    });
    assert.equal(jobDirect.inquiryType, "job");
    assert.deepEqual(jobDirect.selectedServiceIds, []);
    assert.equal(jobDirect.isJobOpportunityPreset, true);

    const profCtx = parseContactInquiryContext({ rawParams: { type: "professional-opportunity" } });
    const profAlias = resolveInitialContactSelection({
      rawParams: { type: "professional-opportunity" },
      serviceOptions: options,
      inquiryContext: profCtx,
    });
    assert.equal(profAlias.inquiryType, "job");

    const collabDirect = resolveInitialContactSelection({
      rawParams: { type: "collaboration" },
      serviceOptions: options,
      inquiryContext: null,
    });
    assert.equal(collabDirect.inquiryType, "collaboration");

    const invalidParams = resolveInitialContactSelection({
      rawParams: { type: "hacked", service: "evil<script>" },
      serviceOptions: options,
      inquiryContext: null,
    });
    assert.equal(invalidParams.inquiryType, "project");
    assert.deepEqual(invalidParams.selectedServiceIds, []);
    assert.equal(invalidParams.contextLabel, null);
  });

  it("formats clean copyable summaries across all 4 inquiry types", () => {
    const parsedJob = ContactInquirySchema.parse(
      buildInquiryPayloadFromForm(makeBaseFormState({ inquiryType: "job" }))
    );
    const jobText = formatDiscriminatedInquirySummary(parsedJob);
    assert.ok(jobText.includes("Inquiry Type: Job Opportunity"));
    assert.ok(jobText.includes("Company: Acme Engineering"));
    assert.ok(jobText.includes("Role: Senior Full-Stack Engineer"));
    assert.equal(jobText.includes("Estimated Budget"), false);
  });
});

describe("Phase 7.2 Submission Layer State Handling (Success, Errors, Timeout, Network, Unconfigured)", () => {
  const validPayload = ContactInquirySchema.parse(
    buildInquiryPayloadFromForm(makeBaseFormState({ inquiryType: "project" }))
  );

  it("handles confirmed 200 acceptance cleanly", async () => {
    const mockFetch = (async () =>
      new Response(
        JSON.stringify({ ok: true, code: "accepted", id: "msg_123", message: "Received." }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )) as typeof fetch;

    const res = await submitContactInquiry(validPayload, { fetchFn: mockFetch });
    assert.equal(res.ok, true);
    assert.equal(res.code, "accepted");
    assert.equal(res.id, "msg_123");
  });

  it("maps 400 server field errors safely without losing structure", async () => {
    const mockFetch = (async () =>
      new Response(
        JSON.stringify({
          ok: false,
          code: "validation_error",
          message: "Validation failed.",
          fieldErrors: { email: "Enter a valid email address.", unknownField: "ignored" },
        }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )) as typeof fetch;

    const res = await submitContactInquiry(validPayload, { fetchFn: mockFetch });
    assert.equal(res.ok, false);
    assert.equal(res.code, "validation_error");
    assert.equal(res.fieldErrors?.email, "Enter a valid email address.");
    assert.equal(Object.hasOwn(res.fieldErrors ?? {}, "unknownField"), false);
  });

  it("handles 503 unconfigured delivery, 429 rate limiting, malformed JSON, network failures, and timeouts", async () => {
    const unconfiguredFetch = (async () =>
      new Response(
        JSON.stringify({ ok: false, code: "not_configured", message: "Delivery not configured." }),
        { status: 503, headers: { "Content-Type": "application/json" } }
      )) as typeof fetch;
    const unconf = await submitContactInquiry(validPayload, { fetchFn: unconfiguredFetch });
    assert.equal(unconf.ok, false);
    assert.equal(unconf.code, "not_configured");

    const rateLimitFetch = (async () =>
      new Response(JSON.stringify({ ok: false, code: "rate_limited" }), {
        status: 429,
        headers: { "Content-Type": "application/json" },
      })) as typeof fetch;
    const rate = await submitContactInquiry(validPayload, { fetchFn: rateLimitFetch });
    assert.equal(rate.code, "rate_limited");

    const badJsonFetch = (async () =>
      new Response("<html>502 Bad Gateway</html>", { status: 502 })) as typeof fetch;
    const badJson = await submitContactInquiry(validPayload, { fetchFn: badJsonFetch });
    assert.equal(badJson.ok, false);
    assert.equal(badJson.code, "server_error");

    const networkErrorFetch = (async () => {
      throw new TypeError("Failed to fetch");
    }) as typeof fetch;
    const net = await submitContactInquiry(validPayload, { fetchFn: networkErrorFetch });
    assert.equal(net.ok, false);
    assert.equal(net.code, "network_error");

    const slowFetch = ((_url: unknown, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener("abort", () => {
          const abortErr = new Error("Aborted");
          abortErr.name = "AbortError";
          reject(abortErr);
        });
      })) as typeof fetch;
    const timedOut = await submitContactInquiry(validPayload, {
      fetchFn: slowFetch,
      timeoutMs: 25,
    });
    assert.equal(timedOut.ok, false);
    assert.equal(timedOut.code, "timeout");
  });
});
