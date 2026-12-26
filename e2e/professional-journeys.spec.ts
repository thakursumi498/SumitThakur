import { expect, test, type Page } from "@playwright/test";
import { skipPreloader } from "./helpers";

const inquiry = {
  name: "Portfolio QA",
  email: "reviewer@example.com",
  message: "I would like to discuss an example engineering opportunity.",
};

async function fillSharedFields(page: Page) {
  await page.locator("#contact-name").fill(inquiry.name);
  await page.locator("#contact-email").fill(inquiry.email);
  await page.locator("#contact-message").fill(inquiry.message);
}

async function expectMockedInquiry(page: Page, kind: "project" | "collaboration") {
  const reference = "INQ-20261220-JOURNEY";
  let submitted: unknown;

  await page.route("**/api/contact", async (route) => {
    submitted = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      json: { success: true, ok: true, code: "ACCEPTED", inquiryId: reference },
    });
  });
  await page.locator('button[type="submit"]').click();
  await expect(page.getByText(reference, { exact: false })).toBeVisible();
  expect(submitted).toMatchObject({ ...inquiry, inquiryType: kind });
}

test.describe("Professional user journeys on the local production build", () => {
  test.skip(Boolean(process.env.E2E_BASE_URL), "Requires the credential-free local build");

  test("client reads a case study and submits a project inquiry with a mocked acceptance", async ({
    page,
  }) => {
    await skipPreloader(page);
    await page.goto("/");
    await page.locator('header a[href="/work"]').first().click();
    await expect(page).toHaveURL(/\/work$/);
    await page.locator('main a[href="/work/staffsphere"]').first().click();
    await expect(page.getByRole("heading", { level: 1, name: "StaffSphere" })).toBeVisible();
    await page.locator('footer a[href="/services"]').first().click();
    await expect(page).toHaveURL(/\/services$/);
    await page.locator('main a[href="/contact"]').first().click();
    await page.getByRole("radio", { name: /new project/i }).click();
    await expect(page.getByRole("radio", { name: /new project/i })).toHaveAttribute(
      "aria-checked",
      "true"
    );
    await fillSharedFields(page);
    await expectMockedInquiry(page, "project");
  });

  test("recruiter reaches the CV, downloads the PDF and opens the job inquiry", async ({
    page,
    request,
  }) => {
    await skipPreloader(page);
    await page.goto("/");
    await page.locator('header a[href="/about"]').first().click();
    await expect(page).toHaveURL(/\/about$/);
    await page.locator('main a[href="/resume"]').first().click();
    await expect(page).toHaveURL(/\/resume$/);
    await page.getByRole("radio", { name: /Recruiter Mode/i }).click();
    const pdfLink = page.locator('main a[download][href$=".pdf"]').first();
    const href = await pdfLink.getAttribute("href");
    expect(href).toMatch(/^\/(?:resume|documents)\//);
    const pdf = await request.get(href!);
    expect(pdf.ok()).toBe(true);
    expect(pdf.headers()["content-type"]).toContain("application/pdf");
    await page.locator('main a[href="/contact?type=job"]').first().click();
    await expect(page.getByRole("radio", { name: /Job Opportunity/i })).toHaveAttribute(
      "aria-checked",
      "true"
    );
  });

  test("founder moves from skills to the work archive and starts a collaboration", async ({
    page,
  }) => {
    await skipPreloader(page);
    await page.goto("/");
    await page.locator('footer a[href="/skills"]').first().click();
    await expect(page).toHaveURL(/\/skills$/);
    await page.locator('footer a[href="/work"]').first().click();
    await page.locator('main a[href="/work/relay"]').first().click();
    await expect(page.getByRole("heading", { level: 1, name: "Relay" })).toBeVisible();
    await page.locator('header a[href="/contact"]').first().click();
    await page.getByRole("radio", { name: /Collaboration/i }).click();
    await expect(page.locator("#contact-portfolio-url")).toBeVisible();
    await fillSharedFields(page);
    await expectMockedInquiry(page, "collaboration");
  });

  test("mobile visitor reaches a project and the contact form using the drawer", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await skipPreloader(page);
    await page.goto("/");

    const drawer = page.getByRole("dialog", { name: "Site navigation" });
    const trigger = page.locator('[data-mobile-menu-trigger=""]');
    await trigger.click();
    await drawer.locator('a[href="/work"]').click();
    await expect(page).toHaveURL(/\/work$/);
    await page.locator('main a[href="/work/property25"]').first().click();
    await expect(page.getByRole("heading", { level: 1, name: "Property25" })).toBeVisible();
    await trigger.click();
    await drawer.locator('a[href="/contact"]').click();
    await expect(page.locator("#contact-name")).toBeVisible();
    await expect(drawer).toBeHidden();
  });

  test("keyboard visitor finds a project and completes the shared contact fields", async ({
    page,
    browserName,
  }) => {
    await skipPreloader(page);
    await page.goto("/");
    const tab = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
    await page.keyboard.press(tab);
    await expect(page.getByRole("link", { name: /Skip to main content/i })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();

    async function chooseInPalette(query: string) {
      await page.keyboard.press("Control+k");
      const combobox = page.locator('[data-command-palette-dialog=""]').getByRole("combobox");
      await expect(combobox).toBeFocused();
      await page.keyboard.insertText(query);
      await page.keyboard.press("Enter");
    }

    await chooseInPalette("StaffSphere");
    await expect(page).toHaveURL(/\/work\/staffsphere$/);
    await chooseInPalette("Contact");
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.locator("[data-project-route-curtain]")).toHaveCount(0, { timeout: 6_000 });
    await expect(page.locator("#contact-name")).toBeVisible();

    for (const [selector, value] of [
      ["#contact-name", inquiry.name],
      ["#contact-email", inquiry.email],
      ["#contact-message", inquiry.message],
    ] as const) {
      const field = page.locator(selector);
      for (
        let step = 0;
        step < 30 && !(await field.evaluate((node) => node === document.activeElement));
        step++
      ) {
        await page.keyboard.press(tab);
      }
      await expect(field).toBeFocused();
      await page.keyboard.insertText(value);
      await expect(field).toHaveValue(value);
    }
  });
});
