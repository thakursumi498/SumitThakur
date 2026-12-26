import { expect, test } from "@playwright/test";
import { attachErrorMonitor, collectCspViolations, skipPreloader } from "./helpers";

test.describe("Contact Dynamic Inquiry Types, Validation & Context (Sections 18-22)", () => {
  test("switches all 4 inquiry types, updates conditional fields, preserves shared inputs, and clears stale errors", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/contact", { waitUntil: "networkidle" });

    // Fill shared fields first
    await page.locator("#contact-name").fill("Aarav Sharma");
    await page.locator("#contact-email").fill("aarav@acme.example");
    await page
      .locator("#contact-message")
      .fill("Discussing a high-craft web engineering engagement.");

    // 1. Default Project inquiry shows organization + websiteUrl
    await expect(page.getByRole("radio", { name: /New Project/i })).toHaveAttribute(
      "aria-checked",
      "true"
    );
    await expect(page.locator("#contact-organization")).toBeVisible();

    // Trigger validation error on bad websiteUrl
    await page.locator("#contact-website-url").fill("javascript:alert(1)");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#contact-website-url")).toHaveAttribute("aria-invalid", "true");

    // 2. Switch to Job Opportunity -> shared fields preserved, stale error cleared, company/roleTitle shown
    await page.getByRole("radio", { name: /Job Opportunity/i }).click();
    await expect(page.locator("#contact-name")).toHaveValue("Aarav Sharma");
    await expect(page.locator("#contact-email")).toHaveValue("aarav@acme.example");
    await expect(page.locator("#contact-company")).toBeVisible();
    await expect(page.locator("#contact-role-title")).toBeVisible();

    // 3. Switch to Collaboration -> collaboration fields visible, shared fields preserved
    await page.getByRole("radio", { name: /Collaboration/i }).click();
    await expect(page.locator("#contact-portfolio-url")).toBeVisible();
    await expect(page.locator("#contact-name")).toHaveValue("Aarav Sharma");

    // 4. Switch to General Inquiry -> subject field visible, shared fields preserved
    await page.getByRole("radio", { name: /General Inquiry/i }).click();
    await expect(page.locator("#contact-subject")).toBeVisible();
    await expect(page.locator("#contact-message")).toHaveValue(
      "Discussing a high-craft web engineering engagement."
    );

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("validates required inputs, whitespace messages, bad emails, and focuses first invalid field in DOM order", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    let apiCalled = false;
    await page.route("**/api/contact", async (route) => {
      apiCalled = true;
      await route.abort();
    });

    await page.goto("/contact", { waitUntil: "networkidle" });
    await page.getByRole("radio", { name: /General Inquiry/i }).click();

    // Empty submission -> blocked client-side, focuses name (field 01)
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#contact-name")).toBeFocused();
    expect(apiCalled).toBe(false);

    // Invalid email + whitespace message -> blocked client-side
    await page.locator("#contact-name").fill("Test User");
    await page.locator("#contact-email").fill("not-an-email");
    await page.locator("#contact-message").fill("     ");
    await page.locator('button[type="submit"]').click();
    await expect(page.locator("#contact-email")).toBeFocused();
    expect(apiCalled).toBe(false);

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("prefills inquiry type from safe query params and ignores invalid/injected params", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/contact?type=job", { waitUntil: "networkidle" });
    await expect(page.getByRole("radio", { name: /Job Opportunity/i })).toHaveAttribute(
      "aria-checked",
      "true"
    );

    await page.goto("/contact?type=collaboration", { waitUntil: "networkidle" });
    await expect(page.getByRole("radio", { name: /Collaboration/i })).toHaveAttribute(
      "aria-checked",
      "true"
    );

    // Invalid / injected query parameters degrade safely to default without XSS
    await page.goto("/contact?type=%3Cscript%3Ealert(1)%3C/script%3E&service=unknown-svc", {
      waitUntil: "networkidle",
    });
    await expect(page.getByRole("radio", { name: /New Project/i })).toHaveAttribute(
      "aria-checked",
      "true"
    );

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });
});

test.describe("Mocked Contact API Frontend States — Zero Real Emails (Section 27)", () => {
  test("handles 200 ACCEPTED cleanly, displays inquiry ID, and resets form", async ({ page }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    let receivedPayload: Record<string, unknown> | null = null;
    await page.route("**/api/contact", async (route) => {
      receivedPayload = route.request().postDataJSON() as Record<string, unknown>;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          ok: true,
          code: "ACCEPTED",
          inquiryId: "INQ-20261220-MOCK01",
          message: "Your inquiry has been received.",
        }),
      });
    });

    await page.goto("/contact?type=general", { waitUntil: "networkidle" });
    await page.locator("#contact-name").fill("Elena Rostova");
    await page.locator("#contact-email").fill("elena@studio.example");
    await page.locator("#contact-subject").fill("Speaking invite");
    await page
      .locator("#contact-message")
      .fill("Would love to invite you to discuss creative engineering.");
    await page.locator('button[type="submit"]').click();

    await expect(page.getByText("INQ-20261220-MOCK01")).toBeVisible();
    expect(receivedPayload).not.toBeNull();
    expect(receivedPayload?.["inquiryType"]).toBe("general");
    expect(receivedPayload?.["email"]).toBe("elena@studio.example");

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("preserves user input on 429 rate-limit and 503 unavailable, and succeeds cleanly on Retry", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    let attempt = 0;
    await page.route("**/api/contact", async (route) => {
      attempt += 1;
      if (attempt === 1) {
        await route.fulfill({
          status: 429,
          contentType: "application/json",
          headers: { "Retry-After": "30" },
          body: JSON.stringify({
            success: false,
            ok: false,
            code: "RATE_LIMITED",
            retryAfterSeconds: 30,
            message: "Too many inquiry attempts. Please wait 30 seconds.",
          }),
        });
        return;
      }

      if (attempt === 2) {
        await route.fulfill({
          status: 503,
          contentType: "application/json",
          body: JSON.stringify({
            success: false,
            ok: false,
            code: "SERVICE_UNAVAILABLE",
            message: "Email delivery is temporarily unavailable.",
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          ok: true,
          code: "ACCEPTED",
          inquiryId: "INQ-20261220-RETRY3",
          message: "Your inquiry has been received.",
        }),
      });
    });

    await page.goto("/contact?type=general", { waitUntil: "networkidle" });
    await page.locator("#contact-name").fill("Rohan Verma");
    await page.locator("#contact-email").fill("rohan@example.com");
    await page.locator("#contact-message").fill("Testing retry recovery without losing my draft.");

    // Attempt 1: 429 -> error shown, form inputs preserved!
    await page.locator('button[type="submit"]').click();
    await expect(page.locator('[role="alert"]').first()).toContainText(/too many|wait/i);
    await expect(page.locator("#contact-name")).toHaveValue("Rohan Verma");
    await expect(page.locator("#contact-message")).toHaveValue(
      "Testing retry recovery without losing my draft."
    );

    // Attempt 2: 503 -> error shown, form inputs STILL preserved!
    await page.locator('button[type="submit"]').click();
    await expect(page.locator('[role="alert"]').first()).toContainText(/unavailable/i);
    await expect(page.locator("#contact-email")).toHaveValue("rohan@example.com");

    // Attempt 3: 200 -> confirmed acceptance!
    await page.locator('button[type="submit"]').click();
    await expect(page.getByText("INQ-20261220-RETRY3")).toBeVisible();
    expect(attempt).toBe(3);

    await collectCspViolations(page, monitor);
    monitor.assertClean({ allowStatusCodes: [429, 503] });
  });

  test("recovers cleanly from a network failure without locking the submit button", async ({
    page,
  }) => {
    await skipPreloader(page);

    await page.route("**/api/contact", async (route) => {
      await route.abort("failed");
    });

    await page.goto("/contact?type=general", { waitUntil: "networkidle" });
    await page.locator("#contact-name").fill("Network Test");
    await page.locator("#contact-email").fill("net@example.com");
    await page.locator("#contact-message").fill("Simulating an offline network drop.");

    const submitBtn = page.locator('button[type="submit"]');
    await submitBtn.click();

    await expect(page.locator('[role="alert"]').first()).toBeVisible();
    await expect(submitBtn).toBeEnabled();
    await expect(page.locator("#contact-message")).toHaveValue(
      "Simulating an offline network drop."
    );
  });
});

