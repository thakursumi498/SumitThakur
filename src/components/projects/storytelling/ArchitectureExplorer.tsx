"use client";

import { useState } from "react";
import type { TechnologyId } from "@/config/technologies";
import type { ArchitectureDiagramModel } from "@/types";
import { refreshScrollTrigger } from "@/lib/animations/gsap";
import { ArchitectureDiagram, ArchitectureNodeDetails } from "./ArchitectureDiagram";

export function ArchitectureExplorer({
  diagram,
  anchor,
  technologyNames,
}: {
  diagram: ArchitectureDiagramModel;
  anchor: string;
  technologyNames: Readonly<Partial<Record<TechnologyId, string>>>;
}) {
  const [activeId, setActiveId] = useState(diagram.nodes[0]?.id);
  const active = diagram.nodes.find((node) => node.id === activeId) ?? diagram.nodes[0];
  const detailsId = `${anchor}-component`;
  if (!active) return null;

  return (
    <div className="story-architecture-explorer">
      <ArchitectureDiagram
        diagram={diagram}
        anchor={anchor}
        selectedId={active.id}
        detailsId={detailsId}
        onSelect={(id) => {
          setActiveId(id);
          refreshScrollTrigger();
        }}
      />
      <div
        id={detailsId}
        className="story-architecture-detail"
        role="region"
        aria-label="Selected component"
        aria-live="polite"
      >
        <p className="story-subtitle">{active.label}</p>
        <ArchitectureNodeDetails node={active} technologies={technologyNames} />
      </div>
    </div>
  );
}
