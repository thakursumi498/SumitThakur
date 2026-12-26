# Credential Asset Privacy & Redaction Checklist (`docs/CREDENTIAL_ASSET_PRIVACY.md`)

> Prompt 24 of 50 — Sections 39, 59 & 103 Pre-Publication Privacy Review

---

## 1. Mandatory Pre-Upload Inspection Checklist

Before placing any certificate image (`public/images/credentials/<slug>/`) or downloadable document (`public/documents/credentials/<slug>.pdf`) into `public/`, inspect and sanitize:

- [ ] **Personal identification / registration numbers** (Aadhaar, PAN, roll numbers, university enrollment IDs, government IDs)
- [ ] **Home addresses & dates of birth**
- [ ] **Private handwritten signatures** of the owner or non-public officials
- [ ] **QR codes or URLs containing private verification tokens or personal PII**
- [ ] **PDF metadata & hidden selectable text layers** (strip author/creator metadata and flatten redacted regions so hidden text cannot be copied out of a redacted PDF)
- [ ] **EXIF / camera metadata** stripped from `.webp` / `.png` / `.jpg` image exports

---

## 2. Redaction Integrity Rules

- **Pixel-Level Redaction Only**: Never hide sensitive numbers using CSS masks or overlays on top of an unredacted public asset.
- **Label Redacted Previews**: Set `redactedPreview: true` on `CredentialImageAsset` so `CredentialViewer` transparently displays a subtle `Redacted preview` tag without altering qualification titles, issuer names, grades, or dates.
- **Keep Originals Private**: Store unredacted original certificates strictly outside the repository's `public/` directory.
- **Server-Side File Gate**: `src/lib/credentials/server.ts` verifies every referenced local image and PDF via `fs.statSync` before rendering, preventing broken download actions or stale paths.
- **Structured Data Hygiene**: `buildPersonJsonLd()` never emits `credentialId` values inside Schema.org JSON-LD.
