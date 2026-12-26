#!/usr/bin/env node
/**
 * Deterministic Portfolio Content & Asset Validation CLI (`npm run content:check`, Phase 9.5 Section 36).
 *
 * - Compiles canonical TypeScript registries + Zod schemas via `tsconfig.test.json` into `.content-check-dist/`.
 * - Validates schemas, duplicate IDs/slugs, cross-registry references, disk asset existence,
 *   resume PDF presence, safe URL schemes, and accidental secret/internal-URL exposure.
 * - Zero network calls: completely deterministic in local dev and CI.
 * - Default mode exits non-zero ONLY on critical content errors; pass `--strict` or `--launch`
 *   to also fail if public production launch blockers (demo assets, draft resume, unconfigured domain/socials) remain.
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, "..");
const outDir = path.join(rootDir, ".content-check-dist");
const tscBin = path.join(rootDir, "node_modules", ".bin", "tsc");
const vercelProduction = process.argv.includes("--vercel-production");
if (vercelProduction && process.env.VERCEL_ENV !== "production") process.exit(0);

const strictLaunch =
  vercelProduction || process.argv.includes("--strict") || process.argv.includes("--launch");

function cleanup() {
  fs.rmSync(outDir, { recursive: true, force: true });
}

try {
  cleanup();
  execFileSync(tscBin, ["-p", path.join(rootDir, "tsconfig.test.json"), "--outDir", outDir], {
    cwd: rootDir,
    stdio: "inherit",
  });

  const serverOnlyStubPath = path.join(outDir, "server-only-stub.cjs");
  fs.writeFileSync(serverOnlyStubPath, "module.exports = {};\n", "utf8");

  const runnerPath = path.join(outDir, "run-content-check.cjs");
  const runnerSource = `
const Module = require("node:module");
const path = require("node:path");
const srcRoot = ${JSON.stringify(path.join(outDir, "src"))};
const serverOnlyStub = ${JSON.stringify(serverOnlyStubPath)};
const strictLaunch = ${JSON.stringify(strictLaunch)};
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request === "server-only") return serverOnlyStub;
  if (typeof request === "string" && request.startsWith("@/")) {
    return originalResolve.call(this, path.join(srcRoot, request.slice(2)), parent, isMain, options);
  }
  return originalResolve.call(this, request, parent, isMain, options);
};

const { validateLivePortfolioContent, getLivePortfolioCompletenessReport } = require("@/lib/content/server");
const { evaluateDeliveryConfig, loadContactBackendEnv } = require("@/lib/contact/backend/config");

const report = validateLivePortfolioContent({ checkDiskFiles: true });
const completeness = getLivePortfolioCompletenessReport({ checkDiskFiles: true });

console.log("\\nPortfolio Content & Asset Check (Phase 9.5)");
console.log("===========================================");
console.log(
  \`Projects: \${report.stats.publishedProjects} published (\${report.stats.featuredProjects} featured, \${report.stats.draftProjects} draft)\`
);
console.log(
  \`Assets:   \${report.stats.totalAssets} registered (\${report.stats.realAssetsDetected} real, \${report.stats.demoAssetsRemaining} demo remaining)\`
);
console.log(
  \`Career:   \${report.stats.publishedExperience} experience, \${report.stats.publishedEducation} education, \${report.stats.publishedCertifications} certifications\`
);
console.log(
  \`Offerings:\${report.stats.publishedSkills} skills, \${report.stats.publishedServices} services, \${report.stats.publishedTestimonials} testimonials\`
);
console.log(
  \`Public:   \${report.stats.verifiedSocials} verified socials, \${report.stats.enabledExperiments} enabled experiments\`
);

if (report.errors.length > 0) {
  console.error(\`\\nCRITICAL ERRORS (\${report.errors.length}):\`);
  for (const err of report.errors) {
    const loc = [err.domain, err.id, err.field].filter(Boolean).join(" › ");
    console.error(\`  [ERROR] \${err.code} (\${loc}): \${err.message}\`);
  }
} else {
  console.log("\\nCRITICAL ERRORS: 0");
}

if (report.warnings.length > 0) {
  console.log(\`\\nPUBLICATION WARNINGS (\${report.warnings.length}):\`);
  for (const warn of report.warnings) {
    const tag = warn.isLaunchBlocker ? "LAUNCH BLOCKER" : "OPTIONAL";
    console.log(\`  [\${tag}] \${warn.code}: \${warn.message}\`);
  }
}

console.log(
  \`\\nCompleteness: \${completeness.counts.approved} approved | \${completeness.counts["available-unverified"]} unverified | \${completeness.counts.demo} demo | \${completeness.counts.missing} missing | \${completeness.counts["not-applicable"]} n/a\`
);
console.log(
  \`Status: \${report.valid ? "VALID (0 critical errors)" : "INVALID"} | Launch Ready: \${report.launchReady ? "YES" : "NO (" + completeness.launchBlockerCount + " launch blockers)"}\\n\`
);

if (${vercelProduction}) {
  const delivery = evaluateDeliveryConfig(loadContactBackendEnv());
  if (!delivery.ready) {
    console.error("Production contact configuration failed (" + delivery.reason + ").");
    if (delivery.missing.length) console.error("Check: " + delivery.missing.join(", "));
    process.exitCode = 1;
  }
  if (process.env.TURNSTILE_SECRET_KEY?.trim() || process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim()) {
    console.error("Leave Turnstile variables unset until the contact form can supply a challenge token.");
    process.exitCode = 1;
  }
  if (/^(true|1|yes)$/i.test(process.env.CSP_REPORT_ONLY?.trim() ?? "")) {
    console.error("Use an enforced Content Security Policy for production. Check CSP_REPORT_ONLY.");
    process.exitCode = 1;
  }
}

if (!report.valid) process.exitCode = 1;
if (strictLaunch && !report.launchReady) {
  console.error("Strict launch check failed: resolve all launch blockers before production launch.");
  process.exitCode = 1;
}
`;
  fs.writeFileSync(runnerPath, runnerSource, "utf8");

  const result = spawnSync(process.execPath, [runnerPath], {
    cwd: rootDir,
    stdio: "inherit",
  });

  process.exitCode = result.status ?? 1;
} finally {
  cleanup();
}
