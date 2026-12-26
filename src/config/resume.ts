import { siteConfig } from "@/config/site";
import type { ResumeConfiguration } from "@/types/resume";

const hasVerifiedOwnerPdf =
  siteConfig.resume.pdfPath.status === "verified" &&
  typeof siteConfig.resume.pdfPath.value === "string" &&
  siteConfig.resume.pdfPath.value.startsWith("/");

/**
 * Single centralized configuration for `/resume` (Phase 7.4 Sections 14, 22, 23, 27).
 *
 * - To replace the draft PDF with the owner-approved resume:
 *   1. Place the finalized PDF at `public/resume/sumit-thakur-resume.pdf` (or another `/resume/*.pdf` path).
 *   2. Update `siteConfig.resume.pdfPath` (`status: "verified"`, `value: "/resume/sumit-thakur-resume.pdf"`)
 *      and `siteConfig.resume.lastUpdated` in `src/config/site.ts`.
 * - Visibility flags control UI rendering, recruiter mode, and search indexing preference.
 *   IMPORTANT: Anything served from a public URL or `public/` is publicly accessible;
 *   `allowSearchIndexing: false` (`noindex`) or hiding nav links is NOT access control.
 */
export const resumeConfig: ResumeConfiguration = {
  route: "/resume",
  document: {
    filePath: hasVerifiedOwnerPdf
      ? (siteConfig.resume.pdfPath.value as string)
      : "/resume/sumit-thakur-resume.pdf",
    downloadFilename: "Sumit-Thakur-Resume.pdf",
    status: hasVerifiedOwnerPdf ? "approved" : "draft",
    lastUpdated:
      siteConfig.resume.lastUpdated.status === "verified"
        ? siteConfig.resume.lastUpdated.value
        : null,
    draftNotice:
      "Draft ATS resume compiled strictly from verified portfolio facts — work history, direct email, and public profiles will be added upon final owner review.",
  },
  visibility: {
    showDownloadCv: true,
    showContactDetails: true,
    showSocialLinks: true,
    showCertifications: true,
    showHeroPortrait: true,
    enableRecruiterMode: true,
    /** Set to an array of project slugs (e.g. `["staffsphere", "relay"]`) to narrow projects shown. */
    featuredProjectSlugs: null,
    /**
     * Controls `<meta name="robots">` and `/sitemap.xml` inclusion for `/resume`.
     * Set to `false` if the owner prefers reduced search engine discoverability.
     * Note: `noindex` is not access control.
     */
    allowSearchIndexing: process.env.NEXT_PUBLIC_RESUME_NOINDEX !== "true",
  },
  preferredWorkArrangement: {
    value: null,
    status: "draft",
    note: "Editable draft: confirm preferred arrangement (Remote, Hybrid, On-site, Delhi NCR) before displaying.",
  },
  hero: {
    eyebrow: "Curriculum Vitae",
    summary: `${siteConfig.primaryRole} based in ${siteConfig.location.display}, pursuing a ${siteConfig.education.degree} in ${siteConfig.education.field} (${siteConfig.education.graduationBatch}). Building full-stack web platforms, AI & automation workflows, and digital products.`,
    primaryActions: {
      downloadLabel: "Download CV",
      downloadDraftLabel: "Download Draft CV",
      viewWorkLabel: "View work",
      contactLabel: "Get in touch",
    },
  },
  recruiterCta: {
    eyebrow: "Hiring & Opportunities",
    headline: "Let's discuss an opportunity.",
    supportingText:
      "Hiring for a software engineering role, technical internship, or product build? Reach out directly with role details and team context.",
    primaryLabel: "Contact me",
    primaryHref: "/contact?type=job",
  },
  seo: {
    title: "Resume",
    description: `Explore ${siteConfig.name}'s professional experience, technical skills, development projects, and qualifications.`,
    canonicalPath: "/resume",
  },
  motion: {
    heroDuration: 0.85,
    heroStagger: 0.08,
    sectionDuration: 0.68,
    itemStagger: 0.055,
    revealStart: "top 88%",
  },
};
