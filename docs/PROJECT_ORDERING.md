# Published case-study order

The validated [project registry](../src/content/projects/index.ts) is the source for case-study order. `getPublishedProjects()` filters on `published` and sorts by ascending `displayOrder`. `order` mirrors the registry value for existing consumers. Project IDs, slugs and display orders are required to be unique. Validation also rejects invalid order values, bad slugs, missing explicit next targets, unpublished explicit next targets and self-links.

| Position | Published case study                                   | Previous project       | Next project           |
| -------: | ------------------------------------------------------ | ---------------------- | ---------------------- |
|       01 | [StaffSphere](/work/staffsphere)                       | Oops We Did It         | Relay                  |
|       02 | [Relay](/work/relay)                                   | StaffSphere            | Property25             |
|       03 | [Property25](/work/property25)                         | Relay                  | AI Voice Calling Agent |
|       04 | [AI Voice Calling Agent](/work/ai-voice-calling-agent) | Property25             | Portmic                |
|       05 | [Portmic](/work/portmic)                               | AI Voice Calling Agent | Oops We Did It         |
|       06 | [Oops We Did It](/work/oops-we-did-it)                 | Portmic                | StaffSphere            |

`getProjectNavigationContext()` constructs the previous and next pair and the destination position from the same published sequence. Circular navigation is enabled in [project-navigation.ts](../src/config/project-navigation.ts). When disabled, collection boundaries have one neighbour. A single project has zero neighbours. An empty registry, unknown slug or unpublished slug yields no context. The defensive runtime sort puts invalid order values last, resolves ties by ID and slug, and drops duplicate or malformed slugs. Runtime tie-breaking keeps traversal deterministic if bad input reaches the utility, while the registry tests still reject that input.

A validated `nextProjectSlug` can override the upcoming link. None of the current records uses it, so Previous reverses Next throughout the current sequence. Homepage feature selection and Work filters can change the visible subset independently of case-study order. Update ordering in the records and run `npm run test:projects` before adding or reorganizing a case study.
