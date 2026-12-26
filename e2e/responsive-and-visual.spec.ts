import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import {
  assertNoHorizontalOverflow,
  assertVisibleImagesLoaded,
  attachErrorMonitor,
  collectCspViolations,
  freezeDynamicClock,
  skipPreloader,
} from "./helpers";

const VIEWPORT_MATRIX = [
  { name: "320-xs", width: 320, height: 640 },
  { name: "360-sm", width: 360, height: 740 },
  { name: "375-compact", width: 375, height: 812 },
  { name: "390-iphone", width: 390, height: 844 },
  { name: "430-iphone-max", width: 430, height: 932 },
  { name: "600-large-phone", width: 600, height: 900 },
  { name: "768-tablet", width: 768, height: 1024 },
  { name: "820-tablet", width: 820, height: 1180 },
  { name: "844x390-landscape", width: 844, height: 390 },
  { name: "1024-laptop", width: 1024, height: 768 },
  { name: "1280-desktop", width: 1280, height: 800 },
  { name: "1440-desktop", width: 1440, height: 900 },
  { name: "1920-wide", width: 1920, height: 1080 },
  { name: "2560-large", width: 2560, height: 1440 },
] as const;

const RESPONSIVE_ROUTES = [
  "/",
  "/work",
  "/work/staffsphere",
  "/about",
  "/experience",
  "/services",
  "/skills",
  "/contact",
  "/resume",
  "/playground",
  "/privacy",
] as const;

test.describe("Responsive Viewport Matrix (Section 38)", () => {
  test("zero unintended horizontal overflow across 320px–2560px and mobile landscape", async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    // Stress all key templates at the narrow, mobile, tablet and two desktop sizes.
    for (const vp of VIEWPORT_MATRIX) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      const routesForViewport = [320, 390, 768, 1440, 2560].includes(vp.width)
        ? RESPONSIVE_ROUTES
        : (["/", "/work", "/contact", "/resume"] as const);

      for (const route of routesForViewport) {
        await page.goto(route, { waitUntil: "domcontentloaded" });
        await expect(page.locator("h1").first()).toBeVisible();
        await assertNoHorizontalOverflow(page, `${route} @ ${vp.name} (${vp.width}x${vp.height})`);
      }
    }

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });
});

test.describe("Keyboard-Only Navigation Audit (Section 40)", () => {
  test("Skip-to-content link and keyboard Tab flow work cleanly on core routes", async ({
    page,
    browserName,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);
    // On macOS, WebKit uses Option+Tab to include links and other controls.
    const tabKey = browserName === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";

    for (const route of ["/", "/work", "/contact", "/resume"]) {
      await page.goto(route, { waitUntil: "networkidle" });

      // First Tab should land on Skip to main content link
      await page.keyboard.press(tabKey);
      const activeText = await page.evaluate(
        () => document.activeElement?.textContent?.trim() ?? ""
      );
      expect(activeText.toLowerCase(), `First Tab on ${route} should focus skip link`).toContain(
        "skip"
      );

      // Activate skip link and verify subsequent Tabs focus interactive controls cleanly
      await page.keyboard.press("Enter");
      await expect(page.locator("main")).toBeFocused();
      await page.keyboard.press(tabKey);
      const active = page.locator(":focus");
      await expect(active).toHaveCount(1);
      await expect(active).not.toHaveAttribute("id", "main-content");
    }

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });
});

test.describe("Visual Regression Screenshot Captures @visual (Section 47)", () => {
  test("captures deterministic desktop & mobile visual audit screenshots with frozen clock", async ({
    browser,
  }) => {
    const outDir = path.join(process.cwd(), "e2e-artifacts", "visual");
    fs.mkdirSync(outDir, { recursive: true });

    const captureSet = async (
      viewport: { width: number; height: number },
      suffix: "desktop" | "mobile",
      targets: Array<{
        name: string;
        path: string;
        setup?: (page: import("@playwright/test").Page) => Promise<void>;
        locator?: string;
      }>
    ) => {
      const ctx = await browser.newContext({
        viewport,
        reducedMotion: "reduce",
      });
      await skipPreloader(ctx);
      const page = await ctx.newPage();
      const monitor = attachErrorMonitor(page);

      for (const target of targets) {
        await page.goto(target.path, { waitUntil: "networkidle" });
        if (target.setup) {
          await target.setup(page);
        }
        await freezeDynamicClock(page);

        const outPath = path.join(outDir, `${target.name}-${suffix}.png`);
        if (target.locator) {
          const el = page.locator(target.locator).first();
          await el.scrollIntoViewIfNeeded();
          await el.screenshot({ path: outPath });
        } else {
          await page.screenshot({ path: outPath, fullPage: false });
        }

        const stat = fs.statSync(outPath);
        expect(stat.size, `Screenshot ${outPath} is empty`).toBeGreaterThan(5_000);
      }

      await collectCspViolations(page, monitor);
      monitor.assertClean();
      await ctx.close();
    };

    await captureSet({ width: 1440, height: 900 }, "desktop", [
      { name: "home", path: "/" },
      { name: "work-list", path: "/work" },
      {
        name: "work-grid",
        path: "/work",
        setup: async (p) => {
          await p.locator('[data-work-view-toggle="grid"]').click();
          await expect(p.locator('[data-work-view-toggle="grid"]')).toHaveAttribute(
            "aria-pressed",
            "true"
          );
          await assertVisibleImagesLoaded(p, "/work (grid visual)");
        },
      },
      { name: "case-study-staffsphere", path: "/work/staffsphere" },
      { name: "case-study-relay", path: "/work/relay" },
      { name: "about", path: "/about" },
      { name: "experience", path: "/experience" },
      { name: "services", path: "/services" },
      { name: "skills", path: "/skills" },
      { name: "contact", path: "/contact" },
      { name: "resume-portfolio", path: "/resume" },
      { name: "resume-recruiter", path: "/resume?view=recruiter" },
      { name: "playground", path: "/playground" },
      { name: "privacy", path: "/privacy" },
      { name: "footer", path: "/", locator: "footer[data-global-footer]" },
    ]);

    await captureSet({ width: 390, height: 844 }, "mobile", [
      { name: "home", path: "/" },
      { name: "work", path: "/work" },
      { name: "case-study-staffsphere", path: "/work/staffsphere" },
      { name: "about", path: "/about" },
      { name: "services", path: "/services" },
      { name: "skills", path: "/skills" },
      { name: "contact", path: "/contact" },
      { name: "resume", path: "/resume" },
      { name: "playground", path: "/playground" },
      { name: "footer", path: "/", locator: "footer[data-global-footer]" },
    ]);
  });
});
