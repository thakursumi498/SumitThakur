# Service Content Confirmation Questionnaire (Internal — Never Published)

> **Status**: Internal owner sign-off checklist (Prompt 28 Section 93).
> **Current Public State**: `0` commercial services published (`5` candidate records in `src/data/services.ts` are strictly `publicationStatus: "pending-approval"`).
> None of the candidate records or internal notes below are exposed publicly until explicitly confirmed by Sumit Thakur.

## 1. Candidate Service Inventory (`src/data/services.ts`)

| #   | Candidate Slug                 | Category            | Status             | Notes                                                                                     |
| --- | ------------------------------ | ------------------- | ------------------ | ----------------------------------------------------------------------------------------- |
| 01  | `full-stack-web-development`   | Web Engineering     | `pending-approval` | Aligns with verified Next.js / TypeScript / PostgreSQL projects (`StaffSphere`, `Relay`). |
| 02  | `ai-intelligent-automation`    | AI & Workflows      | `pending-approval` | Aligns with verified AI & ML degree + `Relay` / `AI Voice Calling Agent`.                 |
| 03  | `saas-mvp-product-development` | Product Engineering | `pending-approval` | Aligns with verified `StaffSphere` / `Property25` product architecture.                   |
| 04  | `creative-web-development`     | Creative Frontend   | `pending-approval` | Aligns with verified editorial GSAP/Lenis frontend craft.                                 |
| 05  | `backend-api-engineering`      | Server Systems      | `pending-approval` | Aligns with verified API/database architecture work.                                      |

## 2. Owner Confirmation Questions

1. **Offered Disciplines**: Which of the 5 candidate disciplines (if any) do you want publicly offered on `/services`, and should any be merged, renamed, or removed?
2. **Audience & Collaboration Scope**: Are you currently open to freelance product engagements, technical consulting, startup MVP collaborations, full-time roles, or selective inquiries only?
3. **Deliverables & Use Cases**: For each approved discipline, which deliverables should be labeled `Typical`, `Optional`, or `Project-dependent`?
4. **Featured Spotlight**: Which single discipline (if any) should be highlighted in the dark Charcoal `FeaturedServiceSpotlight` band?
5. **Visual Assets**: For each approved discipline, do you prefer an approved local product visual/screenshot (`public/images/services/`), an explicitly labeled illustrative workflow/architecture diagram, or a typography-led composition?
6. **Homepage Visibility**: Once services are approved, should `HomeServicesPreview` display the top 3–4 featured disciplines on `/`?
7. **Commercial Boundaries**: Confirm that pricing tables, timelines, SLAs, and booking calendars remain disabled (`servicesConfig.pricing.enabled = false`, `servicesConfig.booking.enabled = false`) until explicitly revisited.
