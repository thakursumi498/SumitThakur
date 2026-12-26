# Resume Content, Configuration & Verification Guide

This document governs `/resume`, Recruiter Mode (`/resume?view=recruiter`), A4 print formatting, and the downloadable ATS-oriented PDF (`public/resume/sumit-thakur-resume.pdf`).

---

## 1. Source of Resume Data (Single Source of Truth)

`/resume` does **not** maintain a duplicate copy of career, education, skills, or project data. Every section is assembled server-side in `src/lib/resume/server.ts` from existing authoritative portfolio registries:

| Resume Section                 | Authoritative Source                                                                | Current Publication State                                                                                                                                                   |
| :----------------------------- | :---------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Profile & Identity**         | `src/config/site.ts` + `src/config/profile.ts`                                      | Verified name (`Sumit Thakur`), title (`Software Engineer & Creative Developer`), secondary roles, and location (`Delhi NCR, India`).                                       |
| **Professional Experience**    | `src/data/experience.ts` via `getProfessionalHistory()`                             | `0` verified roles published yet — section & nav anchor cleanly hidden until owner-verified entries are added.                                                              |
| **Technical Skills**           | `src/data/technologies.ts` via `getPublishedSkillsData()`                           | `0` granular tools confirmed yet — displays verified Core Engineering Domains truthfully with zero fabricated percentages or ratings.                                       |
| **Selected Projects**          | `src/content/projects/index.ts` via `getPublishedProjects()`                        | All **6** real published projects (`StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It`).                                            |
| **Education**                  | `src/data/education.ts` via `getPublishedEducationRecords()`                        | **1** verified record: `B.Tech in Artificial Intelligence and Machine Learning`, `Guru Gobind Singh Indraprastha University`, `Batch of 2027` (`In Progress`).              |
| **Certifications**             | `src/data/credentials.ts` via `getPublishedCredentials()`                           | `0` verified credentials yet — section & nav anchor cleanly hidden.                                                                                                         |
| **Contact & Social Links**     | `src/config/site.ts` via `getVerifiedContactDetails()` & `getVerifiedSocialLinks()` | Portfolio URL verified; direct email, phone, and social URLs (`GitHub`, `LinkedIn`, `X`, `Instagram`) remain hidden until verified.                                         |
| **Portrait & Project Visuals** | `src/config/assets.ts` via `resolveServerAsset()`                                   | Temporary demo visuals explicitly labeled (`Illustrative studio placeholder` / `Illustrative concept visual`) in Portfolio Mode and omitted in Recruiter Mode and A4 Print. |

---

## 2. Resume File Location & PDF Replacement Process

- **Current static PDF location**: `public/resume/sumit-thakur-resume.pdf`
- **Browser download filename**: `Sumit-Thakur-Resume.pdf`
- **Current status**: **`draft`** — generated deterministically by `npm run resume:pdf` (`scripts/generate-draft-resume-pdf.mjs`) using verified portfolio facts only and clearly labeled `DRAFT ATS RESUME — VERIFIED PORTFOLIO FACTS ONLY — PENDING FINAL OWNER REVIEW`.

### Replacing the Draft PDF with Your Approved Final CV

1. Export your final single-column ATS resume PDF (standard fonts, selectable text, no image-only scans).
2. Overwrite `public/resume/sumit-thakur-resume.pdf` (or save under `/public/resume/<filename>.pdf` or `/public/documents/<filename>.pdf`).
3. Update `src/config/site.ts`:
   ```ts
   resume: {
     pdfPath: {
       value: "/resume/sumit-thakur-resume.pdf",
       status: "verified",
       note: "Owner-approved final ATS resume PDF.",
     },
     lastUpdated: {
       value: "2026-12", // Replace with actual approval month/date
       status: "verified",
       note: "Verified resume revision date.",
     },
   },
   ```
4. `src/config/resume.ts` automatically detects `status === "verified"`, removes all draft banners/notices, switches primary CTAs from `Download Draft CV` to `Download CV`, and exposes the verified revision date.
5. Note: `src/lib/resume/server.ts` verifies file presence and non-zero byte size on disk (`fs.statSync`) before rendering any download link, ensuring `/resume` never serves a broken link.

### Known PDF Accessibility Limitations

- The build-time draft PDF uses PDF 1.4 Type1 `Helvetica` / `Helvetica-Bold` with `WinAnsiEncoding`, `/Lang (en-US)`, `/Info` document metadata, and strictly single-column left-to-right text operators (`BT ... Tj ET`) verified for linear text selection via Apple PDFKit.
- Because it is generated without a heavyweight PDF tagging library, it does **not** include PDF/UA structure trees (`/StructTreeRoot` tagged headings/lists). When preparing the final owner-approved PDF (e.g., via Google Docs, LaTeX `tagpdf`, Word, or Figma/InDesign tagged export), enable **Tagged PDF** export for full PDF/UA screen-reader landmark support.

---

## 3. Recruiter Mode Configuration

