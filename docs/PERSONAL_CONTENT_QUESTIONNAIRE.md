# Personal Branding Content Questionnaire (Internal Only)

> **INTERNAL DEVELOPMENT DOCUMENT — DO NOT DISPLAY ON PUBLIC `/about` OR ANY PUBLIC ROUTE.**
>
> All unanswered questions below require confirmation from **Sumit Thakur** before replacing draft personal copy, supplying personal photography/signature assets, or enabling optional profile fields (availability, resume PDF, verified social links). Zero answers have been fabricated.

---

## Owner Confirmation Questions (Prompt 21 Section 60)

1. **How would you describe your professional identity?**
   - _Current verified baseline (`siteConfig`)_: Software Engineer & Creative Developer (Full-Stack, AI & Automation, SaaS Product Development, Technology Entrepreneurship).
   - _Owner confirmation_: _Pending_

2. **Which professional title do you prefer?**
   - _Current verified baseline_: `Software Engineer & Creative Developer`.
   - _Owner confirmation_: _Pending_

3. **What type of work do you most enjoy?**
   - _Owner confirmation_: _Pending_

4. **Which areas of software engineering interest you?**
   - _Current verified baseline_: Full-Stack Engineering, AI & Automation, SaaS Architecture, Creative Web Development.
   - _Owner confirmation_: _Pending_

5. **What motivates you to build digital products?**
   - _Owner confirmation_: _Pending_

6. **How do you approach design and engineering?**
   - _Owner confirmation_: _Pending_

7. **Which personal statement feels authentic to you?**
   - _Current editable draft headline on `/about`_: `"Engineering digital products with clarity and craft."`
   - _Current editable draft introduction_: `"I’m Sumit Thakur — a software engineer and creative developer building full-stack platforms, intelligent automation, and modern web products from Delhi NCR."`
   - _Owner approval / revision_: _Pending_

8. **Which portrait should be used?**
   - _Target path_: `public/images/about/portrait.webp` (`4:5` or `3:4`, min `1600×2000px`).
   - _Owner selection & publication approval_: _Pending_

9. **Do you prefer colour or monochrome photography?**
   - _Supported config options_: `"natural"`, `"desaturated"`, `"monochrome"` (`PortraitAsset.treatment`).
   - _Owner preference_: _Pending_

10. **Do you have an approved personal wordmark or signature?**
    - _Target path_: `public/branding/signature.svg` (standalone stroke-based SVG preferred; never from private/legal documents) or confirm keeping the `DM Sans` `PersonalWordmark`.
    - _Owner selection & approval_: _Pending_

11. **Which location may be displayed publicly?**
    - _Current verified baseline_: `Delhi NCR, India` (hero short display: `India`). Private residential street addresses are strictly prohibited.
    - _Owner confirmation_: _Pending_

12. **Are you currently open to professional opportunities?**
    - _Current state_: `"unconfigured"` (hidden publicly until confirmed — never inferred).
    - _Owner confirmation (available for roles / freelance / collaborations / unavailable)_: _Pending_

13. **Which resume should be linked?**
    - _Target path_: `public/documents/<approved-resume>.pdf` or confirmed public resume URL / `/resume` route approval.
    - _Owner approval_: _Pending_

14. **Which social profiles are approved for publication?**
    - _Pending verified HTTPS URLs_: GitHub, LinkedIn, X (Twitter), Instagram, public contact email.
    - _Owner confirmation_: _Pending_

---

## Personal Biography Questionnaire (Prompt 22 Section 48 — Internal Only)

> **STRICTLY INTERNAL — DO NOT DISPLAY ON PUBLIC `/about` OR ANY PUBLIC ROUTE.**
> All 6 proposed biography chapters in `src/data/biography.ts` and `biographyDarkStatement` remain `publicationState: "draft"` / `approvedForPublication: false` until Sumit Thakur provides verified answers below. Zero answers have been invented.

1. **What first interested you in technology?**
   - _Target chapter_: Chapter `01` (`the-beginning`)
   - _Owner response_: _Pending_

2. **When did you begin learning software development?**
   - _Target chapter_: Chapter `01` (`the-beginning`)
   - _Owner response_: _Pending_

3. **What were your earliest meaningful projects?**
   - _Target chapter_: Chapter `02` (`learning-through-building`)
   - _Owner response_: _Pending_

4. **Which experiences changed how you approach engineering?**
   - _Target chapter_: Chapter `02` (`learning-through-building`)
   - _Owner response_: _Pending_

5. **What technical challenges helped you grow?**
   - _Target chapter_: Chapter `02` (`learning-through-building`)
   - _Owner response_: _Pending_

6. **How did you become interested in creative development?**
   - _Target chapter_: Chapter `03` (`engineering-and-creativity`)
   - _Owner response_: _Pending_

7. **What attracts you to AI and automation, if applicable?**
   - _Target chapter_: Chapter `04` (`intelligent-digital-products`)
   - _Owner response_: _Pending_

8. **Which projects best represent your professional evolution?**
   - _Canonical candidates_: `StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It` (do not assume build order without owner confirmation)
   - _Target chapters_: Chapters `02` & `04` (`relatedProjectIds`)
   - _Owner response_: _Pending_

