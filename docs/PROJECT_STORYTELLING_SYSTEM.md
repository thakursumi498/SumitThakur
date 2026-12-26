# Project storytelling

The case study starts with the project identity, verified metadata and cover. The existing /work/[slug] route renders the authored narrative after the cover and retains the existing next-project and footer links. Each project can order its sections independently. A visible authored overview takes the place of the summary overview at its position in the sequence.

## Content and rendering

| Area                  | Source and rendering                                                                                                                                                                                                                                            |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Projects              | `src/content/projects/` holds the six canonical records. The model adds optional `features` and `technologyUses` alongside `sections` and `assets`.                                                                                                             |
| Sections              | `CaseStudySection` is a discriminated union. `ProjectSectionRenderer` dispatches every variant and removes hidden, empty and unresolved optional sections.                                                                                                      |
| Editorial composition | `CaseStudySectionHeader` and `CaseStudyEditorialSection` provide an eyebrow, H2, description, theme and responsive two-column layout. The overview uses the verified summary or authored lead. Role and lifecycle appear in metadata when verified.             |
| Navigation            | The in-flow contents list appears at five rendered sections. Its numbers follow that same filtered order. Stable section IDs support direct fragments. The Lenis anchor utility manages enhanced scrolling and focus. Standard links provide native navigation. |
| Server and client     | Public narratives, stack, code, outcomes and static graph markup render on the server. Thin client components handle features, graph selection, disclosure, metric count-up and the contents list. Home and Work receive a projection of listing fields.        |
| Motion                | The existing case-study controller manages hero timing, cursor cleanup and scroll refresh. A scoped GSAP context reveals storytelling headings, graph nodes and timeline rows as one viewport observer encounters them.                                         |
| Verification          | `validateProjectsCollection` checks structure in Node tests and during work route static generation. The internal evidence inventory records fact-checking and publication approval.                                                                            |

## Authoring a section

Use stable lowercase IDs and headings that explain the material. The default white and off-white surfaces suit most narrative sections. Charcoal works for a clearly bounded technical figure. For challenge and solution sections, use a short statement first and add context, constraints or supporting media as the evidence warrants. Contribution entries identify personal work, team work, infrastructure, dependencies and external design individually.

Feature and technology references resolve within the same canonical record. A workflow can link to a public architecture node. Keep essential statements visible in prose and use technical disclosures for detail. A short illustrative code example always carries its provenance and language. Reflections and plans require their own evidence.

## Development specimen

Open `/design-system#case-study-storytelling` with the development server. Review Desk is a fictional document review workflow with original illustrative screens, two diagrams, an explorer, technical records and synthetic metrics. Resize the viewport and use the browser or system reduced-motion preference to see those variants. The development route returns HTTP 404 in a production build.

The [Prompt 19 report](./PROMPT_19_REPORT.md) records validation, browser coverage, screenshots and content blockers. [Content evidence](./PROJECT_CONTENT_EVIDENCE.md), [features](./PROJECT_FEATURE_SYSTEM.md), [technologies](./PROJECT_TECHNOLOGY_REGISTRY.md) and [architecture diagrams](./PROJECT_ARCHITECTURE_DIAGRAMS.md) document the authoring details.
