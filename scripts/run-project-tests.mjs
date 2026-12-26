#!/usr/bin/env node
/**
 * Unified Node.js built-in test runner (`node:test`) for unit and integration suites.
 *
 * Compiles TypeScript sources with `tsconfig.test.json` into `.test-dist/`,
 * maps `@/*` imports to `.test-dist/src/*`, runs selected suites with `node --test`,
 * and cleans up `.test-dist/` on exit.
 *
 * Modes:
 *   - default (no flag): runs all unit + integration suites
 *   - `--unit`: runs pure domain, selector, validation, motion, and UI utility suites
 *   - `--integration`: runs API backend, content cross-registry, SEO, security,
 *                      accessibility contract, and performance budget suites
 */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, "..");
const outDir = path.join(rootDir, ".test-dist");
const tscBin = path.join(rootDir, "node_modules", ".bin", "tsc");
const loaderPath = path.join(outDir, "alias-loader.cjs");

const UNIT_TEST_FILES = [
  "projects.test.js",
  "about.test.js",
  "biography.test.js",
  "experience.test.js",
  "credentials.test.js",
  "personal.test.js",
  "technologies.test.js",
  "ecosystem.test.js",
  "services.test.js",
  "process.test.js",
  "faq-collaboration.test.js",
  "contact.test.js",
  "resume.test.js",
  "footer.test.js",
  "three.test.js",
  "effects.test.js",
  "motion.test.js",
  "interactions.test.js",
  "responsive.test.js",
];

const INTEGRATION_TEST_FILES = [
  "contact-backend.test.js",
  "seo.test.js",
  "performance.test.js",
  "accessibility.test.js",
  "content.test.js",
  "security.test.js",
];

const cliArgs = new Set(process.argv.slice(2));
const selectedFiles = cliArgs.has("--unit")
  ? UNIT_TEST_FILES
  : cliArgs.has("--integration")
    ? INTEGRATION_TEST_FILES
    : [...UNIT_TEST_FILES, ...INTEGRATION_TEST_FILES];

const testEntries = selectedFiles.map((file) => path.join(outDir, "tests", file));

function cleanup() {
  fs.rmSync(outDir, { recursive: true, force: true });
}

try {
  cleanup();
  execFileSync(tscBin, ["-p", path.join(rootDir, "tsconfig.test.json")], {
    cwd: rootDir,
    stdio: "inherit",
  });

  const serverOnlyStubPath = path.join(outDir, "server-only-stub.cjs");
  fs.writeFileSync(serverOnlyStubPath, "module.exports = {};\n", "utf8");

  // Minimal CJS alias resolver for compiled `@/*` -> `.test-dist/src/*` and Node-safe `server-only` stub
  const loaderSource = `
const Module = require("node:module");
const path = require("node:path");
const srcRoot = ${JSON.stringify(path.join(outDir, "src"))};
const serverOnlyStub = ${JSON.stringify(serverOnlyStubPath)};
const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request === "server-only") {
    return serverOnlyStub;
  }
  if (typeof request === "string" && request.startsWith("@/")) {
    const mapped = path.join(srcRoot, request.slice(2));
    return originalResolve.call(this, mapped, parent, isMain, options);
  }
  return originalResolve.call(this, request, parent, isMain, options);
};
`;
  fs.writeFileSync(loaderPath, loaderSource, "utf8");

  const result = spawnSync(process.execPath, ["--require", loaderPath, "--test", ...testEntries], {
    cwd: rootDir,
    stdio: "inherit",
  });

  process.exitCode = result.status ?? 1;
} finally {
  cleanup();
}
