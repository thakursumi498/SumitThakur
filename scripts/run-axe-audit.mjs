#!/usr/bin/env node
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import axeCore from "axe-core";
import { chromium } from "playwright-core";

const PORT = Number(process.env.A11Y_PORT ?? 3002);
const BASE_URL = process.env.A11Y_BASE_URL ?? `http://127.0.0.1:${PORT}`;
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const PRELOADER_STORAGE_KEY = "sumit-portfolio:preloader:v1";

const ROUTES = [
  { name: "Home", path: "/" },
  { name: "Work Archive", path: "/work" },
  { name: "Case Study (StaffSphere)", path: "/work/staffsphere" },
  { name: "About", path: "/about" },
  { name: "Experience", path: "/experience" },
  { name: "Skills", path: "/skills" },
  { name: "Services", path: "/services" },
  { name: "Contact", path: "/contact" },
  { name: "Resume", path: "/resume" },
  { name: "Playground", path: "/playground" },
  { name: "Privacy Policy", path: "/privacy" },
  { name: "Not Found (404)", path: "/does-not-exist-404" },
];

function findChromiumExecutable() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }

  const macChrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (fs.existsSync(macChrome)) return macChrome;

  const cacheDirs = [
    path.join(os.homedir(), "Library/Caches/ms-playwright"),
    path.join(os.homedir(), ".cache/ms-playwright"),
  ];

  for (const dir of cacheDirs) {
    if (!fs.existsSync(dir)) continue;
    const entries = fs
      .readdirSync(dir)
      .filter((name) => name.startsWith("chromium-"))
      .sort()
      .reverse();
    for (const entry of entries) {
      const candidates = [
        path.join(
          dir,
          entry,
          "chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing"
        ),
        path.join(dir, entry, "chrome-mac/Chromium.app/Contents/MacOS/Chromium"),
        path.join(dir, entry, "chrome-linux/chrome"),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }

  return undefined;
}

async function isServerHealthy(baseUrl) {
  try {
    const res = await fetch(`${baseUrl}/api/health`, { signal: AbortSignal.timeout(1500) });
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureServerRunning() {
  if (await isServerHealthy(BASE_URL)) {
    return null;
  }

  if (process.env.A11Y_BASE_URL) {
    throw new Error(`Configured A11Y_BASE_URL (${BASE_URL}) is not reachable.`);
  }

  const nextBin = path.join(process.cwd(), "node_modules", ".bin", "next");
  const child = spawn(nextBin, ["start", "-H", "127.0.0.1", "-p", String(PORT)], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: "production",
      NEXT_PUBLIC_ENABLE_ANALYTICS: "false",
      CONTACT_ALLOW_LOCAL_DELIVERY: "false",
    },
    stdio: "ignore",
  });

  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(
        `Failed to start local Next.js server for a11y audit (exit ${child.exitCode}). Run \`npm run build\` first.`
      );
    }
    if (await isServerHealthy(BASE_URL)) {
      return child;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  child.kill("SIGTERM");
  throw new Error(`Timed out waiting for ${BASE_URL}/api/health to respond.`);
}

async function runAxe(page, label) {
  await page.addScriptTag({ content: axeCore.source });
  const results = await page.evaluate(async (tags) => {
    return await window.axe.run(document, {
      runOnly: { type: "tag", values: tags },
    });
  }, AXE_TAGS);

  const violations = results.violations ?? [];
  const passes = results.passes?.length ?? 0;
  const incomplete = results.incomplete?.length ?? 0;

  if (violations.length === 0) {
    console.log(`  PASS  ${label} (${passes} rules passed, ${incomplete} manual-review items)`);
  } else {
    console.error(`  FAIL  ${label} (${violations.length} violation rule(s)):`);
    for (const v of violations) {
      console.error(`        - [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} node(s))`);
      for (const node of v.nodes.slice(0, 3)) {
        console.error(`          target: ${node.target.join(" > ")}`);
        console.error(`          reason: ${node.failureSummary?.replace(/\s+/g, " ").trim()}`);
      }
    }
  }

  return { label, violations, passes, incomplete };
}

async function waitForPageReady(page) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(450);
}

