# Employment Duration & Chronology Utilities (`docs/EMPLOYMENT_DURATION_UTILITIES.md`)

> Prompt 23 of 50 — Strict Date Parsing, Inclusive Month Accounting & Concurrent Period Merging

---

## 1. Module Location & Design Philosophy

All employment date parsing, period validation, human-readable duration formatting, and concurrent experience aggregation live as pure, timezone-free utilities in [`src/lib/experience/dates.ts`](../src/lib/experience/dates.ts).

### Zero Timezone Shift & Zero Hydration Mismatch

- Never constructs `new Date("YYYY-MM")` (which shifts across local UTC offsets).
- Dates are parsed strictly via `/^([1-9]\d{3})(?:-(0[1-9]|1[0-2]))?$/` and compared lexically at matching ISO precision.
- Ongoing roles (`isCurrent: true`) are always evaluated against an **explicit** `YYYY-MM` `referenceMonth` passed from the server (`new Date().toISOString().slice(0, 7)` inside `src/lib/experience/server.ts`, with route `revalidate = 86400`), ensuring 100% deterministic server/client parity.

---

## 2. Date Precision & Fail-Closed Validation (`validatePeriod`)

| Precision | Format    | Example Display                              | Duration Derived?                              |
| --------- | --------- | -------------------------------------------- | ---------------------------------------------- |
| `"month"` | `YYYY-MM` | `Mar 2025 — Present` / `Oct 2024 — Jun 2025` | Yes (inclusive calendar months)                |
| `"year"`  | `YYYY`    | `2022 — 2023`                                | **No** (`null` — never invents missing months) |

`validatePeriod()` rejects and fails closed (`null`) on:

- Invalid reference month (must be `YYYY-MM`)
- Missing or malformed start/end dates (`"2026-00"`, `"2026-13"`, `"2025-4"`, `"2024-02-01"`, `"Dec 2025"`)
- Mismatched `datePrecision` between declaration, `startDate`, and `endDate`
- Current roles (`isCurrent: true`) specifying a contradictory `endDate`
- Historical roles (`isCurrent: false`) missing `endDate`
- Reversed ranges (`endDate < startDate`) or future start/end dates (`> referenceMonth`)

---

## 3. Documented Month Convention (`getExperienceDuration`)

**Convention**: **Inclusive calendar months** (`toMonthIndex - fromMonthIndex + 1`).

- Same-month role (`2024-12` to `2024-12`): `1 month` (period renders as `Dec 2024`, not `Dec 2024 — Dec 2024`).
- Year boundary (`2024-12` to `2025-01`): `2 months`.
- Exact year (`2024-07` to `2025-06`): `1 year`.
- Multi-year remainder (`2025-03` to `2026-06`): `1 year 4 months`.
- Year-only record (`2022` to `2023`): returns `null`.

---

## 4. Total Professional Experience Merging (`getTotalExperience`)

Total career duration is computed **only** when every condition holds:

1. `historyComplete === true` (owner explicitly confirms the career history is complete enough to total; currently `false` in `src/data/experience.ts`).
2. Every role in the registry is `contentStatus: "verified"`, `published: true`, `publicationState === undefined | "published"`, and has an explicit `employmentType` other than `"other"`.
3. `volunteer` roles are cleanly excluded from paid professional totals.
4. Every counted role has `"month"` precision (any year-only role causes total calculation to return `null` rather than guessing).

### Non-Double-Counting Algorithm

Counted month intervals `[from, to]` are sorted ascending by `from` and merged linearly via a high-water mark `coveredThrough`:

```ts
for (const { from, to } of ranges.sort((a, b) => a.from - b.from)) {
  total += Math.max(0, to - Math.max(from, coveredThrough + 1) + 1);
  coveredThrough = Math.max(coveredThrough, to);
}
```

- Nested, touching, disjoint, and concurrent overlapping roles count each calendar month **at most once**, never counting gaps between roles and never rounding short durations upward (e.g., playground `view=total` merges `2024-03..2024-12`, `2024-10..2025-06`, and `2025-03..2026-06` into exactly `2 years 4 months`).

---

## 5. Unit Test Verification

All edge cases are verified in [`tests/experience.test.ts`](../tests/experience.test.ts) (`7` date & duration test suites + `9` registry/privacy/SEO suites — `16/16` passing inside the `60/60` repository test run).
