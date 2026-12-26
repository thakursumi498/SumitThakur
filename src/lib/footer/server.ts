import "server-only";

import { statSync } from "node:fs";
import { join } from "node:path";
import { footerConfig } from "@/config/footer";
import { navigationItems } from "@/config/navigation";
import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import { resolveServerApprovedAvatar } from "@/lib/assets/server";
import { getVerifiedContactDetails, getVerifiedSocialLinks } from "@/lib/contact/contactConfig";
import { formatResumeFileSize, isSafePublicResumePdfPath } from "@/lib/resume/selectors";
import type { FooterResumeActionData, GlobalFooterData } from "@/types/footer";
import { buildFooterNavigationLinks } from "./selectors";

function resolveFooterResumeAction(): FooterResumeActionData {
  const doc = resumeConfig.document;
  if (!resumeConfig.visibility.showDownloadCv || !isSafePublicResumePdfPath(doc.filePath)) {
    return {
      routeHref: "/resume",
      pdfHref: null,
      downloadFilename: doc.downloadFilename,
      status: "unavailable",
      fileSizeLabel: null,
    };
  }

  const absPath = join(process.cwd(), "public", doc.filePath.replace(/^\/+/, ""));
  const stats = statSync(absPath, { throwIfNoEntry: false });
  if (!stats || !stats.isFile() || stats.size <= 0) {
    return {
      routeHref: "/resume",
      pdfHref: null,
      downloadFilename: doc.downloadFilename,
      status: "unavailable",
      fileSizeLabel: null,
    };
  }

  return {
    routeHref: "/resume",
    pdfHref: doc.filePath,
    downloadFilename: doc.downloadFilename,
    status: doc.status,
    fileSizeLabel: formatResumeFileSize(stats.size),
  };
}

/**
 * Server-side canonical assembler for `GlobalFooter` (Phase 7.5).
 *
 * Reuses strictly authoritative portfolio registries (`siteConfig`, `personalProfile`,
 * `navigationItems`, `resumeConfig`, `PORTFOLIO_ASSETS`) so zero personal details,
 * emails, social handles, or resume paths are ever duplicated or fabricated.
 */
export function getGlobalFooterData(): GlobalFooterData {
  const details = getVerifiedContactDetails(siteConfig);
  const socials = getVerifiedSocialLinks(siteConfig);

  return {
    ownerName: siteConfig.name,
    primaryRole: siteConfig.primaryRole,
    locationDisplay: details.locationDisplay,
    timeZone: details.timezone,
    availabilityStatus: details.availabilityStatus,
    availabilityLabel: details.availabilityLabel,
    portrait: resolveServerApprovedAvatar(),
    contactDetails: details,
    socials,
    resumeAction: resolveFooterResumeAction(),
    navigationLinks: buildFooterNavigationLinks(navigationItems),
    copyrightYear: new Date().getFullYear(),
    creditText: footerConfig.creditText,
    wordmarkText: footerConfig.wordmarkText,
  };
}
