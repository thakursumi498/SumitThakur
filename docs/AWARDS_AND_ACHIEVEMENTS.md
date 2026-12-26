# Awards, Recognition & Competition Achievements (`docs/AWARDS_AND_ACHIEVEMENTS.md`)

> Prompt 24 of 50 — Sections 63–70, 97 Editorial Recognition System & Internal Questionnaire

---

## 1. Architecture & Honest Classification

Implemented in [`src/types/achievement.ts`](../src/types/achievement.ts), server-only [`src/data/achievements.ts`](../src/data/achievements.ts), [`src/lib/achievements/validateAchievement.ts`](../src/lib/achievements/validateAchievement.ts), [`src/lib/achievements/getAchievements.ts`](../src/lib/achievements/getAchievements.ts), [`src/lib/achievements/server.ts`](../src/lib/achievements/server.ts), and [`src/components/achievements/AwardsSection.tsx`](../src/components/achievements/AwardsSection.tsx):

- **Strict Classification**: Distinguishes `professional-award`, `academic-award`, `hackathon-award`, `competition-placement`, `scholarship`, `recognition`, `project-milestone`, and `participation`—never presenting participation as winning or course completion as an award.
- **Competition Placements**: Explicitly separates `winner`, `runner-up`, `finalist`, `participant`, and `other`, plus optional `teamName` and `teamContribution` so team awards are never implied as solo achievements.
- **Editorial Visual Design**: `35% / 65%` desktop split (`RECOGNITION` eyebrow, `Milestones worth remembering.` heading constrained to `clamp(2rem, 3.3vw, 3.6rem)` so words never break mid-syllable or orphan punctuation, `2025 / FINALIST` pinned to top via `align-self: start; align-content: flex-start`, semantic links strictly when an official HTTPS `evidenceUrl` exists, non-clickable rows otherwise, optional canonical project references).
- **Current Inventory**: `0` verified published awards in `src/data/achievements.ts` (`AwardsSection` returns `null` publicly on `/about`; `Person.award` omitted cleanly from JSON-LD).

---

## 2. Internal Awards & Achievements Questionnaire (Prompt 24 Section 97 — Do Not Publish)

For each award or competition recognition **Sumit Thakur** wishes to publish, confirm:

1. **Official title**: _Pending_
2. **Issuing organization**: _Pending_
3. **Event name** (if hackathon/competition): _Pending_
4. **Date** (`YYYY-MM` or `YYYY`): _Pending_
5. **Award category** (`professional-award | academic-award | hackathon-award | competition-placement | scholarship | recognition | project-milestone | participation`): _Pending_
6. **Individual or team recognition** (including team name if applicable): _Pending_
7. **Verified placement** (`winner | runner-up | finalist | participant | other`): _Pending_
8. **Specific contribution**: _Pending_
9. **Associated canonical project** (`StaffSphere`, `Relay`, `Property25`, `AI Voice Calling Agent`, `Portmic`, `Oops We Did It`, if applicable): _Pending_
10. **Official evidence URL** (`https://`): _Pending_
11. **Approved photographs** (privacy-cleared for identifiable teammates): _Pending_
12. **Approved award certificate** (privacy-reviewed): _Pending_
13. **Verified quantitative results** (if applicable, with evidence): _Pending_
14. **Publication approval**: _Pending_
15. **Confidentiality restrictions**: _Pending_
