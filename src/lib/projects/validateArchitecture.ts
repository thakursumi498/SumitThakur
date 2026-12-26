import type { ArchitectureDiagramModel } from "@/types";
import {
  ARCHITECTURE_COLUMNS,
  ARCHITECTURE_NODE_LABELS,
  ARCHITECTURE_RELATIONSHIP_LABELS,
  ARCHITECTURE_ROWS,
  getArchitecturePosition,
} from "./architectureLayout";

export type ReportContentIssue = (
  code: string,
  field: string,
  message: string,
  severity?: "error" | "warning"
) => void;

export const CONTENT_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const DIAGRAM_TYPES = new Set([
  "system-context",
  "application",
  "service-relationships",
  "data-flow",
  "ai-workflow",
  "integration",
]);
const DIRECTIONS = new Set(["forward", "both", "none"]);

export function validateArchitecture(
  diagram: ArchitectureDiagramModel,
  field: string,
  technologyIds: ReadonlySet<string>,
  report: ReportContentIssue
) {
  if (
    !CONTENT_ID_PATTERN.test(diagram.id) ||
    !DIAGRAM_TYPES.has(diagram.diagramType) ||
    !diagram.title.trim()
  ) {
    report(
      "invalid-architecture",
      field,
      "A diagram needs a stable ID, supported type and a title."
    );
  }
  if (!diagram.accessibleSummary?.trim()) {
    report(
      "missing-architecture-summary",
      `${field}.accessibleSummary`,
      "Describe the diagram in plain text."
    );
  }
  if (!diagram.nodes.length) {
    report(
      "empty-architecture",
      `${field}.nodes`,
      "An architecture diagram needs at least one node."
    );
  }

  const identify = (entries: readonly { id: string }[], kind: "node" | "edge" | "group") => {
    const ids = new Set<string>();
    for (const { id } of entries) {
      if (!CONTENT_ID_PATTERN.test(id) || ids.has(id)) {
        report(
          `invalid-architecture-${kind}-id`,
          field,
          `Each ${kind} needs a unique lowercase ID. Check "${id}".`
        );
      }
      ids.add(id);
    }
    return ids;
  };

  const nodeIds = identify(diagram.nodes, "node");
  const groupIds = identify(diagram.groups ?? [], "group");
  identify(diagram.edges, "edge");
  for (const group of diagram.groups ?? []) {
    if (!group.label.trim() || !diagram.nodes.some((node) => node.groupId === group.id)) {
      report(
        "invalid-architecture-group",
        `${field}.groups`,
        "Each group needs a label and at least one node."
      );
    }
  }

  const hasCustomPositions = diagram.nodes.some((node) => node.position);
  if (!hasCustomPositions && diagram.nodes.length > ARCHITECTURE_COLUMNS) {
    report(
      "missing-architecture-positions",
      `${field}.nodes`,
      "Supply positions for diagrams with more than four nodes."
    );
  }
  const positions = new Set<string>();

  diagram.nodes.forEach((node, index) => {
    const path = `${field}.nodes[${index}]`;
    if (
      !Object.hasOwn(ARCHITECTURE_NODE_LABELS, node.type) ||
      !node.label.trim() ||
      !node.description.trim()
    ) {
      report(
        "invalid-architecture-node",
        path,
        "Every node needs a supported type, label and responsibility."
      );
    }
    if (node.groupId && !groupIds.has(node.groupId)) {
      report("unknown-architecture-group", `${path}.groupId`, `Unknown group "${node.groupId}".`);
    }
    node.technologyIds?.forEach((id) => {
      if (!technologyIds.has(id))
        report("unknown-project-technology", path, `Unverified project reference "${id}".`);
    });

    const { column, row } = getArchitecturePosition(node, index);
    const cell = `${column}/${row}`;
    if (
      (hasCustomPositions && !node.position) ||
      !Number.isInteger(column) ||
      column < 1 ||
      column > ARCHITECTURE_COLUMNS ||
      !Number.isInteger(row) ||
      row < 1 ||
      row > ARCHITECTURE_ROWS ||
      positions.has(cell)
    ) {
      report(
        "invalid-architecture-position",
        `${path}.position`,
        "Use a unique cell within the four-column, four-row grid."
      );
    }
    positions.add(cell);
  });

  diagram.edges.forEach((edge, index) => {
    const path = `${field}.edges[${index}]`;
    if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target) || edge.source === edge.target) {
      report(
        "invalid-architecture-edge",
        path,
        "An edge must connect two distinct, existing nodes."
      );
    }
    if (
      !edge.label.trim() ||
      !DIRECTIONS.has(edge.direction) ||
      !Object.hasOwn(ARCHITECTURE_RELATIONSHIP_LABELS, edge.relationship)
    ) {
      report(
        "invalid-architecture-relationship",
        path,
        "Give each edge a label, relationship type and direction."
      );
    }
  });
}
