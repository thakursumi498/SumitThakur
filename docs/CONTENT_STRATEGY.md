# Personal Brand Content Strategy (Prompt 14)

This document governs editorial voice, factual verification standards, and finalized draft copy for **Sumit Thakur's** personal portfolio.

---

## 1. Editorial Positioning Principles

- **Core Identity**: Software Engineer & Creative Developer based in Delhi NCR, India (combining Full-Stack Development, Artificial Intelligence, Intelligent Automation, SaaS Product Engineering, and Creative Web Experiences).
- **Audience**: Recruiters, CTOs, startup founders, technology companies, freelance clients, collaborators, and investors.
- **Voice Standards**:
  - Confident, minimal, human, and technically grounded.
  - Strictly avoids student-template clichés (`"Hello, my name is..."`, `"Welcome to my portfolio"`, `"I am a passionate developer"`, `"I love coding"`).
  - Never repeats the hero designation verbatim inside the supporting introduction copy.
  - Never fabricates employment dates, years of experience, client counts, revenue figures, awards, testimonials, or unverified availability claims.

---

## 2. Homepage Section 03 — Personal Introduction Copy (Editable Draft)

Stored centrally in `src/config/homepage.ts` (`homepageIntroductionConfig`, marked `contentStatus: "draft"` so Sumit Thakur can refine wording without touching layout or animation code):

- **Primary Editorial Statement** (`<h2>`, natural responsive wrapping — no hardcoded `<br>` tags):

  > "I build digital experiences where engineering meets creativity. Turning complex ideas into intelligent, meaningful digital products."

- **Supporting Paragraph** (`<p>`, 35 words):

  > "I combine software engineering, AI, automation, and creative development to build digital products that are functional, intuitive, and thoughtfully designed. From web experiences to intelligent systems, my focus is on making technology work beautifully."

- **Primary Action CTA**:
  - Visible Label: `About me`
  - Accessible Name (WCAG 2.5.3 Label in Name): `About me — Sumit Thakur`
  - Destination: `/about` (via `TransitionLink`)

- **Optional Eyebrow Label**: `Introduction` (`showSectionLabel: false` by default to preserve Dennis Snellenberg-level editorial restraint).

---

## 3. Unconfirmed Personal Content Ledger

All unverified details remain cleanly marked as draft or intentionally omitted until supplied by Sumit Thakur:

1. Authentic studio/editorial portrait (`public/images/portraits/hero-portrait.webp` / `.avif`).
2. Confirmed live availability state (`siteConfig.contact.availabilityState` remains `"unconfigured"`, keeping hero availability hidden).
3. Verified public email address, social profile URLs (GitHub, LinkedIn, X/Twitter, Instagram), and resume PDF.
4. Verified work timelines, metrics, and case study screenshots for StaffSphere, Relay, Property25, AI Voice Calling Agent, Portmic, and Oops We Did It.

---

## 4. About Page Editorial Content Direction (Prompt 21 — Draft)

Stored centrally in `src/config/about.ts` and `src/config/profile.ts` (derived directly from `src/config/site.ts`, marked `contentStatus: "draft"` until owner sign-off):

- **About Hero Headline** (`<h1>`, distinct from homepage introduction and Dennis Snellenberg):
  > `"Engineering digital products with clarity and craft."`
- **About Personal Introduction** (`<h2>` lead + supporting `<p>`, grounded strictly in verified disciplines and Delhi NCR location):
  > `"I’m Sumit Thakur — a software engineer and creative developer building full-stack platforms, intelligent automation, and modern web products from Delhi NCR."`
  > `"My work spans full-stack architecture, interface engineering, and applied AI systems — uniting structured software design with refined visual execution so complex tools remain clear and effortless to use."`
- **Verified Identity Details**: `Location: Delhi NCR, India` · `Focus: Full-Stack, AI & Automation, SaaS`.
- **Internal Verification Ledger**: All 14 owner confirmation questions live strictly in [PERSONAL_CONTENT_QUESTIONNAIRE.md](./PERSONAL_CONTENT_QUESTIONNAIRE.md) and are never displayed publicly.

---

## 5. Personal Biography & Publication Workflow (Prompt 22)

Long-form personal storytelling is managed separately from profile headlines inside the server-only registry [`src/data/biography.ts`](../src/data/biography.ts) and governed by [`src/config/biography.ts`](../src/config/biography.ts):

