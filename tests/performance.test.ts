import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  FIELD_CORE_WEB_VITALS_TARGETS,
  getRoutePerformanceBudget,
  ROUTE_PERFORMANCE_BUDGETS,
  STATIC_ASSET_BUDGETS,
} from "@/config/performance";

const ROOT = process.cwd();

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), "utf8");
}

function collectFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFilesRecursive(fullPath));
    } else if (entry.isFile() && !entry.name.startsWith(".")) {
      results.push(fullPath);
    }
  }
  return results;
}

test("Phase 9.2 performance budgets cover every primary route with strict CWV and zero cold-load WebGL", () => {
  const requiredRoutes = [
    "/",
    "/work",
    "/work/[slug]",
    "/about",
    "/contact",
    "/resume",
    "/playground",
  ];

  for (const route of requiredRoutes) {
    const budget = getRoutePerformanceBudget(route);
    assert.ok(budget, `Missing performance budget for route ${route}`);
    assert.equal(budget.allowWebGLOnColdLoad, false, `${route} must forbid cold-load WebGL`);
    assert.ok(budget.maxCls <= FIELD_CORE_WEB_VITALS_TARGETS.clsGood);
    assert.ok(budget.maxLabMobileLcpMs <= FIELD_CORE_WEB_VITALS_TARGETS.lcpGoodMs);
    assert.ok(
      budget.maxInitialCssDecodedKb < 300,
      `${route} CSS budget should reflect route-split CSS`
    );
  }

  assert.equal(ROUTE_PERFORMANCE_BUDGETS.length, requiredRoutes.length);
});

test("Unused heavyweight animation and resolver packages remain uninstalled", () => {
  const pkg = JSON.parse(readProjectFile("package.json")) as {
    dependencies?: Record<string, string>;
    devDependencies?: Record<string, string>;
  };

  for (const dep of STATIC_ASSET_BUDGETS.removedUnusedDependencies) {
    assert.equal(
      pkg.dependencies?.[dep],
      undefined,
      `Unused dependency "${dep}" must not be re-added to dependencies`
    );
    assert.equal(
      pkg.devDependencies?.[dep],
      undefined,
      `Unused dependency "${dep}" must not be re-added to devDependencies`
    );
  }
});

test("next.config.ts preserves AVIF/WebP image optimization and optimizePackageImports for lucide-react", () => {
  const nextConfigSource = readProjectFile("next.config.ts");
  assert.match(nextConfigSource, /image\/avif/);
  assert.match(nextConfigSource, /image\/webp/);
  assert.match(nextConfigSource, /optimizePackageImports:\s*\[\s*"lucide-react"\s*\]/);
});

test("CommandPalette remains a lazy launcher without statically bundling PROJECT_REGISTRY or resumeConfig", () => {
  const launcherSource = readProjectFile("src/components/interactions/CommandPalette.tsx");
  assert.match(launcherSource, /dynamic\s*\(/);
  assert.match(launcherSource, /CommandPaletteDialog/);
  assert.doesNotMatch(launcherSource, /from\s+["']@\/content\/projects/);
  assert.doesNotMatch(launcherSource, /from\s+["']@\/lib\/projects/);
  assert.doesNotMatch(launcherSource, /from\s+["']@\/config\/resume/);
});

test("gsap/Flip is isolated from the shared global animations bundle", () => {
  const gsapSource = readProjectFile("src/lib/animations/gsap.ts");
  const barrelSource = readProjectFile("src/lib/animations/index.ts");
  const flipHelperSource = readProjectFile("src/lib/animations/flip.ts");

  assert.doesNotMatch(gsapSource, /gsap\/Flip/);
  assert.doesNotMatch(barrelSource, /projectFiltering|projectLayout|gsap\/Flip/);
  assert.match(flipHelperSource, /gsap\/Flip/);
  assert.match(flipHelperSource, /ensureFlipRegistered/);
});

test("LCP image components propagate explicit fetchPriority='high' and HeroPortrait avoids client DEMO_ASSETS", () => {
  const heroPortraitSource = readProjectFile("src/components/home/HeroPortrait.tsx");
  const projectMediaSource = readProjectFile("src/components/projects/media/ProjectMediaImage.tsx");
  const effectFallbackSource = readProjectFile("src/components/effects/EffectFallback.tsx");
  const parallaxMediaSource = readProjectFile("src/components/motion/ParallaxMedia.tsx");

  assert.doesNotMatch(heroPortraitSource, /@\/lib\/assets\/registry/);
  assert.match(heroPortraitSource, /fetchPriority="high"/);
  assert.match(projectMediaSource, /fetchPriority=\{priority \? "high" : undefined\}/);
  assert.doesNotMatch(projectMediaSource, /onLoad=\{\(\) => refreshScrollTrigger\(\)\}/);
  assert.match(effectFallbackSource, /fetchPriority=\{priority \? "high" : undefined\}/);
  assert.match(parallaxMediaSource, /fetchPriority=\{priority \? "high" : undefined\}/);
});

test("Route-specific stylesheets are split out of src/app/globals.css", () => {
  const globalsSource = readProjectFile("src/app/globals.css");

  for (const forbidden of STATIC_ASSET_BUDGETS.forbiddenGlobalCssImports) {
    assert.ok(
      !globalsSource.includes(forbidden),
      `Route-specific stylesheet "${forbidden}" must not be imported in src/app/globals.css`
    );
  }
});

test("ProjectPreviewProvider defers floating portal mounting until first desktop hover", () => {
  const previewProviderSource = readProjectFile(
    "src/components/projects/ProjectPreviewProvider.tsx"
  );
  assert.match(
    previewProviderSource,
    /const shouldMountPortal = canRenderPortal && hasRequestedShader/
  );
  assert.match(previewProviderSource, /\{shouldMountPortal\s*\?\s*createPortal\(/);
});

test("All static images under public/images/ are compressed modern formats within per-file size budget", () => {
  const imagesDir = path.join(ROOT, "public", "images");
  const files = collectFilesRecursive(imagesDir);
  assert.ok(files.length > 0, "Expected portfolio visual assets under public/images/");

  for (const file of files) {
    const ext = path.extname(file).toLowerCase();
    const stat = fs.statSync(file);
    const rel = path.relative(ROOT, file);

    assert.ok(
      STATIC_ASSET_BUDGETS.allowedPublicImageExtensions.includes(ext),
      `Image "${rel}" uses unoptimized extension "${ext}"`
    );
    assert.ok(
      stat.size <= STATIC_ASSET_BUDGETS.maxPublicImageBytes,
      `Image "${rel}" (${Math.round(stat.size / 1024)} KB) exceeds ${STATIC_ASSET_BUDGETS.maxPublicImageBytes / 1024} KB budget`
    );
  }
});
