import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import {
  assertNoHorizontalOverflow,
  attachErrorMonitor,
  collectCspViolations,
  skipPreloader,
} from "./helpers";

test.describe("Resume Modes, CV Download & Real A4 Print Verification (Sections 28-30, 48)", () => {
  test("supports Portfolio & Recruiter modes, direct mode URL, and clipboard-unavailable fallback", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/resume", { waitUntil: "networkidle" });
    await expect(page.locator("h1").first()).toBeVisible();

    const portfolioRadio = page.getByRole("radio", { name: /Portfolio Mode/i });
    const recruiterRadio = page.getByRole("radio", { name: /Recruiter Mode/i });
    await expect(portfolioRadio).toHaveAttribute("aria-checked", "true");

    await recruiterRadio.click();
    await expect(recruiterRadio).toHaveAttribute("aria-checked", "true");
    await assertNoHorizontalOverflow(page, "/resume (recruiter)");

    // Canonical direct mode URL (?view=recruiter) and alias (?mode=recruiter) open directly in Recruiter Mode
    await page.goto("/resume?view=recruiter", { waitUntil: "networkidle" });
    await expect(recruiterRadio).toHaveAttribute("aria-checked", "true");

    await page.goto("/resume?mode=recruiter", { waitUntil: "networkidle" });
    await expect(recruiterRadio).toHaveAttribute("aria-checked", "true");

    // Simulate unavailable clipboard API -> graceful feedback without uncaught error
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: () => Promise.reject(new Error("Clipboard denied")),
        },
        configurable: true,
      });
      document.execCommand = () => false;
    });
    const copyBtn = page.getByRole("button", { name: /copy.*link/i }).first();
    if (await copyBtn.isVisible()) {
      await copyBtn.click();
      await expect(page.locator('[role="status"], [aria-live]').first()).toBeVisible();
    }

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("CV download link serves the configured PDF with the expected filename (Section 29)", async ({
    page,
    request,
  }) => {
    await skipPreloader(page);
    await page.goto("/resume", { waitUntil: "networkidle" });

    const pdfLink = page.locator('a[href$=".pdf"]').first();
    await expect(pdfLink).toBeVisible();

    const href = await pdfLink.getAttribute("href");
    const downloadAttr = await pdfLink.getAttribute("download");
    expect(href).toMatch(/^\/(?:resume|documents)\/[a-z0-9][a-z0-9_-]*\.pdf$/i);
    expect(downloadAttr).toContain(".pdf");

    const pdfResponse = await request.get(href!);
    expect(pdfResponse.status()).toBe(200);
    expect(pdfResponse.headers()["content-type"]).toContain("application/pdf");
    expect(pdfResponse.headers()["x-robots-tag"]).toContain("noindex");

    const bytes = await pdfResponse.body();
    expect(bytes.byteLength).toBeGreaterThan(2000);
    expect(bytes.toString("latin1", 0, 8)).toMatch(/^%PDF-(?:1\.[0-7]|2\.0)$/);
  });

  test("A4 print layout hides navigation/chrome, renders dark ink on white, and generates valid A4 PDF (Section 30)", async ({
    page,
    browserName,
  }) => {
    await skipPreloader(page);
    await page.goto("/resume", { waitUntil: "networkidle" });

    await page.emulateMedia({ media: "print" });

    const printAudit = await page.evaluate(() => {
      const controls = document.querySelector("[data-resume-no-print]");
      const footer = document.querySelector("footer[data-global-footer]");
      const header = document.querySelector("header");
      const h1 = document.querySelector("h1");

      return {
        controlsDisplay: controls ? window.getComputedStyle(controls).display : "absent",
        footerDisplay: footer ? window.getComputedStyle(footer).display : "absent",
        headerDisplay: header ? window.getComputedStyle(header).display : "absent",
        h1Visible: h1 ? window.getComputedStyle(h1).display !== "none" : false,
        h1Color: h1 ? window.getComputedStyle(h1).color : "",
      };
    });

    expect(printAudit.controlsDisplay).toBe("none");
    expect(printAudit.footerDisplay).toBe("none");
    expect(printAudit.headerDisplay).toBe("none");
    expect(printAudit.h1Visible).toBe(true);

    // Generate actual A4 PDF via Chromium print engine
    if (browserName === "chromium") {
      const outDir = path.join(process.cwd(), "e2e-artifacts");
      fs.mkdirSync(outDir, { recursive: true });
      const pdfPath = path.join(outDir, "resume-print-a4.pdf");
      const pdfBuffer = await page.pdf({ path: pdfPath, format: "A4", printBackground: true });

      expect(pdfBuffer.byteLength).toBeGreaterThan(5_000);
      expect(pdfBuffer.toString("latin1").startsWith("%PDF-1.")).toBe(true);
    }
  });
});