9. **What kind of digital products do you enjoy building?**
   - _Target chapter_: Chapter `04` (`intelligent-digital-products`)
   - _Owner response_: _Pending_

10. **How do you balance design and engineering?**
    - _Target chapter_: Chapter `03` (`engineering-and-creativity`) & optional `biographyDarkStatement`
    - _Owner response_: _Pending_

11. **What are you currently learning?**
    - _Target chapter_: Chapter `05` (`current-direction`)
    - _Owner response_: _Pending_

12. **What are your professional priorities?**
    - _Target chapter_: Chapter `05` (`current-direction`)
    - _Owner response_: _Pending_

13. **What kind of work would you like to pursue?**
    - _Target chapters_: Chapters `05` (`current-direction`) & `06` (`looking-ahead`)
    - _Owner response_: _Pending_

14. **Which personal experiences are you comfortable publishing?**
    - _Scope gate_: Determines which chapters move to `publicationState: "published"` and whether optional Chapter `06` is included or omitted.
    - _Owner response_: _Pending_

15. **Which photographs may be used publicly?**
    - _Target directory_: `public/images/about/biography/` (must pass EXIF removal & privacy checklist in `docs/EDITORIAL_PHOTOGRAPHY.md`)
    - _Owner response_: _Pending_

---

## Personal Philosophy, Core Values, Beyond Coding & Future Direction Questionnaire (Prompt 25 Section 71 — Internal Only)

> **STRICTLY INTERNAL — DO NOT DISPLAY ON PUBLIC `/about` OR ANY PUBLIC ROUTE.**
> All personal philosophy, manifesto, core values, working principles, personality/Beyond Coding, lifestyle photography, future direction, and signature statement slots remain unpublished (`null` / `[]` in `src/data/personal.ts`) until Sumit Thakur confirms authentic responses below. Zero answers have been invented.

1. **What motivates you to build digital products?**
   - _Target section_: `PersonalPhilosophySection` (`#philosophy`)
   - _Owner response_: _Pending_

2. **What matters most to you when working on a project?**
   - _Target section_: `CoreValuesSection` (`#values`)
   - _Owner response_: _Pending_

3. **What principles guide your engineering decisions?**
   - _Target section_: `EngineeringPhilosophy` & `WorkingPrinciples` (`#philosophy`, `#values`)
   - _Owner response_: _Pending_

4. **How do you approach difficult technical problems?**
   - _Target section_: `ProblemSolvingPhilosophy` (`#philosophy`)
   - _Owner response_: _Pending_

5. **What role does creativity play in your work?**
   - _Target section_: `CreativePhilosophy` (`#philosophy`)
   - _Owner response_: _Pending_

6. **What do you enjoy learning?**
   - _Target section_: `PersonalIdentitySection` / `FutureDirectionSection`
   - _Owner response_: _Pending_

7. **What interests do you have outside coding?**
   - _Target section_: `BeyondCodingSection` (`#beyond-coding`, `personalInterestRecords`)
   - _Owner response_: _Pending_

8. **Which personal photographs may be published?**
   - _Target directory_: `public/images/about/lifestyle/` & `public/images/about/interests/` (must pass EXIF removal & privacy review in `docs/BEYOND_CODING_AND_LIFESTYLE.md`)
   - _Owner selection & approval_: _Pending_

9. **What are your professional ambitions?**
   - _Target section_: `FutureDirectionSection` & `PersonalAmbitions` (`#future`)
   - _Owner response_: _Pending_

10. **What types of collaboration interest you?**
    - _Target section_: `FutureDirectionSection` & `AboutConclusion` availability configuration (`#connect`)
    - _Owner response_: _Pending_

11. **What personal details should remain private?**
    - _Scope gate_: Explicit exclusion boundary recorded privately prior to any copy publication.
    - _Owner confirmation_: _Pending_

12. **What statement best represents your personal identity?**
    - _Target section_: `SignatureStatement` (`#signature-statement`)
    - _Owner response_: _Pending_

13. **Which draft headlines feel authentic to you?**
    - _Candidates to review_: About hero (`"Engineering digital products with clarity and craft."`), About conclusion (`"Let’s build something meaningful."`), Philosophy/Values/Future headlines.
    - _Owner selection / revision_: _Pending_

---

## Phase 5 Verification Dependency Ledger (Prompts 21–25)

- **Prompt 21**: Approved portrait (`public/images/about/portrait.webp`), optional stroke signature SVG (`public/branding/signature.svg`), verified social URLs & availability status.
- **Prompt 22**: Owner responses to the 15 Biography Questions & approved biography photos (`public/images/about/biography/`).
- **Prompt 23**: Verified employment, internship, freelance, or venture roles & company logos (`docs/PROFESSIONAL_CONTENT_QUESTIONNAIRE.md`).
- **Prompt 24**: Optional GGSIPU details (`docs/ACADEMIC_CONTENT_QUESTIONNAIRE.md`) and verified certifications/awards/milestones (`docs/CREDENTIAL_CONTENT_QUESTIONNAIRE.md`).
- **Prompt 25**: Approved personal philosophy, core values, working principles, personal interests, lifestyle photos & future direction (13 questions above).
