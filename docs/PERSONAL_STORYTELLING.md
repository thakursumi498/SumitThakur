# Personal Storytelling Strategy (`docs/PERSONAL_STORYTELLING.md`)

> Prompt 22 of 50 — Editorial Voice, Narrative Arc, Truthfulness Rules & Scope Separation

---

## 1. Storytelling Philosophy

The `/about` biography is designed to read like an international creative developer's personal monograph—calm, specific, authentic, and paced with generous whitespace—rather than a resume bullet list or a corporate bio.

Visitors should walk away understanding:

- **How Sumit thinks** about systems, software architecture, and user-facing detail.
- **How building real software** shaped his engineering judgment across full-stack, SaaS, AI, and automation domains.
- **Why visual restraint and interaction quality** matter alongside technical dependability.
- **Where his curiosity is pointed next**, grounded solely in verified, owner-approved statements.

---

## 2. Writing Voice & Editorial Guidelines

Approved copy authored for `src/data/biography.ts` should maintain:

- **Tone**: Natural, confident, thoughtful, specific, personal yet professional, and easy to scan.
- **Paragraph Rhythm**: Short-to-medium paragraphs (`2–4` sentences), `65ch` maximum line length, `1.75` line-height, and deliberate whitespace between chapters (`clamp(5.5rem, 11vh, 9.5rem)`).
- **First-Person Attribution**: Use first-person voice (`I`, `my`) **only** when Sumit Thakur has explicitly written or approved the statements.

### Strictly Avoid

- Corporate buzzwords, generic motivational quotes, or unsupported superlatives ("visionary", "world-class", "passionate since day one").
- Fabricated childhood programming anecdotes, first computers, family influences, school projects, or emotional backstories.
- Invented build chronology across `StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, and `Oops We Did It`.
- Invented deployment scale, customer counts, revenue metrics, or company ownership claims.

---

## 3. Clear Separation Across Portfolio Sections

To prevent content duplication and maintain sharp editorial hierarchy across Phase 5 and subsequent phases:

| Content Domain                                              | Canonical Home                                                 | Role Inside Personal Biography                                                                                                    |
| ----------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| **Personal Narrative & Craft Perspective**                  | `/about` (`BiographySection`)                                  | Primary narrative content (chapters `01–06`, optional core statement).                                                            |
| **Employment History, Employers, Dates & Responsibilities** | `/experience` (`ExperienceSection` + `AboutExperiencePreview`) | Not duplicated as a resume list inside biography prose.                                                                           |
| **Education & Academic Credentials**                        | Upcoming Education section / verified profile summary          | Referenced only as brief factual context if owner approves; never listed as a transcript.                                         |
| **Certifications & Achievements**                           | Upcoming Credentials / Achievements section                    | Excluded from biography chapters.                                                                                                 |
| **Skills & Services**                                       | Dedicated Skills & Services sections (later prompts)           | No technology badge walls or skill meters inside biography prose.                                                                 |
| **Detailed Case Studies**                                   | `/work/[slug]`                                                 | Referenced strictly via understated `BiographyRelatedProject` links (`Related work`) pointing to verified published case studies. |

---

## 4. Related Project Linking Policy

When an approved biography chapter references real work:

- Links are rendered via [`BiographyRelatedProject.tsx`](../src/components/about/biography/BiographyRelatedProject.tsx) wrapping `TransitionLink` (preserving native `<a href="/work/[slug]">` semantics).
- Maximum `1–3` focused references per chapter; never inject a full project grid inside long-form narrative prose.
- Floating cursor-following previews are intentionally **disabled** inside biography prose so motion never distracts from reading.
- Hover feedback is restrained to an animated hairline underline and a subtle `4px` diagonal arrow shift (`0.3s`) on fine-pointer devices.
- Unpublished or invalid project IDs are stripped automatically by `getPublishedChapters()`.

---

## 5. Reading Time Policy

Reading time (`getBiographyReadingTime.ts`) is computed dynamically from published chapter headings, summaries, paragraphs, approved statements, and approved quotations at **225 words per minute**, excluding chapter numbers, eyebrows, and navigation chrome.

- Displayed quietly in `BiographyHeader` (e.g., `4 min read`) only when `biographyConfig.readingTime.enabled === true` AND total word count meets `minimumWords: 220`.
- Automatically omitted for short biographies so `/about` never resembles a generic blog post.