async function addPreloaderBypass(context) {
  await context.addInitScript((storageKey) => {
    try {
      window.sessionStorage.setItem(storageKey, "seen");
    } catch {
      // ignore storage errors
    }
  }, PRELOADER_STORAGE_KEY);
}

async function main() {
  const executablePath = findChromiumExecutable();
  const managedServer = await ensureServerRunning();

  console.log(`\nRunning Deque axe-core ${axeCore.version} WCAG 2.0/2.1/2.2 A+AA audit`);
  console.log(`Base URL: ${BASE_URL}`);
  console.log(`Browser:  ${executablePath ?? "Playwright bundled Chromium"}\n`);

  const browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
  });
  const allResults = [];
  let customFailures = 0;

  try {
    // 1. All 12 routes in standard desktop mode (skip preloader cleanly)
    console.log("1. Full-Route WCAG 2.2 AA Scans (1440x900)");
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    await addPreloaderBypass(context);
    const page = await context.newPage();

    for (const route of ROUTES) {
      await page.goto(`${BASE_URL}${route.path}`, { waitUntil: "domcontentloaded" });
      await waitForPageReady(page);
      allResults.push(await runAxe(page, `${route.name} (${route.path})`));
    }

    // 2. Interactive Component State Scans
    console.log("\n2. Interactive Component State Scans");

    // 2a. Navigation Menu Open
    await page.goto(`${BASE_URL}/work`, { waitUntil: "domcontentloaded" });
    await waitForPageReady(page);
    await page.evaluate(() => window.scrollTo(0, 420));
    await page.waitForTimeout(450);
    await page.locator('[data-floating-menu-button=""]').click();
    await page.waitForSelector('[role="dialog"][aria-label="Site navigation"]', {
      state: "visible",
    });
    // Wait for the 780ms GSAP drawer curve + 7-link stagger entrance to settle at opacity: 1
    await page.waitForTimeout(950);
    allResults.push(await runAxe(page, "State: Navigation Drawer Open (/work)"));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(350);

    // 2b. Command Palette Open (normal + empty state)
    await page.keyboard.press("Control+k");
    await page.waitForSelector('[data-command-palette-dialog=""]', { state: "visible" });
    await page.waitForTimeout(200);
    allResults.push(await runAxe(page, "State: Command Palette Open (Results)"));
    await page
      .locator('[data-command-palette-dialog=""] input[role="combobox"]')
      .fill("zzzzzz-no-match");
    await page.waitForTimeout(150);
    allResults.push(await runAxe(page, "State: Command Palette Open (Empty State)"));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);

    // 2c. Contact Form Validation Errors + DOM-ordered invalid focus (Job Opportunity)
    await page.goto(`${BASE_URL}/contact`, { waitUntil: "domcontentloaded" });
    await waitForPageReady(page);
    await page.getByRole("radio", { name: /Job Opportunity/i }).click();
    await page.waitForTimeout(200);
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(250);
    const firstEmptyFocus = await page.evaluate(() => document.activeElement?.id ?? "");
    if (firstEmptyFocus.includes("name")) {
      console.log(
        `  PASS  Contact Job Opportunity empty submit focused "${firstEmptyFocus}" (field 01 DOM order)`
      );
    } else {
      customFailures += 1;
      console.error(
        `  FAIL  Contact Job Opportunity empty submit focused "${firstEmptyFocus}" (expected name)`
      );
    }
    await page.locator("#contact-name").fill("Hiring Manager");
    await page.locator("#contact-email").fill("hiring@example.com");
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(250);
    const nextInvalidFocus = await page.evaluate(() => document.activeElement?.id ?? "");
    if (nextInvalidFocus.includes("company")) {
      console.log(
        `  PASS  Contact Job Opportunity partial submit focused "${nextInvalidFocus}" (field 03 DOM order)`
      );
    } else {
      customFailures += 1;
      console.error(
        `  FAIL  Contact Job Opportunity partial submit focused "${nextInvalidFocus}" (expected company)`
      );
    }
    allResults.push(await runAxe(page, "State: Contact Validation Errors (Job Opportunity)"));

    // 2d. Services & FAQ Expanded Accordions
    await page.goto(`${BASE_URL}/services`, { waitUntil: "domcontentloaded" });
    await waitForPageReady(page);
    const firstFaqBtn = page.locator("[data-faq-trigger]").first();
    if ((await firstFaqBtn.count()) > 0) {
      await firstFaqBtn.click();
      await page.waitForTimeout(350);
    }
    allResults.push(await runAxe(page, "State: Services & FAQ Accordions Expanded"));

    // 2e. Work Selected Filters & Grid View
    await page.goto(`${BASE_URL}/work`, { waitUntil: "domcontentloaded" });
    await waitForPageReady(page);
    await page.locator('[data-work-filter="full-stack"]').click();
    await page.locator('[data-work-view-toggle="grid"]').click();
    await page.waitForTimeout(300);
    allResults.push(await runAxe(page, "State: Work Filter Selected + Grid View"));

    // 2f. Resume Mode Switching (Recruiter Mode)
    await page.goto(`${BASE_URL}/resume`, { waitUntil: "domcontentloaded" });
    await waitForPageReady(page);
    await page.getByRole("radio", { name: /Recruiter Mode/i }).click();
    await page.waitForTimeout(250);
    allResults.push(await runAxe(page, "State: Resume Recruiter Mode"));

    await context.close();

    // 3. WCAG 2.2 SC 1.4.12 Text Spacing Stress Check
    console.log("\n3. WCAG 2.2 SC 1.4.12 Text Spacing Check (1280x800)");
    const spacingCtx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    await addPreloaderBypass(spacingCtx);
    const spacingPage = await spacingCtx.newPage();
    const spacingCss = `
      * {
        line-height: 1.5 !important;
        letter-spacing: 0.12em !important;
        word-spacing: 0.16em !important;
      }
      p { margin-bottom: 2em !important; }
    `;

    for (const p of ["/", "/work", "/services", "/contact", "/resume"]) {
      await spacingPage.goto(`${BASE_URL}${p}`, { waitUntil: "domcontentloaded" });
      await waitForPageReady(spacingPage);
      await spacingPage.addStyleTag({ content: spacingCss });
      await spacingPage.waitForTimeout(200);
      const overflow = await spacingPage.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      if (overflow <= 1) {
        console.log(`  PASS  SC 1.4.12 Text Spacing on ${p} (overflow: ${overflow}px)`);
      } else {
        customFailures += 1;
        console.error(
          `  FAIL  SC 1.4.12 Text Spacing on ${p} (horizontal overflow: ${overflow}px)`
        );
      }
      allResults.push(await runAxe(spacingPage, `SC 1.4.12 Text Spacing (${p})`));
    }
    await spacingCtx.close();

    // 4. Reduced Motion + Forced Colors Verification
    console.log("\n4. Reduced Motion & Forced Colors Scans");
    const rmCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    await addPreloaderBypass(rmCtx);
    const rmPage = await rmCtx.newPage();
    for (const p of ["/", "/playground"]) {
      await rmPage.goto(`${BASE_URL}${p}`, { waitUntil: "domcontentloaded" });
      await waitForPageReady(rmPage);
      allResults.push(await runAxe(rmPage, `Reduced Motion (${p})`));
    }
    await rmCtx.close();

    const fcCtx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      forcedColors: "active",
      colorScheme: "dark",
    });
    await addPreloaderBypass(fcCtx);
    const fcPage = await fcCtx.newPage();
    for (const p of ["/work", "/contact", "/resume"]) {
      await fcPage.goto(`${BASE_URL}${p}`, { waitUntil: "domcontentloaded" });
      await waitForPageReady(fcPage);
      allResults.push(await runAxe(fcPage, `Forced Colors Dark (${p})`));
    }
    await fcCtx.close();
  } finally {
    await browser.close();
    if (managedServer) {
      managedServer.kill("SIGTERM");
    }
  }

  const totalScans = allResults.length;
  const totalViolations = allResults.reduce((sum, r) => sum + r.violations.length, 0);
  console.log(
    `\nSummary: ${totalScans} axe-core scans completed, ${totalViolations} rule violations, ${customFailures} custom assertion failures.`
  );

  if (totalViolations > 0 || customFailures > 0) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
