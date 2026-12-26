# Personal Biography (`docs/PERSONAL_BIOGRAPHY.md`)

> Prompt 22 of 50 — Phase 5 (About & Experience)
> Editorial Biography Structure, Publication State Model & Content Status

---

## 1. Purpose & Creative Positioning

The Personal Biography extends the `/about` foundation established in Prompt 21 (`AboutHero`, `AboutPortraitSection`, `AboutIntroduction`, `PersonalSignature`) into a calm, editorial, chapter-based personal narrative inspired by [dennissnellenberg.com/about](https://dennissnellenberg.com/about), [studiofreight.com/info](https://studiofreight.com/info), and [instrument.com/about](https://www.instrument.com/about/).

Rather than presenting a generic developer profile or repeating resume lists, the biography communicates the person behind the work through:

- Oversized editorial chapter headings (`H3` beneath the biography `H2`, never repeating the `/about` `H1`).
- Comfortable long-form reading columns (`65ch` maximum measure) with restrained `1.75` line-height and editorial negative space.
- Six reusable asymmetric editorial layout variants (`A`–`F`), avoiding uniform bordered biography cards.
- Optional sticky desktop chapter navigation and a subtle `1.5px` Electric Blue (`#455CE9`) reading progress track when three or more approved chapters are published.
- Optional full-bleed Charcoal (`#1C1D20`) editorial statement section with WCAG-safe scroll line emphasis.
- Clean omission of unapproved chapters and missing photography so zero fake copy or placeholder shells appear publicly.

---

## 2. Section Placement on `/about`

Inside [`src/app/about/page.tsx`](../src/app/about/page.tsx):

1. `AboutHero` (`H1`: verified positioning & editorial portrait opening)
2. `AboutPortraitSection` + `AboutIntroduction` + `PersonalSignature` (Prompt 21 foundation)
3. **`BiographySection`** (Prompt 22 — mounts via `afterProfile` directly beneath the introduction; returns `null` when zero chapters are approved & published)
4. `AboutExperiencePreview` (links forward into `/experience` when experience roles are published)
5. Closing transition band (`showClosingTransition={biography.chapters.length === 0}` prevents duplicate closing CTAs when `BiographyConclusion` is active)

---

## 3. Proposed Six-Chapter Narrative Architecture

Six editorial chapters are scaffolded in the server-only registry [`src/data/biography.ts`](../src/data/biography.ts). Every chapter currently remains `publicationState: "draft"`, `published: false`, and `approvedForPublication: false` until Sumit Thakur provides and approves authentic prose via [`docs/PERSONAL_CONTENT_QUESTIONNAIRE.md`](./PERSONAL_CONTENT_QUESTIONNAIRE.md).

| #    | Chapter ID                             | Slug                           | Proposed Title (Draft Only)                        | Default Layout                      | Related Canonical Projects                   | Current State                |
| ---- | -------------------------------------- | ------------------------------ | -------------------------------------------------- | ----------------------------------- | -------------------------------------------- | ---------------------------- |
| `01` | `chapter-the-beginning`                | `the-beginning`                | _Every journey begins with curiosity._             | `text-led` (Variant A)              | —                                            | `draft` (`published: false`) |
| `02` | `chapter-learning-through-building`    | `learning-through-building`    | _Learning by shipping real systems._               | `text-left-image-right` (Variant B) | `staffsphere`, `relay`, `property25`         | `draft` (`published: false`) |
| `03` | `chapter-engineering-and-creativity`   | `engineering-and-creativity`   | _Where software structure meets visual restraint._ | `image-left-text-right` (Variant C) | —                                            | `draft` (`published: false`) |
| `04` | `chapter-intelligent-digital-products` | `intelligent-digital-products` | _Building intelligent digital products._           | `text-led` (Variant A)              | `ai-voice-calling-agent`, `relay`, `portmic` | `draft` (`published: false`) |
| `05` | `chapter-current-direction`            | `current-direction`            | _Always learning. Always building._                | `text-led` (Variant A)              | —                                            | `draft` (`published: false`) |
| `06` | `chapter-looking-ahead`                | `looking-ahead`                | _Shaping what comes next._                         | `text-led` (Variant A)              | —                                            | `draft` (`published: false`) |

An optional standalone Charcoal statement (`biographyDarkStatement` — `id: "biography-core-statement"`) is also registered in `src/data/biography.ts` with `approvedForPublication: false`.

---

## 4. Strict Zero-Fabrication & Public State Summary

- **Currently published chapters on public `/about`**: `0` (all 6 chapters are draft scaffolds awaiting owner input).
- **Currently published dark editorial statements**: `0` (`approvedForPublication: false`).
- **Currently approved editorial biography photographs**: `0` (`public/images/about/` does not exist on disk yet).
- **Public `/about` rendering behavior today**: `<BiographySection />` evaluates `biography.chapters.length === 0` and cleanly returns `null`, leaving the verified Prompt 21 About foundation crisp, uncluttered, and free of empty frames, leaked draft titles, or placeholder text.
- **Development verification surface**: `/design-system?section=biography` and `/design-system#biography-playground` (gated by `NODE_ENV !== "production"` / HTTP `404` in production) demonstrate all 6 layout variants, sticky navigation, progress tracking, dark statement illumination, missing photography fallbacks, short/empty states, and reduced-motion parity using clearly labeled non-photographic SVG geometry fixtures and fictional development chapters.

---

## 5. Missing Personal Information Required to Publish

Before flipping any chapter to `publicationState: "published"`, `published: true`, and `approvedForPublication: true`, Sumit Thakur must review and supply verified answers to the **15 Biography Questions** in [`docs/PERSONAL_CONTENT_QUESTIONNAIRE.md`](./PERSONAL_CONTENT_QUESTIONNAIRE.md) and confirm:

1. Authentic origin story and how his interest in technology began (without invented childhood details).
2. Verified build sequence and personal engineering takeaways across canonical projects (`StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It`).
3. First-person perspective on combining software architecture with creative frontend craft, AI, and automation.
4. Current learning priorities, professional focus, and optional forward-looking statement.
5. Approval (or revision) of the standalone dark editorial perspective statement.
6. Approved, privacy-reviewed, EXIF-stripped personal photography under `public/images/about/biography/` (optional — text-led chapters publish cleanly without photos).
