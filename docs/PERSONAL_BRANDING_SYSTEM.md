# Personal Branding System (Prompt 21)

This guide defines the authentic personal brand identity system established across **Sumit Thakur's** portfolio and consolidated on `/about`.

---

## 1. Core Identity & Positioning Consistency

All routes consume one canonical source of truth (`src/config/site.ts` → `src/config/profile.ts`):

- **Full Name**: `Sumit Thakur`
- **Brand Signature**: `© Code by Sumit` (swaps to `© Sumit Thakur` on desktop header hover)
- **Primary Positioning**: `Software Engineer & Creative Developer`
- **Supporting Disciplines**: `Full-Stack Developer`, `AI & Automation Developer`, `SaaS Product Developer`, `Technology Entrepreneur`
- **Verified Public Location**: `Delhi NCR, India` (concise hero form: `India`, timezone: `Asia/Kolkata`)
- **Verified Education**: `B.Tech in Artificial Intelligence and Machine Learning`, `Guru Gobind Singh Indraprastha University` (`Batch of 2027`)

### Cross-Surface Alignment Check

| Surface                           | Positioning Copy                                                                                                                    | Verified Consistency |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Homepage Hero (`/`)               | `Sumit Thakur —` · `Software Engineer & Creative Developer` · `Located in India` (`Delhi NCR, India` SR)                            | Aligned              |
| Homepage Introduction (`/`)       | Full-stack, AI, automation, creative development, digital products (draft)                                                          | Aligned              |
| About Hero (`/about`)             | `"Engineering digital products with clarity and craft."` (draft, distinct from homepage)                                            | Aligned              |
| About Introduction (`/about`)     | `Software Engineer & Creative Developer` · full-stack platforms, intelligent automation, modern web products from Delhi NCR (draft) | Aligned              |
| About Identity Details (`/about`) | `Location: Delhi NCR, India` · `Focus: Full-Stack, AI & Automation, SaaS`                                                           | Verified             |
| SEO & `Person` JSON-LD (`/about`) | `name`, `jobTitle`, `address` (`Delhi NCR, IN`), `alumniOf` (`GGSIPU`), `knowsAbout`                                                | Verified             |

---

## 2. Visual Personal Brand Markers

1. **Sculptural Electric Blue Wireframe Globe (`AboutGlobeBadge`)**: Connects `/about` visually back to the homepage hero's rotating 3D wireframe globe, translating the global-craft motif onto the Pure White editorial canvas inside a solid `#455CE9` circle.
2. **Personal Wordmark (`PersonalWordmark`)**: Subtle horizontal hairline + `Sumit Thakur` in `DM Sans` (`weight 500`, `-0.02em` tracking) + `5px` Electric Blue `#455CE9` dot. Explicitly typographic so it never misrepresents itself as handwriting.
3. **Optional Handwritten Signature Slot (`PersonalSignature`)**: Ready to accept an owner-approved standalone stroke-based SVG (`/branding/signature.svg` or inline path definitions) with authentic GSAP `stroke-dashoffset` drawing once supplied.

---

## 3. Editorial Voice & Integrity Guardrails

- **Voice**: Confident, direct, technically grounded, human, and restrained.
- **Banned Clichés**: Never publish `"passionate developer"`, `"love coding"`, `"innovative solutions"`, `"results-driven professional"`, or `"turn coffee into code"`.
- **Zero Fabrication Policy**: Never claim unconfirmed job titles, employers, years of experience, awards, availability, or personal life narratives. Missing confirmations are tracked strictly internally in [PERSONAL_CONTENT_QUESTIONNAIRE.md](./PERSONAL_CONTENT_QUESTIONNAIRE.md).

---

## 4. Long-Form Biography Narrative Alignment (Prompt 22)

- **Single Brand Source**: The editorial biography system (`src/config/biography.ts` + server-only `src/data/biography.ts`) extends the same personal brand positioning without introducing a competing profile registry or repeating resume credentials verbatim.
- **Voice Continuity**: Chapters `01–06` and the optional Charcoal statement (`biographyDarkStatement`) follow the same restrained, specific, non-cliché editorial voice documented in [PERSONAL_STORYTELLING.md](./PERSONAL_STORYTELLING.md).
- **Publication Gate**: Every proposed narrative chapter and editorial statement remains `draft` / `approvedForPublication: false` until Sumit Thakur explicitly approves personal prose and any supporting photography, ensuring brand authenticity is never compromised by invented history.
