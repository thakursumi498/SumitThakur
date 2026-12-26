# Technology Evidence Inventory (Internal — Never Published)

> **Privacy & Honesty Notice:** This document is an internal verification ledger for portfolio authoring. Candidate technologies inferred from `package.json`, build tooling, or draft project copy are **NOT** published as verified personal expertise until Sumit Thakur directly confirms each entry, its qualitative usage tier, and its real project/experience associations.

---

## Current Publication Status (Prompt 26)

| Ledger Area                                                   | Owner-Approved Published Count | Public Behaviour                                                                                                                                                                      |
| ------------------------------------------------------------- | -----------------------------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ownerApprovedTechnologies` (`src/data/technologies.ts`)      |                          **0** | `/skills` renders `SkillsHero`, verified `SkillsUnpublishedOverview` (4 core disciplines from `siteConfig`), and `SkillsConclusion`. Explorer/grid/filter shells are cleanly omitted. |
| `engineeringCapabilitiesRecords` (`src/data/technologies.ts`) |                          **0** | Dark `EngineeringCapabilitiesSection` omitted until approved capabilities exist.                                                                                                      |
| `HomeSkillsPreview` featured items                            |                          **0** | Component returns `null`; Homepage Selected Work & rhythm untouched.                                                                                                                  |
| Project `technologyUses` (`src/content/projects/*.ts`)        |        **0 across 6 projects** | Case study `ProjectTechnologyStack` remains cleanly omitted until verified per project.                                                                                               |
| Verified career roles (`src/data/experience.ts`)              |                          **0** | No experience links surfaced in technology details until roles are approved.                                                                                                          |
| Verified credentials (`src/data/credentials.ts`)              |                          **0** | No credential links surfaced in technology details until credentials are approved.                                                                                                    |

---

## Canonical Vocabulary Candidates Awaiting Owner Confirmation

The following 20 canonical vocabulary entries are defined in `src/config/technologies.ts` (icons, URLs, aliases, categories) solely as reusable vocabulary — **0** are claimed publicly on `/skills`:

1. **Languages**: TypeScript, JavaScript, Python
2. **Frontend**: React, Next.js, Tailwind CSS
3. **Creative Development**: GSAP, Lenis
4. **Backend & APIs**: Node.js, Express, FastAPI
5. **Databases & Storage**: PostgreSQL, MongoDB, Redis
6. **AI & Automation**: OpenAI API, n8n
7. **Cloud, DevOps, Tools & Design**: Docker, Vercel, Git & GitHub, Figma

_(Note: Dependencies present in this portfolio's own `package.json` — Next.js 16, React 19, TypeScript 5, Tailwind CSS 4, GSAP 3, Lenis, Motion, React Hook Form, Zod, Resend — confirm portfolio build tooling only, not automatic owner-approved skill claims.)_

---

## Missing Owner Confirmations Needed Before Publishing Public Skills

To populate `/skills`, `HomeSkillsPreview`, and case-study tech stacks truthfully, Sumit Thakur should confirm:

1. **Approved Technology List**: Which exact technologies belong in the public registry, and which additional tools (e.g., C++, Java, Prisma, Supabase, PyTorch, LangChain, LiveKit, Twilio, WhatsApp Business API, AWS, Linux, Postman) should be added to `src/config/technologies.ts`.
2. **Primary Featured Stack (6–8 items)**: Which technologies belong in `FeaturedTechnologyStack` and `HomeSkillsPreview`.
3. **Qualitative Usage Tier per Technology**: `primary` | `regular` | `project-based` | `familiar` | `exploring` (never percentages or unverified years).
4. **Verified Project-to-Technology Mapping**: Actual stack used on each of the 6 published projects (`staffsphere`, `relay`, `ai-voice-calling-agent`, `personal-ai-assistant`, `whatsapp-business-bot`, `saas-analytics-dashboard`), including concise project-specific usage notes.
5. **Approved Engineering Capabilities (3–5 rows)**: Exact capability titles, descriptions, and supporting technology IDs for the dark `EngineeringCapabilitiesSection`.
6. **Currently Exploring (Optional)**: 2–4 technologies actively being studied/experimented with (or leave empty to omit the section).
7. **Logo Marquee Preference**: Keep `skillsConfig.marquee.enabled: false` (recommended minimal restraint) or enable for featured stack.
