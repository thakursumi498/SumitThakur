import { expect, type BrowserContext, type Page } from "@playwright/test";

export const PRELOADER_STORAGE_KEY = "sumit-portfolio:preloader:v1";

/**
 * Skips the first-visit cinematic preloader in test contexts where the preloader itself
 * is not under test, matching the exact session key in `src/config/preloader.ts`.
 */
export async function skipPreloader(target: BrowserContext | Page): Promise<void> {
  await target.addInitScript((storageKey: string) => {
    try {
      window.sessionStorage.setItem(storageKey, "seen");
    } catch {
      // ignore storage restrictions
    }
  }, PRELOADER_STORAGE_KEY);
}

export interface PageErrorCollector {
  consoleErrors: string[];
  pageErrors: string[];
  cspViolations: string[];
  failedResponses: Array<{ url: string; status: number }>;
  assertClean: (options?: {
    allowStatusCodes?: number[];
    allowFailedUrlSubstrings?: string[];
  }) => void;
}

/**
 * Attaches strict console, pageerror, CSP violation, and HTTP >= 400 response listeners.
 * Never suppresses real application defects.
 */
export function attachErrorMonitor(page: Page): PageErrorCollector {
  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const cspViolations: string[] = [];
  const failedResponses: Array<{ url: string; status: number }> = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });

  page.on("pageerror", (error) => {
    pageErrors.push(`${error.name}: ${error.message}`);
  });

  page.on("response", (response) => {
    const status = response.status();
    if (status >= 400) {
      failedResponses.push({ url: response.url(), status });
    }
  });

  void page.addInitScript(() => {
    window.addEventListener("securitypolicyviolation", (event) => {
      const list = (window as unknown as { __qaCspViolations?: string[] }).__qaCspViolations ?? [];
      list.push(`${event.violatedDirective}: ${event.blockedURI}`);
      (window as unknown as { __qaCspViolations?: string[] }).__qaCspViolations = list;
    });
  });

  return {
    consoleErrors,
    pageErrors,
    cspViolations,
    failedResponses,
    assertClean(options = {}) {
      const allowedStatuses = new Set(options.allowStatusCodes ?? []);
      const allowedSubstrings = options.allowFailedUrlSubstrings ?? [];

      const unexpectedResponses = failedResponses.filter((item) => {
        if (allowedStatuses.has(item.status)) return false;
        if (allowedSubstrings.some((sub) => item.url.includes(sub))) return false;
        return true;
      });

      const unexpectedConsole = consoleErrors.filter((text) => {
        if (
          allowedStatuses.size > 0 &&
          text.includes("Failed to load resource: the server responded with a status of")
        ) {
          return ![...allowedStatuses].some((code) => text.includes(String(code)));
        }
        return true;
      });

      expect(pageErrors, `Unexpected uncaught page errors: ${pageErrors.join(" | ")}`).toEqual([]);
      expect(
        unexpectedConsole,
        `Unexpected console.error messages: ${unexpectedConsole.join(" | ")}`
      ).toEqual([]);
      expect(cspViolations, `Unexpected CSP violations: ${cspViolations.join(" | ")}`).toEqual([]);
      expect(
        unexpectedResponses,
        `Unexpected HTTP >= 400 responses: ${JSON.stringify(unexpectedResponses)}`
      ).toEqual([]);
    },
  };
}

export async function collectCspViolations(page: Page, monitor: PageErrorCollector): Promise<void> {
  const list = await page
    .evaluate(() => (window as unknown as { __qaCspViolations?: string[] }).__qaCspViolations ?? [])
    .catch(() => [] as string[]);
  for (const item of list) {
    if (!monitor.cspViolations.includes(item)) {
      monitor.cspViolations.push(item);
    }
  }
}

export async function assertNoHorizontalOverflow(page: Page, label: string): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth
  );
  expect(
    overflow,
    `Horizontal overflow detected on ${label}: scrollWidth exceeded innerWidth by ${overflow}px`
  ).toBeLessThanOrEqual(1);
}

export async function assertVisibleImagesLoaded(page: Page, label: string): Promise<number> {
  // Scroll visible lazy-loaded images into view so Next.js `<Image loading="lazy">` fetches them
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    for (const img of imgs) {
      const style = window.getComputedStyle(img);
      const rect = img.getBoundingClientRect();
      const isDisplayed =
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity) > 0 &&
        rect.width > 0 &&
        rect.height > 0;
      if (!isDisplayed) continue;
      if (!img.complete || img.naturalWidth === 0) {
        img.scrollIntoView({ behavior: "instant", block: "center" });
        await new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
          window.setTimeout(done, 2500);
        });
      }
    }
    window.scrollTo(0, 0);
  });

  const result = await page.evaluate(() => {
    const imgs = Array.from(document.querySelectorAll("img"));
    const broken: string[] = [];
    let visibleCount = 0;

    for (const img of imgs) {
      const style = window.getComputedStyle(img);
      const rect = img.getBoundingClientRect();
      const isVisible =
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        Number(style.opacity) > 0 &&
        rect.width > 0 &&
        rect.height > 0;
      if (!isVisible) continue;
      visibleCount += 1;
      if (!img.complete || img.naturalWidth === 0) {
        broken.push(img.getAttribute("src") ?? img.alt ?? "unknown-img");
      }
    }

    return { visibleCount, broken };
  });

  expect(result.broken, `Broken visible images on ${label}: ${result.broken.join(", ")}`).toEqual(
    []
  );
  return result.visibleCount;
}

/**
 * Stabilizes dynamic live local-time elements for deterministic visual regression snapshots.
 */
export async function freezeDynamicClock(page: Page): Promise<void> {
  await page.evaluate(() => {
    const nodes = document.querySelectorAll<HTMLElement>(
      "[data-local-time], time[data-live-clock]"
    );
    nodes.forEach((el) => {
      el.textContent = "10:30 AM IST";
    });
  });
}
