# Academic Content Inventory (`docs/ACADEMIC_CONTENT_INVENTORY.md`)

> Prompt 24 of 50 — Section 3 Internal Academic Verification Ledger
> **STRICTLY INTERNAL**: Never expose unverified academic records, private transcripts, or internal notes to public client payloads.

---

## 1. Verified Academic Records on Disk

| Record ID           | Institution                                                  | Qualification                                                          | Field of Study                                 | Period / Status                                        | Location           | Grade            | Coursework / Highlights / Achievements | Logo / Website                  | Verification & Publication Status                                | Missing Information                                                                                                                                                                       |
| ------------------- | ------------------------------------------------------------ | ---------------------------------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------ | ------------------ | ---------------- | -------------------------------------- | ------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ggsipu-btech-aiml` | `Guru Gobind Singh Indraprastha University` (`id: "ggsipu"`) | `B.Tech in Artificial Intelligence and Machine Learning` (`bachelors`) | `Artificial Intelligence and Machine Learning` | `Batch of 2027` · `in-progress` (`Currently pursuing`) | `Delhi NCR, India` | Omitted (`null`) | Omitted (`[]`)                         | Logo: `null` · Website: omitted | **Verified & Published** (`siteConfig.education`, Prompts 01–24) | Exact start month/year, college/campus name if applicable, approved CGPA/grade (optional), completed coursework list, verified academic projects/honors, official website & approved logo |

---

## 2. Prior Schooling & Other Qualifications

- **Higher Secondary / Secondary Schooling**: Not provided yet (`0` records in `src/data/education.ts`). Do not infer school names, boards, percentages, or years from location or university batch.
- **Institution Logos (`public/images/education/institutions/`)**: Directory does not exist yet (`0` files). EducationSection renders clean editorial typography (`Guru Gobind Singh Indraprastha University`) without fake institutional emblems.
- **Privacy Compliance**: Zero unapproved grades, student registration IDs, transcripts, or internal verification notes appear in public HTML or production client bundles.
