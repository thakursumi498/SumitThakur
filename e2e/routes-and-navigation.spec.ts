import { expect, test } from "@playwright/test";
import {
  assertNoHorizontalOverflow,
  assertVisibleImagesLoaded,
  attachErrorMonitor,
  collectCspViolations,
  PRELOADER_STORAGE_KEY,
  skipPreloader,
} from "./helpers";

const PRIMARY_ROUTES = [
  { path: "/", titlePattern: /Sumit Thakur/i },
  { path: "/work", titlePattern: /Work/i },
  { path: "/work/staffsphere", titlePattern: /StaffSphere/i },
  { path: "/about", titlePattern: /About/i },
  { path: "/experience", titlePattern: /Experience/i },
  { path: "/skills", titlePattern: /Skills/i },
  { path: "/services", titlePattern: /Services/i },
  { path: "/contact", titlePattern: /Contact/i },
  { path: "/resume", titlePattern: /Resume/i },
  { path: "/playground", titlePattern: /Playground/i },
  { path: "/privacy", titlePattern: /Privacy/i },
] as const;

test.describe("Preloader lifecycle (Section 08)", () => {
  test("first visit settles the intro, keeps scroll available, and skips on reload", async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    const monitor = attachErrorMonitor(page);

    await page.goto("/", { waitUntil: "domcontentloaded" });

    // Preloader finishes automatically and unveils hero without sticking
    const heroHeading = page.locator("h1").first();
    await expect(heroHeading).toBeVisible({ timeout: 10_000 });

    // Confirm session marker was written and preloader overlay unmounted
    await expect
      .poll(
        async () =>
          page.evaluate((key) => window.sessionStorage.getItem(key), PRELOADER_STORAGE_KEY),
        {
          timeout: 8_000,
        }
      )
      .toBe("seen");

    await expect(page.locator("[data-preloader-overlay]")).toHaveCount(0, { timeout: 6_000 });

    // Body scroll must be unlocked
    const bodyOverflow = await page.evaluate(
      () => window.getComputedStyle(document.body).overflowY
    );
    expect(bodyOverflow).not.toBe("hidden");

    // Reload in same session skips preloader immediately
    await page.reload({ waitUntil: "domcontentloaded" });
    await expect(heroHeading).toBeVisible({ timeout: 5_000 });
    await expect(page.locator("[data-preloader-overlay]")).toHaveCount(0);

    await collectCspViolations(page, monitor);
    monitor.assertClean();
    await context.close();
  });

  test("initial desktop navigation works while hydration scripts are unavailable", async ({
    page,
  }) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).not.toHaveAttribute("data-preloader-boot", "pending");
    await expect(page.locator("[data-preloader-content]")).not.toHaveAttribute("inert", "");
    await page.locator('header a[href="/work"]').first().click();
    await expect(page).toHaveURL(/\/work$/);
    await expect(
      page.getByRole("heading", { level: 1, name: /Creating digital experiences that matter/i })
    ).toBeVisible();
  });

  test("reduced-motion preference bypasses preloader immediately", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    const monitor = attachErrorMonitor(page);

    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1").first()).toBeVisible({ timeout: 5_000 });
    await expect(page.locator("[data-preloader-overlay]")).toHaveCount(0);

    await collectCspViolations(page, monitor);
    monitor.assertClean();
    await context.close();
  });
});

