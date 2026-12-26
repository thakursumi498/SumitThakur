import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { navigationItems } from "@/config/navigation";
import { personalProfile } from "@/config/profile";
import { resumeConfig } from "@/config/resume";
import { isProductionOriginConfigured, resolveIndexingEnabled, seoConfig } from "@/config/seo";
import { getPublishedProjects } from "@/lib/projects";
import { buildProjectMetadata } from "@/lib/projects/seo";
import { buildResumeMetadata } from "@/lib/resume/selectors";
import {
  buildAboutMetadata,
  buildAboutProfilePageJsonLd,
  buildCanonicalUrl,
  buildHomePageJsonLd,
  buildPageBreadcrumbJsonLd,
  buildPersonJsonLd,
  buildProjectPageJsonLd,
  buildRouteMetadata,
  buildWorkCollectionJsonLd,
  normalizeCanonicalPath,
  resolveRobotsDirectives,
  serializeJsonLd,
} from "@/lib/seo";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("Phase 9.1 — Centralized SEO Configuration, Canonicals & Indexing Controls", () => {
  it("normalizes canonical paths cleanly without query duplicates or stray trailing slashes", () => {
    assert.equal(normalizeCanonicalPath("/"), "/");
    assert.equal(normalizeCanonicalPath(""), "/");
    assert.equal(normalizeCanonicalPath("/work/"), "/work");
    assert.equal(normalizeCanonicalPath("/work?category=ai-automation&view=grid"), "/work");
    assert.equal(normalizeCanonicalPath("/contact?type=project&service=saas#form"), "/contact");
    assert.equal(normalizeCanonicalPath("///work//staffsphere///"), "/work/staffsphere");

    assert.equal(
      buildCanonicalUrl("/work/staffsphere/?ref=home", "https://example.com/"),
      "https://example.com/work/staffsphere"
    );
    assert.equal(buildCanonicalUrl("/", "https://example.com"), "https://example.com/");
  });

  it("enforces preview deployment noindex and production HTTPS origin validation", () => {
    const production = {
      vercelEnv: "production",
      vercelTargetEnv: "production",
      nodeEnv: "production",
      nextPublicEnableIndexing: "true",
      siteUrl: "https://example.com",
    };
    assert.equal(resolveIndexingEnabled({ ...production, vercelEnv: "preview" }), false);
    assert.equal(resolveIndexingEnabled({ ...production, vercelEnv: "development" }), false);
    assert.equal(resolveIndexingEnabled({ ...production, vercelTargetEnv: "staging" }), false);
    assert.equal(
      resolveIndexingEnabled({ ...production, nextPublicEnableIndexing: "false" }),
      false
    );
    assert.equal(resolveIndexingEnabled({ ...production, nodeEnv: "development" }), false);
    assert.equal(resolveIndexingEnabled({ ...production, siteUrl: "" }), false);
    assert.equal(resolveIndexingEnabled(production), true);

    assert.equal(isProductionOriginConfigured("http://localhost:3000"), false);
    assert.equal(isProductionOriginConfigured("http://127.0.0.1:3002"), false);
    assert.equal(isProductionOriginConfigured("http://example.com"), false);
    assert.equal(isProductionOriginConfigured("https://preview.vercel.app"), false);
    assert.equal(isProductionOriginConfigured("https://example.com/path"), false);
    assert.equal(isProductionOriginConfigured("https://example.com?extra=yes"), false);
    assert.equal(isProductionOriginConfigured("https://sumitthakur.dev"), true);

    assert.deepEqual(resolveRobotsDirectives({ envIndexingEnabled: false, routeIndexable: true }), {
      index: false,
      follow: false,
      googleBot: { index: false, follow: false },
    });
    assert.deepEqual(resolveRobotsDirectives({ envIndexingEnabled: true, routeIndexable: true }), {
      index: true,
      follow: true,
    });
    assert.deepEqual(resolveRobotsDirectives({ envIndexingEnabled: true, routeIndexable: false }), {
      index: false,
      follow: true,
    });
  });

  it("serves a canonical sitemap only on opted-in production and leaves preview pages crawlable for noindex", (t) => {
    const originalEnv = process.env;
    t.after(() => {
      process.env = originalEnv;
    });
    process.env = {
      ...originalEnv,
      NODE_ENV: "production",
      VERCEL_ENV: "production",
      VERCEL_TARGET_ENV: "production",
      NEXT_PUBLIC_SITE_URL: "https://example.com",
      NEXT_PUBLIC_ENABLE_INDEXING: "true",
    };
    assert.equal(robots().sitemap, "https://example.com/sitemap.xml");
    const urls = sitemap().map(({ url }) => url);
    assert.ok(urls.includes("https://example.com/work/staffsphere"));
    assert.ok(urls.every((url) => url.startsWith("https://example.com/")));

    process.env.VERCEL_ENV = "preview";
    const previewRobots = robots();
    assert.equal(previewRobots.sitemap, undefined);
    assert.deepEqual(sitemap(), []);
    const firstRule = Array.isArray(previewRobots.rules)
      ? previewRobots.rules[0]
      : previewRobots.rules;
    assert.equal(firstRule?.allow, "/");
  });
});

