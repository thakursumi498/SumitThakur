import type { ArchitectureDiagramModel, ArchitectureNode } from "@/types";

export const ARCHITECTURE_COLUMNS = 4;
export const ARCHITECTURE_ROWS = 4;

export const ARCHITECTURE_NODE_LABELS = {
  user: "Person",
  client: "Client",
  frontend: "Frontend",
  backend: "Backend",
  service: "Service",
  database: "Database",
  cache: "Cache",
  queue: "Queue",
  "external-api": "External API",
  authentication: "Authentication",
  "ai-service": "AI service",
  storage: "Storage",
  infrastructure: "Infrastructure",
} as const;

export const ARCHITECTURE_RELATIONSHIP_LABELS = {
  request: "Request",
  data: "Data flow",
  dependency: "Dependency",
  async: "Asynchronous",
} as const;

export function getArchitecturePosition(node: ArchitectureNode, index: number) {
  return (
    node.position ?? {
      column: (index % ARCHITECTURE_COLUMNS) + 1,
      row: Math.floor(index / ARCHITECTURE_COLUMNS) + 1,
    }
  );
}

const CELL = 100;

export function getArchitectureLayout(nodes: ArchitectureDiagramModel["nodes"]) {
  const positions = new Map(
    nodes.map((node, index) => [node.id, getArchitecturePosition(node, index)])
  );
  const columns = Math.max(1, ...Array.from(positions.values(), ({ column }) => column));
  const rows = Math.max(1, ...Array.from(positions.values(), ({ row }) => row));
  return { columns, rows, width: columns * CELL, height: rows * CELL, positions };
}

type Position = ReturnType<typeof getArchitecturePosition>;

/** Cell geometry mirrors the node's grid inset. Right-angle paths use the gap between cells. */
export function getArchitectureEdgePath(source: Position, target: Position) {
  const sx = (source.column - 0.5) * CELL;
  const sy = (source.row - 0.5) * CELL;
  const tx = (target.column - 0.5) * CELL;
  const ty = (target.row - 0.5) * CELL;
  if (sx === tx) {
    const sign = Math.sign(ty - sy);
    return `M${sx} ${sy + 34 * sign}V${ty - 34 * sign}`;
  }
  const sign = Math.sign(tx - sx);
  const start = sx + 39 * sign;
  const end = tx - 39 * sign;
  const elbow = sx + (CELL / 2) * sign;
  return sy === ty ? `M${start} ${sy}H${end}` : `M${start} ${sy}H${elbow}V${ty}H${end}`;
}