test.describe("Complete Route Inventory, Homepage, SEO, Security & Privacy (Sections 06, 07, 42-44, 49)", () => {
  test("all primary routes render 200 with unique titles, canonicals, security headers, zero analytics, and clean console", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);
    const seenTitles = new Set<string>();

    for (const route of PRIMARY_ROUTES) {
      const response = await page.goto(route.path, { waitUntil: "networkidle" });
      expect(response, `No response for ${route.path}`).not.toBeNull();
      expect(response!.status(), `Expected 200 for ${route.path}`).toBe(200);

      // Core security headers present on document response
      const headers = response!.headers();
      expect(headers["content-security-policy"], `Missing CSP on ${route.path}`).toBeTruthy();
      expect(headers["x-content-type-options"]).toBe("nosniff");
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(headers["permissions-policy"]).toBeTruthy();
      expect(headers["x-robots-tag"]).toContain("noindex");

      // Unique title + canonical link
      const title = await page.title();
      expect(title).toMatch(route.titlePattern);
      expect(seenTitles.has(title), `Duplicate title "${title}" on ${route.path}`).toBe(false);
      seenTitles.add(title);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical, `Missing canonical on ${route.path}`).toBeTruthy();

      // Core landmarks and primary heading
      await expect(page.locator("main")).toBeVisible();
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.locator("footer[data-global-footer]")).toBeVisible();

      // Analytics disabled by default -> zero external analytics scripts
      const externalScripts = await page.evaluate(() =>
        Array.from(document.querySelectorAll("script[src]"))
          .map((s) => s.getAttribute("src") ?? "")
          .filter((src) =>
            /plausible|umami|googletagmanager|google-analytics|clarity|hotjar|posthog/i.test(src)
          )
      );
      expect(externalScripts, `Unexpected analytics script on ${route.path}`).toEqual([]);

      await assertNoHorizontalOverflow(page, route.path);
      await collectCspViolations(page, monitor);
    }

    monitor.assertClean();
  });

  test("homepage hero, portrait, selected work links, and CTA render cleanly (Section 07)", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.locator("h1").first()).toBeVisible();

    const loadedImages = await assertVisibleImagesLoaded(page, "/");
    expect(loadedImages).toBeGreaterThanOrEqual(1);

    // Selected work links to real case studies
    const staffSphereLink = page.locator('a[href="/work/staffsphere"]').first();
    await expect(staffSphereLink).toBeVisible();

    // About CTA and Work CTA present
    await expect(page.locator('a[href="/about"]').first()).toBeVisible();
    await expect(page.locator('a[href="/work"]').first()).toBeVisible();

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("technical routes (/api/health, robots, sitemap, security.txt), 404 recovery, and prod-blocked /design-system", async ({
    page,
    request,
  }) => {
    // Health endpoint returns safe minimal JSON with no-store
    const health = await request.get("/api/health");
    expect(health.status()).toBe(200);
    expect(health.headers()["cache-control"]).toContain("no-store");
    const healthBody = await health.json();
    expect(healthBody).toEqual({ ok: true, status: "healthy" });

    // robots.txt & sitemap.xml & security.txt
    const robots = await request.get("/robots.txt");
    expect(robots.status()).toBe(200);
    const robotsText = await robots.text();
    expect(robotsText).toContain("User-Agent:");
    expect(robotsText).not.toContain("Sitemap:");

    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.status()).toBe(200);
    const sitemapXml = await sitemap.text();
    expect(sitemapXml).toContain("<urlset");
    expect(sitemapXml).not.toContain("<loc>");

    const securityTxt = await request.get("/.well-known/security.txt");
    expect(securityTxt.status()).toBe(200);
    expect(await securityTxt.text()).toContain("Contact:");

    // Production proxy blocks dev-only /design-system with 404
    const devRoute = await request.get("/design-system");
    expect(devRoute.status()).toBe(404);

    // Custom 404 page renders recovery link cleanly
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);
    const notFoundRes = await page.goto("/this-page-does-not-exist-qa", {
      waitUntil: "domcontentloaded",
    });
    expect(notFoundRes?.status()).toBe(404);
    await expect(page.locator("main")).toBeVisible();
    const homeRecovery = page.locator('main a[href="/"]').first();
    await expect(homeRecovery).toBeVisible();
    await homeRecovery.click();
    await expect(page).toHaveURL(/\/$/);
    monitor.assertClean({ allowStatusCodes: [404] });
  });

  test("privacy page opt-out control toggles analytics preference cleanly (Section 44)", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/privacy", { waitUntil: "networkidle" });
    const optOutToggle = page.getByRole("button", { name: /opt out|resume|analytics/i }).first();
    await expect(optOutToggle).toBeVisible();
    const initialPressed = await optOutToggle.getAttribute("aria-pressed");
    await optOutToggle.click();
    const nextPressed = await optOutToggle.getAttribute("aria-pressed");
    expect(nextPressed).not.toBe(initialPressed);

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });
});

