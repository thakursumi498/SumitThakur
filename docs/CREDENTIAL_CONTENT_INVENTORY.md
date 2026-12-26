# Credential Content Inventory (`docs/CREDENTIAL_CONTENT_INVENTORY.md`)

> Prompt 24 of 50 — Section 3 Internal Credentials & Issuers Inventory
> **STRICTLY INTERNAL**: Never expose private evidence references, unapproved drafts, or unredacted original certificates.

---

## 1. Current Repository Credential Inventory

| Record ID             | Title                                        | Issuer                                                          | Credential Type            | Issue / Expiration | Verification Status | Assets on Disk                                                                          | Publication Approval                      | Missing Information                                                                                                        |
| --------------------- | -------------------------------------------- | --------------------------------------------------------------- | -------------------------- | ------------------ | ------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| _(None verified yet)_ | `0` credentials in `src/data/credentials.ts` | `0` issuers in `src/data/institutions.ts` (`credentialIssuers`) | Pending owner confirmation | Pending            | Pending             | `0` files (`public/images/credentials/` & `public/documents/credentials/` do not exist) | **Not Approved (`0` public credentials)** | Owner responses to all 15 questions in [`docs/CREDENTIAL_CONTENT_QUESTIONNAIRE.md`](./CREDENTIAL_CONTENT_QUESTIONNAIRE.md) |

---

## 2. Public Rendering & Zero-Fabrication Verification

- **Public `/about`**: `<CertificationsSection credentials={[]} />` returns `null` (zero empty gallery shells, zero placeholder certificates, zero fake issuer logos).
- **Person JSON-LD**: `hasCredential` is cleanly omitted until verified credentials are published.
- **Dev Playground (`/design-system?section=credentials`)**: Strictly gated behind `NODE_ENV === "development"` (HTTP `404` in production) and uses explicitly labeled geometric `NON-AUTHENTIC FIXTURE` SVG previews (`devSpecimen: true`, stripped in `server.ts`).
