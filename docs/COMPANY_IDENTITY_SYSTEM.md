# Company Identity System (`docs/COMPANY_IDENTITY_SYSTEM.md`)

> Prompt 23 of 50 — Reusable Organization Profiles, Verified Local Logos, Neutral Monogram Fallback & External Link Hygiene

---

## 1. Reusable Organization Registry

Organizations are declared once inside `organizations` in [`src/data/experience.ts`](../src/data/experience.ts) (`ExperienceOrganization`) and linked from roles via `organizationId`:

- Multiple roles at the same employer (e.g., promotion from `Engineering Intern` to `Platform Engineer`) reference the same organization ID without duplicating names, logos, websites, or descriptions.
- An organization cannot render unless `contentStatus: "verified"`, `published: true`, and `publicationState` is either omitted or `"published"`.

---

## 2. Logo Asset Standards & Server Existence Gate

Target directory when verified logos are supplied:

```text
public/
  images/
    companies/
      [organization-slug]/
        logo.svg
        logo-light.svg   # optional
        logo-dark.svg    # optional
```

### Strict Validation & Security Rules

- **Path Pattern**: `validateExperience()` allows only `^/images/companies/<org-id>/[a-z0-9-]+\.(svg|webp|png)$` with `approved: true`, positive integer `width`/`height`, and non-empty descriptive `alt` text.
- **Filesystem Verification**: `src/lib/experience/server.ts` verifies every referenced local logo physically exists under `public/` via `fs.statSync` AND strips any `devSpecimen` logo flag before returning public data.
- **Proportions & Restraint**: Logos render via `next/image` inside `.experience-logo` (`height: clamp(2.875rem, 4.5vw, 4rem)`, `width: auto`, `max-width: 24%`, `object-fit: contain`)—never forced into circles, never distorted, never recoloured without permission, and never hovered with a misleading `View` project cursor.
- **Current Asset Status**: `public/images/companies/` does not exist yet (`0` approved company logos on disk; zero fake logo files created).

---

## 3. Neutral Typographic Monogram Fallback

When an approved logo is unavailable:

- `CompanyLogo` in [`src/components/experience/ExperienceTimeline.tsx`](../src/components/experience/ExperienceTimeline.tsx) renders `<span className="experience-monogram" aria-hidden="true">{company.initials}</span>` — a subtle `40–52px` neutral Off-White (`#F1F1F1`) square framed by a `1px` hairline border (`#D8D8D8`) showing `DM Sans` initials derived deterministically from the organization's significant words (ignoring stop-words `for`, `and`, `of`, `the`).
- Marked `aria-hidden="true"` and styled strictly as typography so it never masquerades as an official trademarked company logo or adds noisy screen-reader redundancy before the company name.

---

## 4. Company Website Links & Accessibility

- External organization URLs must pass `website.startsWith("https://") && isSafeExternalUrl(website)` (blocking `javascript:`, `http:`, credentialed URLs, etc.).
- Rendered with native anchor semantics inside `CursorTarget mode="external"`:
  ```tsx
  <a className="ds-link-underline" href={website} target="_blank" rel="noopener noreferrer">
    {name}
    <ArrowUpRight aria-hidden="true" size={18} />
    <span className="sr-only"> (opens in a new tab)</span>
  </a>
  ```
- Optional concise `industry` and `description` appear below the company name only when explicitly approved—never inventing company size, funding, revenue, or endorsement.