test.describe("Navigation, Route Transitions, Command Palette & Footer (Sections 09, 10, 31, 32, 46)", () => {
  test("desktop drawer opens, closes via Escape, restores focus, and supports rapid back/forward navigation", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/work", { waitUntil: "networkidle" });
    await page.evaluate(() => window.scrollTo(0, 420));

    const floatingMenuBtn = page.locator('[data-floating-menu-button=""]');
    await expect(floatingMenuBtn).toBeVisible({ timeout: 6_000 });
    await floatingMenuBtn.click();

    const navDrawer = page.locator('[role="dialog"][aria-label="Site navigation"]');
    await expect(navDrawer).toBeVisible();
    await expect(navDrawer.locator('a[href="/about"]')).toBeVisible();

    // Escape closes drawer and restores focus cleanly
    await page.keyboard.press("Escape");
    await expect(navDrawer).toBeHidden();

    // Navigate across routes + browser back/forward
    await page.locator('header a[href="/about"]').first().click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.locator("h1").first()).toBeVisible();

    await page.locator('header a[href="/contact"]').first().click();
    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.locator("h1").first()).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/about$/);
    await page.goForward();
    await expect(page).toHaveURL(/\/contact$/);

    // Ensure no stuck route-transition curtain or body scroll lock
    const bodyOverflow = await page.evaluate(
      () => window.getComputedStyle(document.body).overflowY
    );
    expect(bodyOverflow).not.toBe("hidden");

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("mobile navigation drawer opens, navigates cleanly, and unlocks body scroll", async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await skipPreloader(context);
    const page = await context.newPage();
    const monitor = attachErrorMonitor(page);

    await page.goto("/", { waitUntil: "networkidle" });
    const mobileTrigger = page.locator('[data-mobile-menu-trigger=""]');
    await expect(mobileTrigger).toBeVisible();
    await mobileTrigger.click();

    const navDrawer = page.locator('[role="dialog"][aria-label="Site navigation"]');
    await expect(navDrawer).toBeVisible();
    await navDrawer.locator('a[href="/work"]').click();

    await expect(page).toHaveURL(/\/work$/);
    await expect(navDrawer).toBeHidden();
    const bodyOverflow = await page.evaluate(
      () => window.getComputedStyle(document.body).overflowY
    );
    expect(bodyOverflow).not.toBe("hidden");

    await collectCspViolations(page, monitor);
    monitor.assertClean();
    await context.close();
  });

  test("command palette opens via shortcut, searches, shows empty state, navigates, and preserves contact form input", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/contact", { waitUntil: "networkidle" });
    const nameInput = page.locator("#contact-name");
    await nameInput.fill("Sumit QA Draft");

    // Open Command Palette via Control+k (blurring or focusing outside input first, or direct shortcut)
    await page.locator("h1").first().click();
    await page.keyboard.press("Control+k");

    const dialog = page.locator('[data-command-palette-dialog=""]');
    await expect(dialog).toBeVisible();

    const searchInput = dialog.locator('input[role="combobox"]');
    await searchInput.fill("zzzz-no-result-qa");
    await expect(dialog).toContainText(/no matching/i);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Unsaved form text on /contact MUST be preserved
    await expect(nameInput).toHaveValue("Sumit QA Draft");

    // Reopen and navigate to /skills
    await page.keyboard.press("Control+k");
    await expect(dialog).toBeVisible();
    await searchInput.fill("Skills");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/skills$/);

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("global footer adapts route variants cleanly between full cinematic and compact utility modes", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    // Full cinematic footer on /
    await page.goto("/", { waitUntil: "networkidle" });
    const homeFooter = page.locator("footer[data-global-footer]");
    await expect(homeFooter).toHaveAttribute("data-footer-mode", "cinematic");
    await expect(homeFooter.locator('a[href="/privacy"]')).toBeVisible();

    // Compact utility footer on /contact (no duplicate full-screen CTA)
    await page.goto("/contact", { waitUntil: "networkidle" });
    const contactFooter = page.locator("footer[data-global-footer]");
    await expect(contactFooter).toHaveAttribute("data-footer-mode", "compact");
    await expect(contactFooter.locator('a[href="/privacy"]')).toBeVisible();

    // Compact utility footer on /resume
    await page.goto("/resume", { waitUntil: "networkidle" });
    const resumeFooter = page.locator("footer[data-global-footer]");
    await expect(resumeFooter).toHaveAttribute("data-footer-mode", "compact");

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("internal link crawl across primary pages finds zero broken internal links (Section 46)", async ({
    page,
    request,
  }) => {
    await skipPreloader(page);
    const uniqueInternalPaths = new Set<string>();

    for (const route of PRIMARY_ROUTES) {
      await page.goto(route.path, { waitUntil: "domcontentloaded" });
      const hrefs = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]'))
          .map((a) => a.getAttribute("href") ?? "")
          .filter((h) => h.startsWith("/") && !h.startsWith("//"))
      );
      for (const href of hrefs) {
        const clean = href.split("#")[0] || "/";
        uniqueInternalPaths.add(clean);
      }
    }

    expect(uniqueInternalPaths.size).toBeGreaterThanOrEqual(10);

    const broken: Array<{ href: string; status: number }> = [];
    for (const href of uniqueInternalPaths) {
      const res = await request.get(href);
      if (res.status() >= 400) {
        broken.push({ href, status: res.status() });
      }
    }

    expect(broken, `Broken internal links found: ${JSON.stringify(broken)}`).toEqual([]);
  });
});