- **Default route**: `/resume` (Portfolio Mode — oversized editorial typography, restrained GSAP ScrollTrigger reveals, optional illustrative project previews).
- **Shareable recruiter link**: `/resume?view=recruiter` (Recruiter Mode — compact single-column density, immediate full text visibility with decorative motion disabled, omits decorative portrait and project thumbnails, prominent CV download & quick links).
- Both modes consume the exact same verified `ResumePageData` payload with zero duplicated data.
- Invalid `?view=` values are strictly rejected and fall back safely to `"portfolio"`.
- Toggle recruiter mode availability globally via `resumeConfig.visibility.enableRecruiterMode` in `src/config/resume.ts`.

---

## 4. Print Behavior (Standard A4)

- Clicking **Print resume** invokes native `window.print()`.
- Dedicated `@media print` rules in `src/styles/resume.css`:
  - Configure `@page { size: A4 portrait; margin: 14mm 15mm; }`.
  - Hide global desktop/mobile headers, floating circular menu button, curved nav overlay, custom cursor, page-transition curtain, mode/share controls, sticky section nav, portrait/concept thumbnails, dark recruiter CTA band, and global footer.
  - Enforce `#FFFFFF` background and high-contrast `#111111` black text.
  - Apply `break-inside: avoid` on experience, project, education, certification, and skill entries and `break-after: avoid` on section headings.

---

## 5. Visibility Settings & Security Boundary

All visibility toggles live in `resumeConfig.visibility` (`src/config/resume.ts`):

- `showDownloadCv`: Enables/disables PDF download links (still gated by on-disk file existence).
- `showContactDetails`: Controls rendering of verified direct email.
- `showSocialLinks`: Controls rendering of verified external social profiles (`GitHub`, `LinkedIn`, `X`, `Instagram`).
- `showCertifications`: Controls rendering of the Certifications section (auto-hidden when `0` credentials exist).
- `showHeroPortrait`: Controls optional circular portrait in Portfolio Mode (always hidden in Recruiter Mode & Print).
- `enableRecruiterMode`: Controls mode toggle and `?view=recruiter` support.
- `featuredProjectSlugs`: `null` shows all published projects; specify an array of slugs (e.g., `["staffsphere", "relay"]`) to curate which projects appear on `/resume`.
- `allowSearchIndexing`: Controls `<meta name="robots">` (`index, follow` vs `noindex, follow`) and `/sitemap.xml` inclusion.

> **Important Security Note**: Setting `allowSearchIndexing: false` (`noindex`) or hiding navigation links expresses a search-engine preference only — it is **NOT** access control. Anything served under `/resume` or `public/resume/` is publicly reachable by anyone with the URL. Omit sensitive details (home street address, personal phone number, private IDs, confidential employer revenue) from all public files, or place private documents behind authenticated delivery.

---

## 6. Current Availability Configuration

Availability is controlled from **one single location** (`src/config/site.ts` -> `siteConfig.contact.availabilityState` and `siteConfig.contact.availability`):

- Current state: `unconfigured` (`status: "draft"`) — **hidden** on `/resume`, `/contact`, and `/about`.
- Supported states:
  - `"available-work"` (Open to work)
  - `"selected-projects"` (Available for freelance / selected projects)
  - `"open-collaboration"` (Open to collaborations)
  - `"unavailable"` (Currently unavailable)
- Set `status: "verified"` and a clear verified label in `src/config/site.ts` to publish availability uniformly across the entire portfolio.

---

## 7. Owner Checklist Before Approving Final CV

Before replacing the draft PDF and finalizing `/resume`, Sumit Thakur should verify and provide:

- [ ] **Direct Professional Email**: Confirm public contact email in `src/config/site.ts` (`contact.email`).
- [ ] **Public Social Profiles**: Provide verified HTTPS URLs for `GitHub`, `LinkedIn`, and optionally `X` in `src/config/site.ts` (`socials`).
- [ ] **Employment / Internship / Freelance History**: Supply verified organization names, exact roles, employment types (`full-time`, `internship`, `freelance`, `contract`, `personal`), start/end dates, responsibilities, and verified outcomes in `src/data/experience.ts`.
- [ ] **Verified Technical Stack**: Confirm exact languages, frameworks, databases, AI/automation tooling, and cloud/DevOps tools in `src/data/technologies.ts` (replacing the current Core Engineering Domains fallback).
- [ ] **Project Contributions & Links**: For each of the 6 real projects (`StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It`), confirm personal role, technical stack used, key shipped features, and any approved public live demo or public GitHub URLs in `src/content/projects/`.
- [ ] **Education Details**: Confirm whether exact degree start year, relevant coursework, CGPA/standing, or honors should be displayed in `src/data/education.ts`.
- [ ] **Certifications**: Add verified certification names, issuers, issue dates, and public verification URLs in `src/data/credentials.ts` (if applicable).
- [ ] **Availability & Preferred Work Arrangement**: Confirm current hiring availability in `src/config/site.ts` and preferred work arrangement (`Remote`, `Hybrid`, `On-site`) in `src/config/resume.ts`.
- [ ] **Authentic Portrait**: Drop approved personal photo at `public/images/real/profile/contact-avatar.webp` (or configure `personalProfile.portrait` with `approvedForPublication: true`).
- [ ] **Final ATS Resume PDF**: Place finalized, tagged PDF at `public/resume/sumit-thakur-resume.pdf` and mark `siteConfig.resume.pdfPath.status = "verified"`.
