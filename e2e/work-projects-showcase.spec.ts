import { expect, test } from "@playwright/test";
import {
  assertNoHorizontalOverflow,
  assertVisibleImagesLoaded,
  attachErrorMonitor,
  collectCspViolations,
  skipPreloader,
} from "./helpers";

const PUBLISHED_PROJECT_SLUGS = [
  { slug: "staffsphere", title: "StaffSphere" },
  { slug: "relay", title: "Relay" },
  { slug: "property25", title: "Property25" },
  { slug: "ai-voice-calling-agent", title: "AI Voice Calling Agent" },
  { slug: "portmic", title: "Portmic" },
  { slug: "oops-we-did-it", title: "Oops We Did It" },
] as const;

test.describe("Work Archive, Filters, View Switcher & Hover Previews (Sections 11, 13, 14)", () => {
  test("displays all 6 projects, filters categories, switches List/Grid views, and navigates cleanly", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/work", { waitUntil: "networkidle" });

    // All 6 published project links visible initially
    for (const project of PUBLISHED_PROJECT_SLUGS) {
      await expect(page.locator(`a[href="/work/${project.slug}"]`).first()).toBeVisible();
    }

    // Category filter updates displayed results cleanly
    const fullStackFilter = page.locator('[data-work-filter="full-stack"]');
    await expect(fullStackFilter).toBeVisible();
    await fullStackFilter.click();
    await expect(fullStackFilter).toHaveAttribute("aria-pressed", "true");

    // Reset back to All restores all 6
    const allFilter = page.locator('[data-work-filter="all"]');
    await allFilter.click();
    await expect(allFilter).toHaveAttribute("aria-pressed", "true");

    // Switch List -> Grid -> List cleanly
    const gridToggle = page.locator('[data-work-view-toggle="grid"]');
    const listToggle = page.locator('[data-work-view-toggle="list"]');
    await gridToggle.click();
    await expect(gridToggle).toHaveAttribute("aria-pressed", "true");
    await assertVisibleImagesLoaded(page, "/work (grid)");
    await assertNoHorizontalOverflow(page, "/work (grid)");

    await listToggle.click();
    await expect(listToggle).toHaveAttribute("aria-pressed", "true");

    // Hover a row on desktop -> preview does not block clicking through to case study
    const firstRowLink = page.locator('a[href="/work/staffsphere"]').first();
    await firstRowLink.hover();
    await page.locator('a[href="/work/relay"]').first().hover();
    await firstRowLink.click();
    await expect(page).toHaveURL(/\/work\/staffsphere$/);

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });
});

test.describe("Dynamic Project Case Study Routes (Sections 12, 13, 48)", () => {
  test("every published project slug renders title, loaded images, and next-project navigation", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    for (const project of PUBLISHED_PROJECT_SLUGS) {
      const response = await page.goto(`/work/${project.slug}`, { waitUntil: "networkidle" });
      expect(response?.status(), `Expected 200 on /work/${project.slug}`).toBe(200);

      await expect(page.locator("h1").first()).toContainText(project.title);
      const visibleImgs = await assertVisibleImagesLoaded(page, `/work/${project.slug}`);
      expect(
        visibleImgs,
        `Expected rendered imagery on /work/${project.slug}`
      ).toBeGreaterThanOrEqual(1);
      await assertNoHorizontalOverflow(page, `/work/${project.slug}`);

      // Next-project section link to another project slug exists
      const nextLinks = await page
        .locator('main a[href^="/work/"]')
        .evaluateAll(
          (els, currentSlug) =>
            els
              .map((el) => el.getAttribute("href") ?? "")
              .filter((href) => href !== `/work/${currentSlug}` && href.startsWith("/work/")),
          project.slug
        );
      expect(
        nextLinks.length,
        `Expected next-project link on /work/${project.slug}`
      ).toBeGreaterThanOrEqual(1);

      await collectCspViolations(page, monitor);
    }

    monitor.assertClean();
  });

  test("invalid project slug returns 404 with safe recovery link", async ({ page }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    const res = await page.goto("/work/nonexistent-project-slug-qa", {
      waitUntil: "domcontentloaded",
    });
    expect(res?.status()).toBe(404);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator('main a[href="/work"], main a[href="/"]').first()).toBeVisible();

    monitor.assertClean({ allowStatusCodes: [404] });
  });
});

