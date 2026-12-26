# Education Section Design (`docs/EDUCATION_SECTION_DESIGN.md`)

> Prompt 24 of 50 — Phase 5 (About & Experience)
> Editorial Education Layout, Adaptive Single vs. Multi-Record Timeline & Visual Discipline

---

## 1. Creative Direction

The Education section extends the Pure White (`#FFFFFF`) `/about` editorial canvas beneath `AboutExperiencePreview` using Dennis Snellenberg–led typography, generous whitespace, and hairline dividers—avoiding student-portfolio templates, university colour cards, decorative graduation cap icons, or cramped badge walls.

---

## 2. Adaptive Layout Modes (`EducationSection.tsx`)

Implemented in [`src/components/education/EducationSection.tsx`](../src/components/education/EducationSection.tsx) and styled via [`src/styles/credentials.css`](../src/styles/credentials.css):

- **0 Published Records**: Returns `null` cleanly (zero empty shells).
- **1 Published Record (Current Public `/about` State)**: Renders a minimal editorial two-column spread (`.edu-entry--single`, `26% / 74%` desktop) without an unnecessary vertical timeline track—keeping Sumit Thakur's verified degree (`B.Tech in Artificial Intelligence and Machine Learning`, `Guru Gobind Singh Indraprastha University`, `Batch of 2027`) crisp and authoritative.
- **2+ Published Records**: Upgrades automatically to [`EducationTimelineMotion.tsx`](../src/components/education/EducationTimelineMotion.tsx) (`23%` date/status/grade metadata → `2px` neutral track + GPU `scaleY` Electric Blue progress beam + `13px` circular milestones → institution identity, oversized `<h3>` qualification title, coursework chips, highlights, recognition, and canonical project links).

---

## 3. Institution Identity & Typography Discipline

- **Section Heading (`H2`)**: `clamp(2.35rem, 5.2vw, 5.5rem)`, `line-height: 1.04`, `-0.032em`.
- **Qualification Heading (`H3`)**: `clamp(1.65rem, 3.3vw, 3.5rem)`, `line-height: 1.1`, natural wrapping with `overflow-wrap: break-word` (never splitting normal words mid-syllable).
- **Institution Identity**: Displays an approved local logo via `next/image` (`object-fit: contain`, `44–64px`) when available, or renders clean editorial typography without fabricating an institutional emblem.
- **Ongoing Status**: `• CURRENTLY PURSUING` subtle Electric Blue dot + uppercase label strictly when `status === "in-progress"` (never labeling unfinished degrees as `Graduated`).
- **Narrow Mobile (`320px`)**: Related academic projects stack cleanly onto two rows (`title` above `category`, right-aligned `↗`) so project names never split mid-word.