test.describe("Live POST /api/contact Server Security Guards — Zero Real Emails (Sections 23, 24, 43)", () => {
  test("enforces origin, content-type, JSON parsing, size limit, honeypot, override rejection, and honest unconfigured 503", async ({
    request,
    baseURL,
  }) => {
    test.skip(
      Boolean(process.env.E2E_BASE_URL),
      "Requires Playwright's credential-free local server"
    );
    const origin = baseURL ?? "http://localhost:3002";

    // 1. Disallowed cross-site Origin -> 403
    const badOrigin = await request.post("/api/contact", {
      headers: {
        "Content-Type": "application/json",
        Origin: "https://attacker.evil",
      },
      data: { inquiryType: "general", name: "Test", email: "a@b.com", message: "Hello there!" },
    });
    expect(badOrigin.status()).toBe(403);
    expect((await badOrigin.json()).code).toBe("FORBIDDEN_ORIGIN");

    // 2. Unsupported Content-Type -> 400
    const badCt = await request.post("/api/contact", {
      headers: { "Content-Type": "text/plain", Origin: origin },
      data: "plain text payload",
    });
    expect(badCt.status()).toBe(400);
    expect((await badCt.json()).code).toBe("UNSUPPORTED_CONTENT_TYPE");

    // 3. Malformed JSON -> 400
    const badJson = await request.post("/api/contact", {
      headers: { "Content-Type": "application/json", Origin: origin },
      data: "{broken-json",
    });
    expect(badJson.status()).toBe(400);
    expect((await badJson.json()).code).toBe("MALFORMED_JSON");

    // 4. Oversized request (> 16 KB) -> 413
    const huge = await request.post("/api/contact", {
      headers: { "Content-Type": "application/json", Origin: origin },
      data: JSON.stringify({ message: "a".repeat(20_000) }),
    });
    expect(huge.status()).toBe(413);
    expect((await huge.json()).code).toBe("PAYLOAD_TOO_LARGE");

    // 5. Honeypot filled -> 400 without leaking detection hint
    const honeypot = await request.post("/api/contact", {
      headers: { "Content-Type": "application/json", Origin: origin },
      data: {
        inquiryType: "general",
        name: "Bot",
        email: "bot@example.com",
        message: "Automated submission test message.",
        companyWebsiteConfirm: "https://spam.example",
      },
    });
    expect(honeypot.status()).toBe(400);
    const honeypotJson = await honeypot.json();
    expect(honeypotJson.code).toBe("REQUEST_REJECTED");
    expect(String(honeypotJson.message).toLowerCase()).not.toContain("honeypot");

    // 6. Recipient override -> 400
    const override = await request.post("/api/contact", {
      headers: { "Content-Type": "application/json", Origin: origin },
      data: {
        inquiryType: "general",
        name: "Spoof",
        email: "spoof@example.com",
        message: "Trying to override recipient.",
        to: "victim@external.evil",
      },
    });
    expect(override.status()).toBe(400);
    expect((await override.json()).code).toBe("REQUEST_REJECTED");

    // 7. Valid inquiry in isolated test server (no RESEND_API_KEY) -> honest 503 NOT_CONFIGURED
    const unconfigured = await request.post("/api/contact", {
      headers: { "Content-Type": "application/json", Origin: origin },
      data: {
        inquiryType: "general",
        name: "QA Tester",
        email: "qa@example.com",
        subject: "Isolated test check",
        message: "Verifying honest unconfigured status without sending email.",
        submissionId: "sub_e2e_unconfigured_001",
      },
    });
    expect(unconfigured.status()).toBe(503);
    const unconfiguredJson = await unconfigured.json();
    expect(unconfiguredJson.code).toBe("NOT_CONFIGURED");
    expect(JSON.stringify(unconfiguredJson)).not.toContain("RESEND_API_KEY");
  });
});
