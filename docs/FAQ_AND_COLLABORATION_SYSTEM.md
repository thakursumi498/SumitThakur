# FAQ System, Collaboration Opportunities & Inquiry Context Contract (Prompt 30)

## 1. Editorial FAQ Architecture (`src/components/services/faq/ServiceFAQSection.tsx`)

- **Anchor & Layout**: Integrated inside `/services#faq` with a 35:65 asymmetric Pure White editorial layout (`FREQUENTLY ASKED QUESTIONS` / `"A few things you might want to know."` + direct `/contact?source=faq` link on the left; controls + accordion on the right).
- **Canonical Server-Only Registry (`src/data/faq.ts`)**: `8` candidate FAQ items spanning General, Services, Technical, Process, Collaboration, and Delivery — all strictly `publicationStatus: "pending-approval"` so `0` unapproved answers or commercial policies render publicly.
- **Structured Answer Model (`src/types/faq.ts`)**: Exhaustive 8-variant `FAQAnswerBlock` union (`paragraph`, `unordered-list`, `ordered-list`, `internal-link`, `external-link`, `related-service`, `related-project`, `related-process-stage`) rendered cleanly as semantic React elements — **zero `dangerouslySetInnerHTML`**.
- **WAI-ARIA Accordion & Focus Restoration**:
  - Configurable `mode`: defaults to `"multiple"` (visitors can compare answers), also supports `"single"`.
  - Heading (`<h3>`/`<h4>`) wraps strictly a single native `<button type="button" aria-expanded aria-controls>` with circular `+`/`−` `FAQToggleIcon` (`0.3s` vertical stroke transition, Electric Blue `#455CE9` expanded state).
  - **Focus Restoration (Section 27)**: When collapsing an answer that currently contains `document.activeElement`, focus returns cleanly to its question `<button>` before setting `panel.inert = true` and `visibility: hidden`.
  - GSAP measured height expand (`0.45s`) & collapse (`0.35s`) with `gsap.killTweensOf` rapid-click safety and `portfolio:layout-settled` refresh event.
- **Threshold-Gated Controls**:
  - **Category Filter (`FAQCategoryFilter`)**: Activates automatically when `>= 6` published questions exist across `>= 2` non-empty categories (`aria-pressed` toggle pills with dynamic counts).
  - **Local Search (`FAQSearch`)**: Activates automatically when `>= 12` published questions exist; normalizes whitespace/case, searches question/answer/keywords/category label (never `privateNotes`), supports `Escape` clear, announces counts via `role="status" aria-live="polite"`, and shows `FAQEmptyState` with reset + `"Ask me directly"` -> `/contact?source=faq`.
  - **Deep Linking**: Entering `/services#faq-<slug>` clears incompatible category/search filters, expands the matching question, and smoothly scrolls into view.
- **SEO & Structured Data Decision (Section 77)**: `faqConfig.structuredData.emitFaqPageSchema = false`. Personal portfolios generally do not qualify for Google FAQ rich results; FAQ answers remain cleanly server-rendered semantic HTML without unnecessary `FAQPage` JSON-LD noise.

## 2. Collaboration Opportunities, Engagement Models & Suitability (`src/components/services/collaboration/CollaborationSection.tsx`)

- **Registry (`src/data/collaboration.ts`)**: Server-only registries for `collaborationOpportunitiesRegistry`, `engagementModelsRegistry`, and `projectSuitabilityRegistry`, all currently `publicationStatus: "pending-approval"`.
- **Editorial Layout**: 4-column numbered rows (`01` / Title / Summary & Description / Contextual `/contact?type=...` arrow link) avoiding generic pricing cards, followed optionally by Off-White `EngagementModels` and Pure White `ProjectSuitability` — omitted cleanly whenever `0` records are published.

## 3. Validated `ContactInquiryContext` Contract for Phase 7 (`src/lib/contact/inquiryContext.ts`)

Safe public inquiry link builder and strict server-side parser powering `/contact`:

- Allowed public query keys: `service` (published service slug), `type` (`service | collaboration | professional-opportunity | general`), `source` (`homepage | skills | services | about | work | faq`), `project` (published project slug), `capability` (published capability ID).
- **Security & Privacy Guarantees**: Never encodes emails, private messages, or PII; `parseContactInquiryContext()` validates every parameter strictly against lowercase kebab-case regex and **published** registries, returning `null` for invalid, draft, or injected query values.
- **Phase 7 Handoff**: `src/app/contact/page.tsx` already parses and validates `ContactInquiryContext` on the server (`data-validated-contact-inquiry`). Prompt 31+ (Contact Page & Form) can directly pre-select the inquiry subject/category field from this validated server object without adding any new context provider.

## 4. Skills-to-Services Discovery (`src/lib/relationships/skillsServices.ts`)

- Bidirectional canonical selectors (`getPublishedServicesForTechnology`, `getPublishedServicesForCapability`, `getPublishedTechnologiesForService`, `getPublishedProjectsForService`) wired into `src/app/skills/page.tsx` -> `SkillsPage` -> `EngineeringCapabilitiesSection`.
- `ServicesContactTransition` now supports the optional canonical portrait (`getApprovedPortrait`, currently `null` -> omitted) and centralized availability (`personalProfile.availability`, currently `hidden` -> omitted) with zero stock photography or contradictory availability text.