describe("Phase 9.1 — Unique Route Metadata & Structured Data Validity", () => {
  it("generates unique titles, descriptions, and canonicals across core & dynamic project routes", () => {
    const publishedProjects = getPublishedProjects();
    assert.ok(publishedProjects.length >= 6);

    const routeTitles = new Set<string>();
    const coreMetas = [
      buildRouteMetadata({
        title: seoConfig.defaultTitle,
        absoluteTitle: seoConfig.defaultTitle,
        description: seoConfig.defaultDescription,
        canonicalPath: "/",
      }),
      buildRouteMetadata({
        title: "Selected Work",
        description: "Work archive description",
        canonicalPath: "/work",
      }),
      buildAboutMetadata(personalProfile),
      buildRouteMetadata({
        title: "Contact",
        description: "Contact description",
        canonicalPath: "/contact",
      }),
      buildResumeMetadata(resumeConfig),
      buildRouteMetadata({
        title: "Creative Playground",
        description: "Playground description",
        canonicalPath: "/playground",
      }),
    ];

    for (const meta of coreMetas) {
      const titleStr =
        typeof meta.title === "string"
          ? meta.title
          : meta.title && "absolute" in meta.title
            ? meta.title.absolute
            : "";
      assert.ok(titleStr.length > 0);
      assert.equal(routeTitles.has(titleStr), false, `Duplicate route title: ${titleStr}`);
      routeTitles.add(titleStr);
      assert.ok(typeof meta.description === "string" && meta.description.length > 0);
      assert.ok(meta.alternates?.canonical);
    }

    for (const project of publishedProjects) {
      const meta = buildProjectMetadata(project);
      assert.ok(typeof meta.title === "string" && meta.title.length > 0);
      assert.equal(meta.alternates?.canonical, `/work/${project.slug}`);
      assert.equal(routeTitles.has(meta.title), false, `Duplicate project title: ${meta.title}`);
      routeTitles.add(meta.title);
    }
  });

  it("emits valid, truthful Schema.org @graph JSON-LD with stable IDs and zero fabricated fields", () => {
    const origin = "https://example.com";

    const homeGraph = buildHomePageJsonLd(origin);
    assert.equal(homeGraph["@context"], "https://schema.org");
    assert.equal(homeGraph["@graph"].length, 2);
    const websiteNode = homeGraph["@graph"][0];
    assert.equal(websiteNode?.["@type"], "WebSite");
    assert.equal("potentialAction" in (websiteNode ?? {}), false);
    assert.equal(homeGraph["@graph"][1]?.["@id"], `${origin}/#person`);

    const person = buildPersonJsonLd(personalProfile);
    const aboutGraph = buildAboutProfilePageJsonLd(person, origin);
    assert.equal(aboutGraph["@graph"][0]?.["@type"], "ProfilePage");
    assert.equal(aboutGraph["@graph"][2]?.["@type"], "BreadcrumbList");

    const projects = getPublishedProjects();
    const workGraph = buildWorkCollectionJsonLd(projects, origin);
    assert.equal(workGraph["@graph"][0]?.["@type"], "CollectionPage");
    assert.equal(workGraph["@graph"][0]?.mainEntity.numberOfItems, projects.length);

    const firstProject = projects[0]!;
    const projectGraph = buildProjectPageJsonLd(firstProject, origin);
    assert.equal(projectGraph["@graph"][0]?.creator["@id"], `${origin}/#person`);
    assert.equal(projectGraph["@graph"][1]?.itemListElement.length, 3);

    const contactBreadcrumbs = buildPageBreadcrumbJsonLd("Contact", "/contact", origin);
    assert.equal(contactBreadcrumbs["@graph"][0]?.itemListElement[1]?.item, `${origin}/contact`);

    // XSS safety check
    const serialized = serializeJsonLd(projectGraph);
    assert.equal(serialized.includes("</script>"), false);
  });

  it("verifies OG images, icons, internal nav routes, and 404 canonical safety on disk", () => {
    const root = process.cwd();
    const requiredAssets = [
      "src/app/icon.svg",
      "src/app/apple-icon.tsx",
      "src/app/opengraph-image.tsx",
      "src/app/work/opengraph-image.tsx",
      "src/app/work/[slug]/opengraph-image.tsx",
      "src/app/about/opengraph-image.tsx",
      "src/app/contact/opengraph-image.tsx",
      "src/app/resume/opengraph-image.tsx",
      "src/app/playground/opengraph-image.tsx",
      "src/app/sitemap.ts",
      "src/app/robots.ts",
      "src/app/not-found.tsx",
      "src/app/work/[slug]/not-found.tsx",
      "SEO-SETUP.md",
    ];
    for (const rel of requiredAssets) {
      assert.ok(fs.existsSync(path.join(root, rel)), `Missing required SEO artifact: ${rel}`);
    }

    // Root layout must NOT declare a global canonical: "/" that would leak onto 404 pages
    const rootLayout = fs.readFileSync(path.join(root, "src/app/layout.tsx"), "utf8");
    assert.equal(
      /canonical:\s*"\/"/.test(rootLayout),
      false,
      "Root layout must not define alternates.canonical='/' (leaks onto 404 routes)"
    );

    // Every internal navigation item must resolve to an existing page.tsx route
    for (const item of navigationItems) {
      const routeRel = item.href === "/" ? "src/app/page.tsx" : `src/app${item.href}/page.tsx`;
      assert.ok(
        fs.existsSync(path.join(root, routeRel)),
        `Broken internal nav route ${item.href} -> missing ${routeRel}`
      );
    }
  });
});
