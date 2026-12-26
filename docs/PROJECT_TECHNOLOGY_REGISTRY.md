# Technology registry

`src/config/technologies.ts` defines stable identifiers, names, categories, official links and brief descriptions. Each project records approved usage in `technologyUses`. A tool may belong to the vocabulary before any project uses it. The current vocabulary also supports the development fixture.

`getProjectTechnologies` resolves a project's associations and optional section filters. `ProjectTechnologyStack` lists verified names in the categories that have entries. The presentation uses text links and typography. A verified version or usage note is optional. Older records can retain authored `groups` and top-level technology strings.

The feature, architecture, workflow and rationale models reference the same IDs. Validation checks that each reference belongs to the current project. A package dependency alone does not establish use in a specific feature. Record how a tool was used and cite the evidence before writing a rationale. Include a trade-off where it can be substantiated.
