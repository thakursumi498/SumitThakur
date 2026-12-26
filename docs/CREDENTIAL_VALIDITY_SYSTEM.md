# Credential Validity System (`docs/CREDENTIAL_VALIDITY_SYSTEM.md`)

> Prompt 24 of 50 — Deterministic Active, Expired, No-Expiration & Unknown Validity Evaluation

---

## 1. Deterministic Reference-Month Evaluation

Implemented in [`src/lib/credentials/getCredentialValidity.ts`](../src/lib/credentials/getCredentialValidity.ts):

- Evaluates `issueDate` and optional `expirationDate` (`YYYY-MM` or `YYYY`) against an explicit server UTC `referenceMonth` (`new Date().toISOString().slice(0, 7)` inside [`src/lib/credentials/server.ts`](../src/lib/credentials/server.ts)), preventing client/server hydration mismatches and timezone shifts.
- `validateCredentials()` fails closed if `issueDate` is in the future or if `expirationDate < issueDate`.

---

## 2. Four Explicit Validity Outcomes

| `validityType`        | Evaluation Rule                                     | Public State & Display Label                                                                                                                                     |
| --------------------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `"no-expiration"`     | Issuer explicitly states credential does not expire | `no-expiration` — _No expiration_                                                                                                                                |
| `"expires"` (active)  | `expirationDate >= referenceMonth`                  | `active` — _Valid through `<Mon YYYY>`_                                                                                                                          |
| `"expires"` (expired) | `expirationDate < referenceMonth`                   | `expired` — _Expired `<Mon YYYY>`_ (highlighted visibly in muted crimson `#9F2D2D` on light / `#F4A4A4` on dark viewer; **never hidden or presented as active**) |
| `"unknown"`           | Issuer expiration policy unspecified                | `unknown` — _Validity unspecified_ (**never labeled lifetime**)                                                                                                  |

---

## 3. Automated Test Verification

All four states and expired-before-issue rejection are verified in [`tests/credentials.test.ts`](../tests/credentials.test.ts).
