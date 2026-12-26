# Personal Profile Data Model & Privacy Controls (Prompt 21)

This document defines the canonical profile data architecture in `src/types/profile.ts`, `src/config/profile.ts`, `src/config/about.ts`, and `src/lib/seo/about.ts`.

---

## 1. Single Source of Truth

`personalProfile` (`src/config/profile.ts`) derives directly from `siteConfig` (`src/config/site.ts`) rather than maintaining a second copy of personal details:

- **Derived Verified Fields**: `fullName`, `displayName`, `firstName`, `lastName`, `brandSignature`, `professionalTitle`, `professionalPositioning`, `location`, `education`, `socialLinks`, `publicContactInformation`, and `resume`.
- **About Presentation & Motion Config (`src/config/about.ts`)**: Stores layout, draft editorial copy (`contentStatus: "draft"`), globe badge dimensions, action labels, SEO metadata text, and GSAP motion timings cleanly separated from verified personal identity records.

---

## 2. Publication Approval & Privacy Gates

All public UI components and SEO builders consume guarded selector functions in `src/config/profile.ts` (covered by automated tests in `tests/about.test.ts`):

| Selector                         | Behavior                                                                                                                                  | Privacy / Accuracy Guarantee                                                                                                                                                   |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `getApprovedPortrait()`          | Returns `PortraitAsset` only if `src` is non-empty **and** `approvedForPublication === true`.                                             | Currently returns `null`; prevents unapproved or missing portraits from leaking onto `/about` or Open Graph tags.                                                              |
| `getApprovedSignatureAsset()`    | Returns `SignatureAsset` only if `enabled`, `approvedForPublication === true`, and required path/src data exists.                         | Currently returns `null`; falls back honestly to `PersonalWordmark`.                                                                                                           |
| `getPublicIdentityDetails()`     | Emits only `status === "verified"` non-empty fields (`Location`, `Focus`, plus `Availability`/`Languages` only when explicitly verified). | Currently emits strictly `Location: Delhi NCR, India` and `Focus: Full-Stack, AI & Automation, SaaS`. Never exposes street address, age, DOB, phone, or inferred availability. |
| `getVerifiedPublicSocials()`     | Filters `siteConfig.socials` strictly to `status === "verified"` with `https://` URLs.                                                    | Currently returns `[]`; prevents broken or guessed profile URLs in UI and JSON-LD `sameAs`.                                                                                    |
| `getVerifiedResumeDestination()` | Returns download/external/route destination only when `approvedForPublicAction === true`.                                                 | Currently returns `null`; prevents broken `"Download resume"` buttons pointing to nonexistent PDFs.                                                                            |

---

## 3. Verified `Person` Structured Data (`src/lib/seo/about.ts`)

`buildPersonJsonLd()` outputs a single Schema.org `Person` JSON-LD script on `/about` (serialized with HTML-safe `serializeJsonLd()`):

- **Included (Verified)**: `@type: "Person"`, `name`, `url` (`canonical /about`), `jobTitle`, `description`, `knowsAbout`, `address` (`addressLocality: "Delhi NCR"`, `addressCountry: "IN"`), `alumniOf` (`Guru Gobind Singh Indraprastha University`).
- **Omitted Until Verified**: `image` (awaits approved portrait), `sameAs` (awaits verified social URLs), `worksFor` (awaits confirmed ongoing employment), `hasOccupation` (awaits confirmed published roles), `email`/`telephone` (private/unverified).
- **Unified `/about` & `/experience` Entity (Prompt 23)**: `src/lib/seo/experience.ts` (`buildExperiencePersonJsonLd`) delegates directly to `buildPersonJsonLd(personalProfile, history.roles)` so both `/about` and `/experience` emit one consistent Schema.org `Person` graph—never emitting `JobPosting` and populating `worksFor` **strictly** for verified `isCurrent === true` employers (never former employers). See [PROFESSIONAL_EXPERIENCE_DATA.md](./PROFESSIONAL_EXPERIENCE_DATA.md).
- **Academic & Credential Enrichment (Prompt 24)**: `buildPersonJsonLd()` accepts canonical `{ education, credentials, awards }` from `src/lib/{education,credentials,achievements}/server.ts`, deriving `alumniOf` (`CollegeOrUniversity` / `EducationalOrganization`), optional `hasCredential` (`EducationalOccupationalCredential`, strictly excluding private `credentialId` values), and optional `award` strings without creating duplicate `Person` entities. See [EDUCATION_DATA_ARCHITECTURE.md](./EDUCATION_DATA_ARCHITECTURE.md) and [CREDENTIAL_DATA_ARCHITECTURE.md](./CREDENTIAL_DATA_ARCHITECTURE.md).

---

## Prompt 25 Extension — Centralized Personal Identity Registry

- Extended the canonical profile system with `src/types/personal.ts`, `src/config/personal.ts`, server-only `src/data/personal.ts`, and `src/lib/personal/{validatePersonalContent,getPublishedPersonalContent,server}.ts`.
- Enforces the 4-stage editorial approval lifecycle (`draft`, `owner-review`, `approved`, `published`), rejects `devSpecimen` records in production, strips `reviewNote` & `privacyNotes`, and reads availability strictly from `personalProfile.availability` (currently `"unconfigured"` → `"hidden"`). See `docs/PERSONAL_IDENTITY_ARCHITECTURE.md`.
