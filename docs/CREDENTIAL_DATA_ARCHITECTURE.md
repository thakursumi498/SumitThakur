# Credential Data Architecture (`docs/CREDENTIAL_DATA_ARCHITECTURE.md`)

> Prompt 24 of 50 — Canonical Credential Registry, Types, Issuers, Selectors & Validation

---

## 1. File & Module Architecture

| File                                                                                              | Responsibility                                                                                                                                                                                                             | Boundary                                 |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| [`src/types/credential.ts`](../src/types/credential.ts)                                           | `ProfessionalCredential`, `CredentialIssuer`, `CredentialType`, `CredentialCategoryId`, `CredentialVerificationStatus`, `CredentialValidityType`, `CredentialImageAsset`, `CredentialDocumentAsset`, `PublishedCredential` | Shared Types                             |
| [`src/config/credentials.ts`](../src/config/credentials.ts)                                       | Gallery thresholds (`minimumRecords: 5`, `initialVisibleCount: 6`), zoom levels (`[1, 1.5, 2, 2.5, 3]`), type/category/verification labels                                                                                 | Shared Config                            |
| [`src/data/institutions.ts`](../src/data/institutions.ts)                                         | Reusable `credentialIssuers` (shares canonical institution/org conventions; currently `[]`)                                                                                                                                | **Server-Only (`import "server-only"`)** |
| [`src/data/credentials.ts`](../src/data/credentials.ts)                                           | Canonical `professionalCredentials` array (currently `[]` — zero fabricated certificates)                                                                                                                                  | **Server-Only (`import "server-only"`)** |
| [`src/lib/credentials/getCredentialValidity.ts`](../src/lib/credentials/getCredentialValidity.ts) | Deterministic validity evaluator against explicit server `YYYY-MM` month                                                                                                                                                   | Pure Logic                               |
| [`src/lib/credentials/validateCredential.ts`](../src/lib/credentials/validateCredential.ts)       | Fail-closed validator checking IDs, slugs, issuers, categories, dates, URLs, asset paths, and verification consistency                                                                                                     | Pure Logic                               |
| [`src/lib/credentials/getCredentials.ts`](../src/lib/credentials/getCredentials.ts)               | Strict allowlist selector (`getPublishedCredentials`, `getFeaturedCredentials`, `getCredentialById`, `getCredentialsByCategory`, `getCredentialCategoryCounts`)                                                            | Pure Logic                               |
| [`src/lib/credentials/server.ts`](../src/lib/credentials/server.ts)                               | Server entrypoint with `fs.statSync` checks against `public/` and `devSpecimen` stripping                                                                                                                                  | **Server-Only (`import "server-only"`)** |

---

## 2. Credential Type Classification (Section 25)

Eight distinct types prevent conflating course completions or attendance badges with accredited certifications or licenses:

- `professional-certification` (_Professional Certification_)
- `course-completion` (_Course Completion_)
- `training-certificate` (_Training Certificate_)
- `digital-badge` (_Digital Badge_)
- `participation-certificate` (_Participation Certificate_)
- `assessment-credential` (_Assessment Credential_)
- `professional-license` (_Professional License_)
- `other` (_Verified Credential_)

---

## 3. Dynamic Categories & Strict Sanitization

- `getCredentialCategoryCounts()` derives category pills exclusively from published credentials—never emitting empty categories.
- `getPublishedCredentials()` sorts deterministically by `issueDate` descending → `displayOrder` ascending → `id`, and strips `evidenceReference` and `internalNote` before serialization.
- `buildPersonJsonLd()` (`src/lib/seo/about.ts`) maps published credentials to Schema.org `EducationalOccupationalCredential` (`name`, `credentialCategory`, `recognizedBy`) without exposing private `credentialId` strings.
