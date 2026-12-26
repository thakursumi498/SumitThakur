# Education Data Architecture (`docs/EDUCATION_DATA_ARCHITECTURE.md`)

> Prompt 24 of 50 — Centralized Academic Schema, Institution Registry, Validation & Resume Parity

---

## 1. Canonical File Map

| File                                                                                      | Responsibility                                                                                                              | Boundary                                 |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| [`src/types/education.ts`](../src/types/education.ts)                                     | Strict types (`AcademicInstitution`, `EducationRecord`, `AcademicGrade`, `AcademicAchievement`, `PublishedEducationRecord`) | Shared Types                             |
| [`src/config/credentials.ts`](../src/config/credentials.ts)                               | Section configuration, `QUALIFICATION_TYPE_LABELS`, `ACADEMIC_STATUS_LABELS`                                                | Shared Config                            |
| [`src/data/institutions.ts`](../src/data/institutions.ts)                                 | Canonical `academicInstitutions` (`ggsipu`) & `credentialIssuers`                                                           | **Server-Only (`import "server-only"`)** |
| [`src/data/education.ts`](../src/data/education.ts)                                       | Canonical `educationRecords` (`ggsipu-btech-aiml`)                                                                          | **Server-Only (`import "server-only"`)** |
| [`src/lib/education/validateEducation.ts`](../src/lib/education/validateEducation.ts)     | Period formatter, grade formatter (preserving original grading scale), 4-state registry validator                           | Pure Logic                               |
| [`src/lib/education/getEducationRecords.ts`](../src/lib/education/getEducationRecords.ts) | Deterministic reverse-chronological sorting, strict allowlist sanitization, featured/ID selectors                           | Pure Logic                               |
| [`src/lib/education/server.ts`](../src/lib/education/server.ts)                           | Server loader with `fs.statSync` logo existence check & `devSpecimen` stripping                                             | **Server-Only (`import "server-only"`)** |

---

## 2. Qualification Types, Statuses & Period Formatting

- **Qualification Types**: `school`, `diploma`, `bachelors`, `masters`, `doctoral`, `professional`, `other` (strictly distinct from short courses and certifications).
- **Academic Statuses**: `completed`, `in-progress` (`Currently pursuing`), `paused` (`Paused`), `withdrawn`, `unknown`. Validation blocks contradictory `in-progress` + `endDate` combinations.
- **Period Precisions**: Reuses timezone-free `parseEmploymentDate()` (`src/lib/experience/dates.ts`) supporting `month` (`Aug 2023 — Expected May 2027`), `year` (`2021 — 2023`), and `batch` (`Batch of 2027`) without fabricating missing start dates or converting year-only study into month durations. Academic durations remain strictly separate from total professional employment experience.
- **Grade Presentation**: Stores original `value`, `scale`, and `format` (`cgpa | gpa | percentage | classification | grade`) with `approvedForPublication: boolean`. Never converts between grading scales or rounds upward; validation requires `scale` for `cgpa`/`gpa`.

---

## 3. Single Source Across `/about`, `/experience`, `/resume` & `Person` JSON-LD

- `/about` mounts `<EducationSection records={getPublishedEducationRecords()} />`.
- `/experience` displays a compact one-row `Academic foundation` cross-reference linking directly to `/about#education` without duplicating the full Education section.
- `/resume` reads directly from `getPublishedEducationRecords()` so qualification title, university, and batch stay 100% consistent across all routes.
- `buildPersonJsonLd()` (`src/lib/seo/about.ts`) populates `alumniOf` directly from verified published education records (`@type: "CollegeOrUniversity"` / `"EducationalOrganization"`).
