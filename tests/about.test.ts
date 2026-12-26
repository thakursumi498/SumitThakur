import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { aboutConfig } from "../src/config/about";
import { ROUTE_NAVIGATION_APPEARANCE } from "../src/config/navigation";
import {
  getApprovedPortrait,
  getApprovedSignatureAsset,
  getPublicIdentityDetails,
  getVerifiedPublicSocials,
  getVerifiedResumeDestination,
  personalProfile,
} from "../src/config/profile";
import { siteConfig } from "../src/config/site";
import { resolveRouteTransitionTitle } from "../src/lib/animations/navigation";
import { serializeJsonLd } from "../src/lib/projects/seo";
import { buildAboutMetadata, buildPersonJsonLd } from "../src/lib/seo/about";
import type { PersonalProfile } from "../src/types/profile";

const unpublishedProfile: PersonalProfile = {
  ...personalProfile,
  portrait: null,
  signature: { ...personalProfile.signature, enabled: true, asset: null },
  availability: { state: "unconfigured", label: null, status: "draft", visible: false },
  languages: { value: [], status: "draft" },
  resume: { ...personalProfile.resume, status: "draft", approvedForPublicAction: false },
  socialLinks: [],
};

describe("About Profile, Privacy, SEO & Route Integration (Prompt 21)", () => {
  it("derives personal profile identity strictly from siteConfig without duplication conflicts", () => {
    assert.equal(personalProfile.fullName, siteConfig.name);
    assert.equal(personalProfile.professionalTitle, siteConfig.primaryRole);
    assert.deepEqual(personalProfile.professionalPositioning, siteConfig.secondaryRoles);
    assert.equal(personalProfile.location.display, siteConfig.location.display);
    assert.equal(personalProfile.education.institution, siteConfig.education.institution);
  });

  it("blocks unapproved or missing personal portrait and signature assets from public output", () => {
    assert.equal(getApprovedPortrait(unpublishedProfile), null);
    assert.equal(getApprovedSignatureAsset(unpublishedProfile), null);

    const unapprovedPortraitProfile: PersonalProfile = {
      ...unpublishedProfile,
      portrait: {
        src: "/images/about/portrait.webp",
        alt: "Draft portrait",
        width: 1600,
        height: 2000,
        aspectRatio: "4:5",
        objectPosition: "50% 20%",
        approvedForPublication: false,
      },
      signature: {
        ...unpublishedProfile.signature,
        asset: {
          alt: "Unapproved stroke signature",
          width: 200,
          height: 60,
          assetType: "stroke-svg",
          strokePaths: ["M 0 30 L 180 30"],
          approvedForPublication: false,
        },
      },
    };

    assert.equal(getApprovedPortrait(unapprovedPortraitProfile), null);
    assert.equal(getApprovedSignatureAsset(unapprovedPortraitProfile), null);

    const approvedStrokeProfile: PersonalProfile = {
      ...unapprovedPortraitProfile,
      portrait: {
        ...unapprovedPortraitProfile.portrait!,
        approvedForPublication: true,
      },
      signature: {
        ...unapprovedPortraitProfile.signature,
        asset: {
          ...unapprovedPortraitProfile.signature.asset!,
          approvedForPublication: true,
        },
      },
    };

    assert.equal(getApprovedPortrait(approvedStrokeProfile)?.src, "/images/about/portrait.webp");
    assert.equal(getApprovedSignatureAsset(approvedStrokeProfile)?.assetType, "stroke-svg");
  });

  it("exposes strictly verified public identity details and withholds unconfigured availability & resume PDFs", () => {
    const details = getPublicIdentityDetails(unpublishedProfile);
    const ids = details.map((d) => d.id);
    assert.deepEqual(ids, ["location", "focus"]);
    assert.equal(details[0]?.value, "Delhi NCR, India");
    assert.equal(getVerifiedResumeDestination(unpublishedProfile), null);
    assert.equal(getVerifiedPublicSocials(unpublishedProfile).length, 0);
  });

  it("generates truthful About metadata and Schema.org Person JSON-LD without fabricated fields", () => {
    const meta = buildAboutMetadata(unpublishedProfile);
    assert.equal(meta.title, aboutConfig.seo.title);
    assert.equal(meta.alternates?.canonical, "/about");
    assert.equal(
      meta.openGraph && "images" in meta.openGraph ? meta.openGraph.images : undefined,
      undefined
    );

    const jsonLd = buildPersonJsonLd(unpublishedProfile);
    assert.equal(jsonLd["@type"], "Person");
    assert.equal(jsonLd.name, "Sumit Thakur");
    assert.equal(jsonLd.jobTitle, "Software Engineer & Creative Developer");
    assert.equal(jsonLd.image, undefined);
    assert.equal(jsonLd.sameAs, undefined);
    assert.equal(jsonLd.address?.addressLocality, "Delhi NCR");
    assert.equal(jsonLd.address?.addressCountry, "IN");
    const primaryAlumni = Array.isArray(jsonLd.alumniOf) ? jsonLd.alumniOf[0] : jsonLd.alumniOf;
    assert.equal(primaryAlumni?.name, "Guru Gobind Singh Indraprastha University");

    const serialized = serializeJsonLd(jsonLd);
    assert.ok(!serialized.includes("</script>"));
    assert.ok(serialized.includes("Sumit Thakur"));
  });

  it("maps /about to light Charcoal navigation ink and resolves canonical transition title About", () => {
    assert.equal(ROUTE_NAVIGATION_APPEARANCE["/about"], "light");
    assert.equal(resolveRouteTransitionTitle("/about"), "About");
    assert.equal(resolveRouteTransitionTitle("/about?ref=hero#top"), "About");
    assert.equal(resolveRouteTransitionTitle("/work"), "Work");
    assert.equal(resolveRouteTransitionTitle("/"), "Home");
  });
});
