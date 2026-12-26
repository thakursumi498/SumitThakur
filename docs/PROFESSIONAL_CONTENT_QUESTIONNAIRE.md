# Professional Experience Content Questionnaire (Internal Only)

> **INTERNAL DEVELOPMENT DOCUMENT — DO NOT DISPLAY ON PUBLIC `/experience`, `/about`, OR ANY PUBLIC ROUTE.**
>
> Prompt 23 Section 80 — All 18 questions below require verified confirmation from **Sumit Thakur** before publishing any organization, employment role, duration statistic, company logo, achievement, or resume link. Zero answers have been fabricated.

---

## Owner Confirmation Questions (Prompt 23 Section 80)

1. **Which organizations have you worked with?**
   - _Notes_: Include official legal/display name for each verified employer, internship host, client engagement, or registered venture. Do not include organizations under NDA without approval.
   - _Owner response_: _Pending_

2. **What was your official role at each organization?**
   - _Notes_: Exact official job title (do not inflate intern or junior titles). If you held multiple titles at one organization, list each separately so they group cleanly under one `organizationId`.
   - _Owner response_: _Pending_

3. **What was your employment type?**
   - _Supported verified values_: `full-time`, `part-time`, `internship`, `contract`, `freelance`, `self-employed`, `apprenticeship`, `volunteer`, `other` (omit if uncertain).
   - _Owner response_: _Pending_

4. **When did each role begin?**
   - _Preferred format_: `YYYY-MM` (month precision) or `YYYY` (year precision — never guess missing months).
   - _Owner response_: _Pending_

5. **When did each role end?**
   - _Preferred format_: `YYYY-MM` or `YYYY` for completed roles; leave blank strictly for verified ongoing roles.
   - _Owner response_: _Pending_

6. **Which roles are currently ongoing?**
   - _Notes_: Determines `isCurrent: true`, `Present` date display, subtle `• Current role` indicator, and Schema.org `Person.worksFor` (strictly ongoing employers only). Separate from availability-for-work.
   - _Owner response_: _Pending_

7. **Was the role remote, hybrid, or on-site?**
   - _Supported values_: `remote`, `hybrid`, `on-site` + optional approved city/country (never private street addresses).
   - _Owner response_: _Pending_

8. **What were your primary responsibilities?**
   - _Notes_: 3–6 concise, action-oriented statements with accurate ownership verbs (`Built`, `Implemented`, `Maintained`, `Collaborated`, `Contributed` — do not replace `Contributed` with `Led`).
   - _Owner response_: _Pending_

9. **Which products or systems did you contribute to?**
   - _Notes_: Exclude confidential internal codenames or unreleased products unless explicitly cleared for public disclosure.
   - _Owner response_: _Pending_

10. **Which technologies did you actually use?**
    - _Notes_: Map strictly to technologies genuinely used during each specific role (validated against `src/config/technologies.ts`).
    - _Owner response_: _Pending_

11. **Which technical contributions can be published?**
    - _Notes_: Meaningful engineering work beyond routine tasks (`title`, `summary`, optional `technicalContext` and `verifiedOutcome`), cleared of proprietary implementation secrets.
    - _Owner response_: _Pending_

12. **Which achievements can be verified?**
    - _Notes_: Feature launches, documented process/performance wins, or recognition supported by private owner evidence (`evidenceId` stored internally and stripped from public payloads).
    - _Owner response_: _Pending_

13. **Which metrics may be disclosed publicly?**
    - _Notes_: Any quantitative achievement requires `metric`, `unit`, `baseline`, `result`, `period`, private `evidenceId`, and explicit `approved: true` clearance. Omit unverified percentages.
    - _Owner response_: _Pending_

14. **Which company logos are approved for use?**
    - _Target path_: `public/images/companies/<organization-slug>/logo.svg` (or `.webp`/`.png` with transparency). Confirm permission to display each mark; unapproved logos fall back cleanly to neutral typography/monogram.
    - _Owner response_: _Pending_

15. **Which company websites should be linked?**
    - _Requirement_: Official public `https://` URLs only (opens in new tab with `rel="noopener noreferrer"`).
    - _Owner response_: _Pending_

16. **Which project associations are accurate?**
    - _Canonical published projects_: `StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It`. Explicitly confirm if any belong to an employer role versus independent personal/entrepreneurial work.
    - _Owner response_: _Pending_

17. **Are there confidentiality restrictions?**
    - _Check_: NDAs, non-disclosable client names, proprietary internal dashboards, unreleased features, or restricted metrics requiring summarized phrasing.
    - _Owner response_: _Pending_

18. **Which resume contains the approved professional history?**
    - _Target_: `public/documents/<approved-resume>.pdf` or approved public URL + confirmation that role dates/titles match the portfolio (`professionalHistoryComplete` confirmation for optional total experience calculation).
    - _Owner response_: _Pending_
