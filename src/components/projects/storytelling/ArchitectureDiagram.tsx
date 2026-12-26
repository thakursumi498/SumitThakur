import type { CSSProperties } from "react";
import {
  ARCHITECTURE_NODE_LABELS,
  ARCHITECTURE_RELATIONSHIP_LABELS,
  getArchitectureEdgePath,
  getArchitectureLayout,
} from "@/lib/projects/architectureLayout";
import type { ArchitectureDiagramModel, ArchitectureNode } from "@/types";

export interface ArchitectureBoardProps {
  diagram: ArchitectureDiagramModel;
  anchor: string;
  selectedId?: string;
  onSelect?: (id: string) => void;
  detailsId?: string;
}

export function ArchitectureConnections({
  edges,
  layout,
  markerId,
  selectedId,
}: {
  edges: ArchitectureDiagramModel["edges"];
  layout: ReturnType<typeof getArchitectureLayout>;
  markerId: string;
  selectedId?: string;
}) {
  const marker = `url(#${markerId})`;
  return (
    <svg
      className="story-architecture-connections"
      viewBox={`0 0 ${layout.width} ${layout.height}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 8 8"
          refX="7"
          refY="4"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
        >
          <path d="M1 1L7 4L1 7" fill="none" stroke="currentColor" strokeWidth="1.3" />
        </marker>
      </defs>
      {edges.map((edge) => {
        const source = layout.positions.get(edge.source);
        const target = layout.positions.get(edge.target);
        if (!source || !target || edge.source === edge.target) return null;
        return (
          <path
            key={edge.id}
            d={getArchitectureEdgePath(source, target)}
            data-architecture-edge={edge.id}
            data-relationship={edge.relationship}
            data-related={
              selectedId !== undefined && (selectedId === edge.source || selectedId === edge.target)
            }
            markerEnd={edge.direction !== "none" ? marker : undefined}
            markerStart={edge.direction === "both" ? marker : undefined}
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}

export function ArchitectureDiagram({
  diagram,
  anchor,
  selectedId,
  onSelect,
  detailsId,
}: ArchitectureBoardProps) {
  const layout = getArchitectureLayout(diagram.nodes);
  const groups = new Map(diagram.groups?.map((group) => [group.id, group.label]));
  const names = new Map(diagram.nodes.map((node) => [node.id, node.label]));

  return (
    <div
      className="story-architecture-board"
      data-architecture-board=""
      data-architecture-animate={diagram.animate || undefined}
      style={
        {
          "--architecture-columns": layout.columns,
          "--architecture-rows": layout.rows,
        } as CSSProperties
      }
    >
      <ArchitectureConnections
        edges={diagram.edges}
        layout={layout}
        markerId={`${anchor}-arrow`}
        selectedId={selectedId}
      />
      {diagram.nodes.map((node) => {
        const position = layout.positions.get(node.id);
        const group = node.groupId ? groups.get(node.groupId) : undefined;
        const links = diagram.edges.filter((edge) => edge.source === node.id);
        const label = (
          <>
            <span className="story-node-type">{group ?? ARCHITECTURE_NODE_LABELS[node.type]}</span>
            <span className="story-node-label">{node.label}</span>
          </>
        );
        return (
          <div
            id={`${anchor}-node-${node.id}`}
            key={node.id}
            className="story-architecture-node"
            data-architecture-node={node.id}
            style={{ gridColumn: position?.column, gridRow: position?.row }}
          >
            {onSelect ? (
              <button
                type="button"
                className="story-node-box"
                aria-pressed={selectedId === node.id}
                aria-controls={detailsId}
                onClick={() => onSelect(node.id)}
              >
                {label}
              </button>
            ) : (
              <div className="story-node-box">{label}</div>
            )}
            {links.length ? (
              <ul className="story-node-links" aria-hidden="true">
                {links.map((edge) => (
                  <li
                    key={edge.id}
                    data-related={
                      selectedId !== undefined &&
                      (selectedId === edge.source || selectedId === edge.target)
                    }
                  >
                    <span aria-hidden="true">
                      {edge.direction === "both" ? "↔" : edge.direction === "none" ? "·" : "→"}
                    </span>{" "}
                    {names.get(edge.target)} <small>{edge.label}</small>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export function ArchitectureLegend({ edges }: Pick<ArchitectureDiagramModel, "edges">) {
  const relationships = [...new Set(edges.map((edge) => edge.relationship))];
  if (!relationships.length) return null;
  return (
    <ul className="story-architecture-legend" aria-label="Connection legend">
      {relationships.map((type) => (
        <li key={type}>
          <svg viewBox="0 0 36 8" width="36" height="8" aria-hidden="true">
            <path d="M2 4H34" data-relationship={type} />
          </svg>
          {ARCHITECTURE_RELATIONSHIP_LABELS[type]}
        </li>
      ))}
    </ul>
  );
}

export function ArchitectureNodeDetails({
  node,
  technologies,
}: {
  node: ArchitectureNode;
  technologies?: Readonly<
    Partial<Record<NonNullable<ArchitectureNode["technologyIds"]>[number], string>>
  >;
}) {
  const names = node.technologyIds?.flatMap((id) => technologies?.[id] ?? []);
  return (
    <>
      <p className="cs-body">{node.description}</p>
      {names?.length ? <p className="story-node-technologies">{names.join(" · ")}</p> : null}
    </>
  );
}
