# Credential Verification Policy (`docs/CREDENTIAL_VERIFICATION_POLICY.md`)

> Prompt 24 of 50 — Honest Verification Classification & Official Verification Link Standards

---

## 1. Five Explicit Verification States (`CredentialVerificationStatus`)

Every `ProfessionalCredential` declares an explicit verification state mapped to transparent human-readable labels in [`src/config/credentials.ts`](../src/config/credentials.ts):

| State                         | Public Label                | Authoritative Criteria                                                                                                                          |
| ----------------------------- | --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `verified`                    | _Verified with issuer_      | Checked directly against an authoritative issuer registry or verification endpoint, with optional `verificationCheckedAt` (`YYYY-MM-DD`).       |
| `verification-link-available` | _Issuer link available_     | Official HTTPS issuer verification URL is provided (`validateCredentials` enforces valid HTTPS URL), but independent check has not been logged. |
| `document-reviewed`           | _Document reviewed_         | Approved certificate PDF/image inspected internally, where no public online issuer verification registry exists.                                |
| `unverified`                  | _Pending independent check_ | Record approved by owner but not yet independently verified.                                                                                    |
| `verification-unavailable`    | _No online registry_        | Issuer does not offer an online verification portal.                                                                                            |

---

## 2. Strict Anti-Misrepresentation Guardrails

- **Never** display a green `"Verified"` checkmark solely because an external URL exists or an image was uploaded.
- **Never** create fake verification endpoints or expose private verification tokens.
- All external verification links (`Verify credential ↗`) require `https://` + `isSafeExternalUrl()`, open in a new tab with `target="_blank" rel="noopener noreferrer"`, and announce explicit `(opens in a new tab)` screen-reader context.
- Internal `evidenceReference` and `internalNote` fields are stripped before client serialization.