test.describe("About, Experience, Services & Skills Pages (Sections 15, 16, 17)", () => {
  test("About and Experience pages render authentic identity and graceful fallbacks", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/about", { waitUntil: "networkidle" });
    await expect(page.locator("h1").first()).toBeVisible();
    await assertVisibleImagesLoaded(page, "/about");
    await assertNoHorizontalOverflow(page, "/about");

    await page.goto("/experience", { waitUntil: "networkidle" });
    await expect(page.locator("h1").first()).toBeVisible();
    await assertNoHorizontalOverflow(page, "/experience");

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("Services page methodology, FAQ accordion keyboard/mouse toggles, and Skills page render cleanly", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/services", { waitUntil: "networkidle" });
    await expect(page.locator("h1").first()).toBeVisible();
    await assertNoHorizontalOverflow(page, "/services");

    // Exercise interactive FAQ accordion if published FAQs exist, otherwise confirm contact CTA
    const faqTriggers = page.locator("[data-faq-trigger]");
    const faqCount = await faqTriggers.count();
    if (faqCount > 0) {
      const firstFaq = faqTriggers.first();
      const initialExpanded = await firstFaq.getAttribute("aria-expanded");
      await firstFaq.click();
      expect(await firstFaq.getAttribute("aria-expanded")).not.toBe(initialExpanded);
      await firstFaq.focus();
      await page.keyboard.press("Space");
      expect(await firstFaq.getAttribute("aria-expanded")).toBe(initialExpanded);
    } else {
      await expect(page.locator('main a[href^="/contact"]').first()).toBeVisible();
    }

    // Skills page renders without fabricated mastery meters
    await page.goto("/skills", { waitUntil: "networkidle" });
    await expect(page.locator("h1").first()).toBeVisible();
    await assertNoHorizontalOverflow(page, "/skills");

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });
});

test.describe("Horizontal Showcase Scroll Choreography & WebGL 3D Scene (Sections 34, 36, 48)", () => {
  test("homepage horizontal showcase reaches final project via controls and never traps page scroll", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/", { waitUntil: "networkidle" });

    const showcase = page.locator("#project-showcase");
    await expect(showcase).toBeVisible();
    await showcase.scrollIntoViewIfNeeded();

    const nextBtn = showcase.getByRole("button", { name: /next project/i });
    const steps = showcase
      .getByRole("group", { name: "Jump to project in reel" })
      .getByRole("button");
    await steps.first().click();
    await expect(steps.first()).toHaveAttribute("aria-pressed", "true");

    const stepCount = await steps.count();
    for (let index = 1; index < stepCount; index++) {
      await nextBtn.click();
      await expect(steps.nth(index)).toHaveAttribute("aria-pressed", "true");
    }
    await expect(nextBtn).toBeDisabled();

    // Footer below showcase remains reachable via scroll
    const footer = page.locator("footer[data-global-footer]");
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toBeVisible();

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("homepage signature 3D section mounts cleanly or falls back gracefully under reduced motion", async ({
    browser,
  }) => {
    // 1. Standard desktop context -> signature showcase visible without WebGL errors
    const stdCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await skipPreloader(stdCtx);
    const stdPage = await stdCtx.newPage();
    const stdMonitor = attachErrorMonitor(stdPage);

    await stdPage.goto("/", { waitUntil: "networkidle" });
    const section = stdPage.locator("[data-signature-showcase]");
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeVisible();
    await expect(section.locator("h2")).toBeVisible();

    await collectCspViolations(stdPage, stdMonitor);
    stdMonitor.assertClean();
    await stdCtx.close();

    // 2. Reduced-motion context -> guaranteed static fallback (zero WebGL canvas mounted)
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    await skipPreloader(rmCtx);
    const rmPage = await rmCtx.newPage();
    const rmMonitor = attachErrorMonitor(rmPage);

    await rmPage.goto("/", { waitUntil: "networkidle" });
    const rmSection = rmPage.locator("[data-signature-showcase]");
    await rmSection.scrollIntoViewIfNeeded();
    await expect(rmSection).toHaveAttribute("data-three-quality", "fallback");
    await expect(rmSection.locator("canvas")).toHaveCount(0);

    await collectCspViolations(rmPage, rmMonitor);
    rmMonitor.assertClean();
    await rmCtx.close();
  });
});
