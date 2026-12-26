# Project Content Completeness & Verification Inventory (Prompt 17)

> Tracks verified facts, missing optional metadata, missing real product assets, and privacy/content review requirements for every portfolio project — kept strictly inside internal documentation so unverified editorial notes are never exposed publicly.

---

## 1. Published Project Inventory (6 Canonical Projects)

| #   | ID / Slug                | Title                  | Verified Summary                                                     | Primary Category  | Filter Categories                                 | Featured | Published | Project Status | Case Study Status | Schema.org Type       |
| --- | ------------------------ | ---------------------- | -------------------------------------------------------------------- | ----------------- | ------------------------------------------------- | -------- | --------- | -------------- | ----------------- | --------------------- |
| 01  | `staffsphere`            | StaffSphere            | A human resources and workforce management platform for enterprises. | Enterprise SaaS   | `full-stack`, `digital-products`                  | Yes      | Yes       | `unknown`      | `partial`         | `WebApplication`      |
| 02  | `relay`                  | Relay                  | A platform for WhatsApp business automation and campaigns.           | AI & Automation   | `ai-automation`, `full-stack`, `digital-products` | Yes      | Yes       | `unknown`      | `partial`         | `WebApplication`      |
| 03  | `property25`             | Property25             | A marketplace for real estate.                                       | Marketplace       | `full-stack`, `web-development`                   | Yes      | Yes       | `unknown`      | `partial`         | `WebApplication`      |
| 04  | `ai-voice-calling-agent` | AI Voice Calling Agent | Conversational AI for automating business calls.                     | Conversational AI | `ai-automation`                                   | Yes      | Yes       | `unknown`      | `partial`         | `SoftwareApplication` |
| 05  | `portmic`                | Portmic                | A platform for podcast services and bookings.                        | Service Platform  | `web-development`, `digital-products`             | No       | Yes       | `unknown`      | `partial`         | `WebApplication`      |
| 06  | `oops-we-did-it`         | Oops We Did It         | A brand focused on technology and digital solutions.                 | Digital Brand     | `web-development`, `digital-products`             | No       | Yes       | `unknown`      | `partial`         | `CreativeWork`        |

---

## 2. Missing Verified Information (All 6 Projects)

The following optional fields are intentionally omitted from public pages (`undefined` / `null` / `[]`) until confirmed directly by Sumit Thakur:

- **Ownership & Role (`role`, `services`)**: Specific engineering role, solo vs team contribution, and service scope per project.
- **Timeline (`year`, `duration`, `seo.lastModified`)**: Actual build/launch years and project duration.
- **Release Lifecycle (`status`)**: Confirmed status (`completed`, `in-progress`, `maintained`, or `archived`).
- **Client / Brand Context (`client`, `industry`)**: Whether independent product, venture, or approved client engagement.
- **Technology Stack (`technologies`)**: Exact verified frameworks, databases, AI/telephony SDKs, and infrastructure per project.
- **External Links (`links.live`, `links.demo`, `links.github`)**: Verified public production URLs and public repository links.
- **Deep Case Study Content (`description`, `sections`)**: Factual challenge, architecture, implementation decisions, features, outcomes, and lessons learned require supporting evidence.

---

## 3. Missing Real Project Assets

Zero authentic screenshots or product videos currently exist under `public/images/projects/*/` (only `.gitkeep` folder placeholders are present). Every project currently requires:

- `public/images/projects/<slug>/thumbnail.webp` (`1200 × 900`, 4:3)
- `public/images/projects/<slug>/preview.webp` (`1200 × 900`, 4:3)
- `public/images/projects/<slug>/cover.webp` (`1920 × 1080`, 16:9)
- Optional verified desktop screenshots (`16:10`), mobile screenshots (`4:5`), architecture diagrams, and walkthrough videos (tracked in [ASSET_REQUIREMENTS.md](./ASSET_REQUIREMENTS.md)).

---

## 4. Privacy & Security Review Checklist (Before Adding Assets or Links)

Before attaching screenshots or live URLs for any of the 6 projects (especially enterprise/business tools like **StaffSphere**, **Relay**, and **AI Voice Calling Agent**), the portfolio owner must verify:

1. **PII & Customer Data Sanitization**: Remove or anonymize real employee records (`StaffSphere`), phone numbers / WhatsApp chat transcripts (`Relay`), real call logs / audio numbers (`AI Voice Calling Agent`), seller phone numbers (`Property25`), and client booking info (`Portmic`).
2. **Credential & Infrastructure Hygiene**: Confirm zero API keys, webhook secrets, staging domains, internal IPs, or admin tokens appear in browser address bars, terminal frames, or screenshots.
3. **Repository Visibility**: Only set `visibility: "public"` on repositories genuinely intended for public GitHub access.
4. **Client / Brand Approval**: Verify public disclosure permission for any third-party brand logos, client names, or live links.

## Prompt 19 review

| Project                | Public material                                           | Owner material still needed                                                                     |
| ---------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| StaffSphere            | Identity and enterprise human resources/workforce purpose | Workforce workflow, personnel data redaction, contribution, actual stack and milestones         |
| Relay                  | Identity and WhatsApp campaign/automation purpose         | Shipped flow, messaging provider scope, contribution, architecture and outcomes                 |
| Property25             | Identity and real estate marketplace purpose              | Audience and marketplace workflow, contribution, data architecture and outcomes                 |
| AI Voice Calling Agent | Identity and conversational AI/business calling purpose   | Supported voice workflow, provider scope, privacy approval, architecture and measured outcomes  |
| Portmic                | Identity and podcast services/booking purpose             | Booking workflow, service scope, personal contribution, integration and delivery evidence       |
| Oops We Did It         | Identity and technology/digital solutions brand purpose   | The specific deliverable, collaborators, contribution, technology where applicable and outcomes |

All six routes are published with `caseStudyStatus: "partial"` and `status: "unknown"`. The approved material supports a concise overview and text-led cover for each project. Role, private or team scope, release dates, product footage, approved links, verified metrics, reflections and future plans remain pending for all six. See the [evidence inventory](./PROJECT_CONTENT_EVIDENCE.md) and [owner questionnaire](./PROJECT_CONTENT_QUESTIONNAIRE.md).

## Prompt 20 consistency check

The homepage's four featured items, the Work archive, all six case studies, next/previous links and metadata still use the same registry. The approved opening summaries remain the only narrative evidence. Upcoming navigation can display a registered thumbnail or cover as soon as one is approved. All six currently have text-led endings. See the [per-project readiness matrix](./PROJECT_READINESS_MATRIX.md).
