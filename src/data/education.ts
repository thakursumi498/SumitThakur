import "server-only";
import type { EducationRecord } from "@/types/education";

/**
 * Server-only Canonical Academic Education Registry (Prompt 24 Sections 4–10).
 *
 * STRICT ZERO-FABRICATION POLICY:
 * - Includes ONLY verified academic facts from siteConfig.education:
 *   B.Tech in Artificial Intelligence and Machine Learning at Guru Gobind Singh
 *   Indraprastha University (Batch of 2027, Delhi NCR, India).
 * - Exact start month/year, CGPA/grades, coursework, academic awards, and institution
 *   logos are intentionally omitted until Sumit Thakur confirms them in
 *   docs/ACADEMIC_CONTENT_QUESTIONNAIRE.md.
 */
export const educationRecords: readonly EducationRecord[] = [
  {
    id: "ggsipu-btech-aiml",
    slug: "ggsipu-btech-aiml",
    institutionId: "ggsipu",
    qualification: "B.Tech in Artificial Intelligence and Machine Learning",
    qualificationType: "bachelors",
    fieldOfStudy: "Artificial Intelligence and Machine Learning",
    batchLabel: "Batch of 2027",
    datePrecision: "batch",
    status: "in-progress",
    location: "Delhi NCR, India",
    grade: null,
    displayOrder: 1,
    featured: true,
    contentStatus: "verified",
    publicationState: "published",
    published: true,
    approvedForPublication: true,
    internalNote:
      "Degree, specialization, university, location, and Batch of 2027 are verified. Do not fabricate start date, CGPA, coursework, or academic honors.",
  },
];
