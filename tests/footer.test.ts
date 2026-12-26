import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { PORTFOLIO_ASSETS } from "@/config/assets";
import { contactConfig } from "@/config/contact";
import { FOOTER_VARIANTS, footerConfig } from "@/config/footer";
import { navigationItems } from "@/config/navigation";
import { personalProfile } from "@/config/profile";
import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import {
  resolveContactServiceOptions,
  resolveInitialContactSelection,
} from "@/lib/contact/contactConfig";
import {
  buildFooterNavigationLinks,
  buildSafeTelHref,
  formatFooterCopyright,
  resolveFooterVariant,
  resolveFooterVariantId,
} from "@/lib/footer/selectors";
import { VALID_PORTFOLIO_INTERNAL_ROUTES } from "@/config/personal";

describe("Global Footer Route-Aware Variants (Phase 7.5 Section 17)", () => {
  it("resolves distinct appropriate footer variants across all portfolio routes", () => {
    assert.equal(resolveFooterVariantId("/"), "home-full");
    assert.equal(resolveFooterVariantId("/work"), "work-cta");
    assert.equal(resolveFooterVariantId("/work/"), "work-cta");
    assert.equal(resolveFooterVariantId("/work/staffsphere"), "case-study-compact");
    assert.equal(resolveFooterVariantId("/work/relay?from=work"), "case-study-compact");
    assert.equal(resolveFooterVariantId("/about"), "about-compact");
    assert.equal(resolveFooterVariantId("/services"), "services-compact");
    assert.equal(resolveFooterVariantId("/skills"), "skills-compact");
    assert.equal(resolveFooterVariantId("/experience"), "experience-compact");
    assert.equal(resolveFooterVariantId("/resume"), "resume-compact");
    assert.equal(resolveFooterVariantId("/resume?view=recruiter"), "resume-compact");
    assert.equal(resolveFooterVariantId("/contact"), "contact-compact");
    assert.equal(resolveFooterVariantId("/contact?type=job"), "contact-compact");
    assert.equal(resolveFooterVariantId("/unknown-404"), "contact-compact");
  });

  it("never repeats a full cinematic contact CTA on /contact, /resume, or /work/[slug]", () => {
    for (const route of ["/contact", "/resume", "/work/staffsphere", "/about", "/services"]) {
      const variant = resolveFooterVariant(route);
      assert.equal(variant.mode, "compact", `Expected compact footer on ${route}`);
      assert.equal(variant.cta, null, `Expected no giant duplicate CTA on ${route}`);
    }

    assert.equal(resolveFooterVariant("/contact").omitContactNavLink, true);
    assert.equal(resolveFooterVariant("/").mode, "cinematic");
    assert.equal(resolveFooterVariant("/").cta?.buttonHref, "/contact");
    assert.equal(resolveFooterVariant("/work").mode, "cinematic");
    assert.equal(resolveFooterVariant("/work").cta?.buttonHref, "/contact?type=project");
  });
});

describe("Global Footer Navigation, Contextual CTAs & Safe Link Helpers (Sections 08–18, 29–30)", () => {
  it("includes only verified existing routes in footer navigation and omits Contact on /contact", () => {
    const fullNav = buildFooterNavigationLinks(navigationItems);
    assert.deepEqual(
      fullNav.map((item) => item.href),
      ["/", "/work", "/about", "/services", "/skills", "/resume", "/contact"]
    );
    for (const link of fullNav) {
      assert.ok(
        VALID_PORTFOLIO_INTERNAL_ROUTES.has(link.href),
        `Footer route ${link.href} must be a registered valid route`
      );
    }

    const contactNav = buildFooterNavigationLinks(navigationItems, { omitContact: true });
    assert.ok(!contactNav.some((item) => item.id === "contact"));
    assert.equal(contactNav.length, fullNav.length - 1);
  });

  it("verifies every contextual footer /contact?type=... CTA preselects the intended Phase 7.2 inquiry type", () => {
    const serviceOptions = resolveContactServiceOptions([]);
    const urlsToVerify: string[] = [];

    for (const variant of Object.values(FOOTER_VARIANTS)) {
      if (variant.cta?.buttonHref.startsWith("/contact?")) {
        urlsToVerify.push(variant.cta.buttonHref);
      }
      if (variant.inlinePrompt?.href.startsWith("/contact?")) {
        urlsToVerify.push(variant.inlinePrompt.href);
      }
    }

    assert.ok(urlsToVerify.length >= 3, "Expected multiple contextual footer contact CTAs");

    for (const href of urlsToVerify) {
      const parsed = new URL(href, "https://example.com");
      const rawType = parsed.searchParams.get("type") ?? undefined;
      assert.ok(rawType, `Expected valid type query param in ${href}`);
      const selection = resolveInitialContactSelection({
        rawParams: { type: rawType },
        serviceOptions,
        inquiryContext: null,
      });
      assert.equal(
        selection.inquiryType,
        rawType,
        `Footer CTA ${href} must preselect inquiryType="${rawType}"`
      );
    }
  });

  it("sanitizes tel: links strictly and formats dynamic copyright year safely", () => {
    assert.equal(buildSafeTelHref("+91 98765-43210"), "tel:+919876543210");
    assert.equal(buildSafeTelHref("(555) 123-4567"), "tel:5551234567");
    assert.equal(buildSafeTelHref("123"), null);
    assert.equal(buildSafeTelHref(null), null);

    assert.equal(formatFooterCopyright(2026, "Sumit Thakur"), "© 2026 Sumit Thakur");
    assert.match(formatFooterCopyright(1999, "Sumit Thakur"), /^© 20\d\d Sumit Thakur$/);
  });
});

describe("Phase 7 Global Configuration Consistency & Asset Existence Audit (Sections 29–30)", () => {
  it("maintains single source of truth across siteConfig, personalProfile, contactConfig, resumeConfig, and footerConfig", () => {
    assert.equal(personalProfile.fullName, siteConfig.name);
    assert.equal(personalProfile.professionalTitle, siteConfig.primaryRole);
    assert.equal(personalProfile.location.timezone, siteConfig.location.timezone);
    assert.equal(siteConfig.location.timezone, "Asia/Kolkata");
    assert.equal(footerConfig.wordmarkText.toLowerCase(), siteConfig.name.toLowerCase());
    assert.ok(
      !contactConfig.form.boundaryNotice.description.includes("Phase 7.3"),
      "Boundary notice must not contain stale pre-Phase 7.3 messaging"
    );
    assert.equal(resumeConfig.recruiterCta.primaryHref, "/contact?type=job");
  });

  it("verifies referenced footer/contact portrait and static resume PDF files actually exist on disk", () => {
    const avatarAsset = PORTFOLIO_ASSETS["contact-avatar"];
    const avatarPath = path.join(process.cwd(), "public", avatarAsset.src.replace(/^\/+/, ""));
    assert.ok(fs.existsSync(avatarPath), `Missing avatar asset on disk: ${avatarAsset.src}`);

    const pdfPath = path.join(
      process.cwd(),
      "public",
      resumeConfig.document.filePath.replace(/^\/+/, "")
    );
    assert.ok(
      fs.existsSync(pdfPath),
      `Missing resume PDF on disk: ${resumeConfig.document.filePath}`
    );
  });
});