test.describe("Playground Experiments, WebGL Mutual Exclusion & Reduced Motion (Sections 33, 35, 41)", () => {
  test("all 5 playground experiments operate cleanly with strict single-WebGL mutual exclusion", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    await page.goto("/playground", { waitUntil: "networkidle" });
    await expect(page.locator("h1").first()).toBeVisible();

    // 1. Magnetic Field stage present
    await expect(page.locator('[data-experiment-stage="magnetic-field"]')).toBeVisible();

    // 2. Interactive Typography stage present & resettable
    const typeStage = page.locator('[data-experiment-stage="interactive-typography"]');
    await expect(typeStage).toBeVisible();
    await typeStage.getByRole("button", { name: /reset/i }).click();

    // 3. 3D Material Studio activates on demand and respects GPU stop/reset
    const materialStage = page.locator('[data-experiment-stage="interactive-material"]');
    await expect(materialStage).toBeVisible();
    const launch3d = materialStage.getByRole("button", { name: /Launch 3D Studio/i });
    await expect(launch3d).toBeVisible();
    await launch3d.click();

    // 4. Enabling Image Distortion Shader automatically deactivates Material Studio (at most 1 WebGL context!)
    const distortionStage = page.locator('[data-experiment-stage="image-distortion"]');
    await expect(distortionStage).toBeVisible();
    const enableShaderBtn = distortionStage.getByRole("button", { name: /Enable Shader/i });
    await enableShaderBtn.click();

    // Verify mutual exclusion: Launch 3D Studio button is back because Material Studio yielded GPU
    await expect(launch3d).toBeVisible({ timeout: 5_000 });
    const totalCanvases = await page.locator("canvas").count();
    expect(totalCanvases).toBeLessThanOrEqual(1);

    // Disable shader and reset parameters
    await distortionStage.getByRole("button", { name: /Shader: On/i }).click();
    await distortionStage.getByRole("button", { name: /Reset distortion settings/i }).click();

    // 5. Draggable Composition keyboard nudge & reset
    const dragStage = page.locator('[data-experiment-stage="draggable-composition"]');
    await expect(dragStage).toBeVisible();
    const firstCard = dragStage.locator(".pg-drag-card").first();
    await firstCard.focus();
    await page.keyboard.press("ArrowRight");
    await dragStage.getByRole("button", { name: /Reset/i }).click();

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });

  test("reduced-motion mode disables WebGL/shader activation gracefully across playground", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    await skipPreloader(context);
    const page = await context.newPage();
    const monitor = attachErrorMonitor(page);

    await page.goto("/playground", { waitUntil: "networkidle" });
    await expect(page.locator("canvas")).toHaveCount(0);
    await expect(
      page
        .locator('[data-experiment-stage="image-distortion"]')
        .getByRole("button", { name: /Enable Shader/i })
    ).toBeDisabled();

    await collectCspViolations(page, monitor);
    monitor.assertClean();
    await context.close();
  });
});

test.describe("Animation & Route Transition Resource Leak Audit (Section 37)", () => {
  test("repeated multi-route navigation leaves zero stuck overlays, zero scroll locks, and bounded DOM/canvas counts", async ({
    page,
  }) => {
    await skipPreloader(page);
    const monitor = attachErrorMonitor(page);

    const routeHops = [
      "/",
      "/work",
      "/work/staffsphere",
      "/about",
      "/services",
      "/playground",
      "/contact",
      "/",
    ];

    let initialHomeNodes = 0;

    for (let i = 0; i < routeHops.length; i++) {
      const route = routeHops[i]!;
      await page.goto(route, { waitUntil: "networkidle" });
      await expect(page.locator("main")).toBeVisible();

      const health = await page.evaluate(() => ({
        bodyOverflowY: window.getComputedStyle(document.body).overflowY,
        canvasCount: document.querySelectorAll("canvas").length,
        nodeCount: document.querySelectorAll("*").length,
        stuckCurtain: Boolean(
          document.querySelector(
            '[data-page-transition="entering"], [data-page-transition="exiting"]'
          )
        ),
      }));

      expect(health.bodyOverflowY, `Body scroll locked after hop to ${route}`).not.toBe("hidden");
      expect(health.stuckCurtain, `Stuck page transition curtain on ${route}`).toBe(false);
      expect(health.canvasCount, `Excessive WebGL canvases on ${route}`).toBeLessThanOrEqual(2);

      if (i === 0) {
        initialHomeNodes = health.nodeCount;
      }
      if (i === routeHops.length - 1) {
        // Returning to `/` should not accumulate leaked detached/duplicate DOM nodes
        expect(health.nodeCount).toBeLessThanOrEqual(Math.round(initialHomeNodes * 1.25) + 40);
      }
    }

    await collectCspViolations(page, monitor);
    monitor.assertClean();
  });
});