- **4-State Publication Model**: Every chapter carries `publicationState: "draft" | "review" | "approved" | "published"` plus explicit `published: boolean` and `approvedForPublication: boolean` gates. Only chapters that pass all gates and contain validated public content blocks are emitted by `getPublishedBiography()`.
- **Draft Separation & Zero Leakage**: All 6 proposed chapters (`01`–`06`) and the optional Charcoal `biographyDarkStatement` currently remain `draft` / `approvedForPublication: false`. Because `src/data/biography.ts` is `import "server-only"`, zero unapproved copy or `internalVerificationNote` fields ever reach public `/about` HTML or production client bundles.
- **Voice & Truthfulness**: Write in natural, specific, understated prose (`65ch` measure) without corporate jargon, motivational clichés, fabricated childhood stories, or invented build chronology. Keep resume lists, employers, skills, and services cleanly separated into their dedicated sections (see [PERSONAL_STORYTELLING.md](./PERSONAL_STORYTELLING.md) and [BIOGRAPHY_CONTENT_INVENTORY.md](./BIOGRAPHY_CONTENT_INVENTORY.md)).
- **15 Biography Questions**: Recorded strictly internally in [PERSONAL_CONTENT_QUESTIONNAIRE.md](./PERSONAL_CONTENT_QUESTIONNAIRE.md) to gather authentic owner answers before publication.

---

## 6. Professional Experience Truthfulness & Confidentiality Policy (Prompt 23)

Professional employment history is managed centrally in server-only [`src/data/experience.ts`](../src/data/experience.ts) and governed by [`src/config/experience.ts`](../src/config/experience.ts):

- **4-State Editorial Gate**: Every organization, role, responsibility, contribution, and achievement supports `publicationState: "draft" | "review" | "approved" | "published"` alongside `contentStatus: "verified"` and `published: true`. Private `evidenceId` fields are stripped before public output.
- **No Inferred Employment**: Personal or entrepreneurial projects (`StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It`) are never automatically classified as employment or company founding. When `0` verified roles exist, `/experience` transitions cleanly to a clearly labeled `Selected projects` section (`noindex, follow`, excluded from `/sitemap.xml`).
- **Accurate Ownership & Quantitative Evidence**: Responsibilities must use truthful verbs (`Built`, `Implemented`, `Maintained`, `Contributed`, `Collaborated` — never inflating `Contributed` to `Led`). Quantitative achievements require verified `baseline`, `result`, `unit`, `period`, private `evidenceId`, and `approved: true`.
- **18 Experience Questions**: Tracked strictly internally in [PROFESSIONAL_CONTENT_QUESTIONNAIRE.md](./PROFESSIONAL_CONTENT_QUESTIONNAIRE.md) and audited in [PROFESSIONAL_CONTENT_INVENTORY.md](./PROFESSIONAL_CONTENT_INVENTORY.md).

---

## 7. Academic, Credential & Recognition Truthfulness Standards (Prompt 24)

- **Verified Academic Baseline**: Only Sumit Thakur's verified `B.Tech in Artificial Intelligence and Machine Learning` at `Guru Gobind Singh Indraprastha University` (`Batch of 2027`, `Currently pursuing`, `Delhi NCR, India`) is published across `/about`, `/experience`, `/resume`, and `Person` JSON-LD. Start dates, CGPA/grades, coursework, and prior schooling remain omitted until confirmed via [ACADEMIC_CONTENT_QUESTIONNAIRE.md](./ACADEMIC_CONTENT_QUESTIONNAIRE.md).
- **Zero Fabricated Credentials or Awards**: `src/data/credentials.ts` and `src/data/achievements.ts` hold `0` published entries until owner-approved records pass [CREDENTIAL_VERIFICATION_POLICY.md](./CREDENTIAL_VERIFICATION_POLICY.md) and [CREDENTIAL_ASSET_PRIVACY.md](./CREDENTIAL_ASSET_PRIVACY.md). Never conflate short courses with accredited certifications, never hide expired licenses, never inflate participation into awards, and never display green verified checkmarks merely because an external URL exists.

---

## Prompt 25 Update — Authentic Personal Identity & Zero-Fabrication Policy

- Personal beliefs, manifesto phrases, core values, working principles, hobbies, lifestyle photographs, ambitions, and signature statements are **never** fabricated or auto-published.
- All 13 personal branding confirmation questions live exclusively inside internal `docs/PERSONAL_CONTENT_QUESTIONNAIRE.md`; `src/data/personal.ts` remains empty/null until Sumit Thakur approves authentic copy and assets.
- Structural navigation and closing invitations (`AboutConclusion`) remain factual, neutral, and availability-safe (never claiming `"Available for work"` or invented response windows).
