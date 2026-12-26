# Architecture diagrams

Use a `ProjectArchitecture` section or attach a diagram to a verified solution. Supported subjects include system context, application structure, service relationships, data flow, integrations and AI workflows. Describe the diagram's scope in plain text. A system context diagram can be useful when the evidence supports only actors and product boundaries.

## Configuration

A diagram includes a title, type, accessible summary, nodes and edges. Each node has a stable ID, label, type and responsibility. Optional groups and technology IDs identify verified relationships. Edges identify two nodes, direction, relationship and a readable explanation. Solid, dotted and dashed strokes support the legend. Each relationship also appears in the `Diagram in text` disclosure.

Use a row of up to four nodes for a simple diagram. Supply unique one-based columns and rows for a larger diagram, within the four-by-four layout. Order nodes in the expected reading order and put related nodes close together. The SVG connectors use the grid geometry. Prefer short, meaningful node titles and keep technical detail in the accompanying descriptions. Preview custom layouts so connectors remain clear.

The diagram uses HTML nodes with an SVG connector layer on wide layouts. The narrow version stacks nodes and prints each connection below its source. Selection uses native buttons with an announced pressed state and a detail region. Static diagrams render as server HTML. When a diagram opts into animation, its nodes and connectors reveal once within the existing case-study motion scope.

## Validation

`validateArchitecture` checks diagram identity, accessible summary, node, edge and group IDs, distinct edge endpoints, relationship types, directions, technology references and unique grid cells. Publication and redaction still require [content review](./PROJECT_CONTENT_PRIVACY.md). The development specimen uses an illustrative system context and application diagram.

C4's context and notation guidance informed the labels and scope. The implementation uses original SVG paths and semantic HTML. Mermaid’s syntax and runtime were reviewed. [C4 system context](https://c4model.com/diagrams/system-context), [C4 notation](https://c4model.com/diagrams/notation), [Mermaid flowcharts](https://mermaid.js.org/syntax/flowchart.html)
