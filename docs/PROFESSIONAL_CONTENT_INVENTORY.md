# Professional Content Inventory (`docs/PROFESSIONAL_CONTENT_INVENTORY.md`)

> Prompt 23 of 50 — Section 3 Internal Verification, Confidentiality & Approval Ledger
> **STRICTLY INTERNAL**: Do not publish unverified records, private evidence pointers, or unanswered questions to public routes or client bundles.

---

## 1. Sources Audited

1. [`src/config/site.ts`](../src/config/site.ts) & [`src/config/profile.ts`](../src/config/profile.ts) (verified personal identity, positioning, Delhi NCR location, GGSIPU B.Tech AI & ML Batch of 2027).
2. [`src/data/experience.ts`](../src/data/experience.ts) (server-only canonical `organizations` and `experiences` arrays).
3. [`src/data/projects.ts`](../src/data/projects.ts) & [`src/content/projects/*`](../src/content/projects/) (6 canonical project records: `StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It`).
4. `public/documents/` and `public/images/` (verified asset audit on disk).
5. Existing Phase 4 & Prompt 21–22 internal documentation (`docs/PERSONAL_PROFILE_DATA.md`, `docs/PROJECT_CONTENT_INVENTORY.md`, `docs/BIOGRAPHY_CONTENT_INVENTORY.md`).

---

## 2. Professional Experience Record Inventory

| Record ID             | Organization                                       | Role Title         | Employment Type            | Dates / Precision             | Work Arrangement / Location | Responsibilities / Contributions / Achievements | Tech / Project Associations             | Logo / Website                          | Publication Approval                | Missing Information                                                                                                             |
| --------------------- | -------------------------------------------------- | ------------------ | -------------------------- | ----------------------------- | --------------------------- | ----------------------------------------------- | --------------------------------------- | --------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| _(None verified yet)_ | `0` verified employers in `src/data/experience.ts` | `0` verified roles | Pending owner confirmation | Pending (`YYYY-MM` or `YYYY`) | Pending                     | Pending verified text & private evidence        | Must NOT be inferred from project names | `0` logos in `public/images/companies/` | **Not Approved (`0` public roles)** | Complete answers to all 18 questions in [`docs/PROFESSIONAL_CONTENT_QUESTIONNAIRE.md`](./PROFESSIONAL_CONTENT_QUESTIONNAIRE.md) |

---

## 3. Related Portfolio Assets Checked (Explicitly NOT Treated as Employment)

| Item                                                                                                                   | Current Status                                                                                  | Boundary Rule Enforced                                                                                                                                                              |
| ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **6 Canonical Projects** (`StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It`) | Published as independent portfolio projects under `/work/[slug]`                                | **Strictly NOT inferred as employment or company founding.** Shown on empty `/experience` strictly inside a clearly labeled `Selected projects` section with zero employment claim. |
| **Education** (`B.Tech AI & ML, GGSIPU, Batch of 2027`)                                                                | Verified academic fact (`src/config/site.ts`)                                                   | Belongs to Education section (Prompt 24), not employment history.                                                                                                                   |
| **Resume PDF** (`public/documents/`)                                                                                   | Missing (`public/documents/.gitkeep` only; `siteConfig.resume.approvedForPublicAction = false`) | `getPublicResume()` returns `null`; `/experience` omits broken download buttons until an approved resume PDF or URL is supplied.                                                    |
| **Company Logos** (`public/images/companies/`)                                                                         | Directory does not exist (`0` files)                                                            | Zero fake logos created; `ExperiencePlayground` uses an explicit `devSpecimen: true` inline SVG emblem strictly in dev mode (stripped on server in production).                     |
| **`professionalHistoryComplete`** (`src/data/experience.ts`)                                                           | `false`                                                                                         | Suppresses total career duration calculation (`getTotalExperience() → null`) until owner confirms complete verified month-precision history.                                        |

---

## 4. Confidentiality & Zero-Fabrication Audit Result

- **Fabricated Employers / Titles / Dates / Metrics Published**: **`0`**
- **Confidential Employer / Client / Repository / Salary Data Exposed**: **`0`**
- **Search Engine Indexing Status on `/experience`**: `<meta name="robots" content="noindex, follow" />` and omitted from `/sitemap.xml` automatically while `roles.length === 0`.
- **Canonical `Person` JSON-LD Status**: Emits truthful `Person` entity with `worksFor` and `hasOccupation` cleanly omitted while `0` verified roles exist.
