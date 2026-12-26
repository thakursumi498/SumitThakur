"use client";

import Image from "next/image";
import { useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { processMotionConfig } from "@/config/process";
import { ensureGsapRegistered, gsap, useGSAP } from "@/lib/animations";
import type {
  ArchitectureDiagramVisual,
  DeliveryWorkflowVisual,
  DiscoveryMapVisual,
  EngineeringWorkflowVisual,
  ProcessVisual,
  PublishedProcessStage,
  RequirementsDocumentVisual,
  TestingWorkflowVisual,
  WireframeCompositionVisual,
} from "@/types/process";
import { cn } from "@/lib/utils";

/**
 * Reusable SVG animated connection stroke (Prompt 29 Section 42).
 * Finite draw-on animation triggered once on viewport entry; static under reduced motion.
 */
export function ProcessConnectionPath({
  d,
  dashed = false,
  accent = true,
  className,
}: {
  d: string;
  dashed?: boolean;
  accent?: boolean;
  className?: string;
}) {
  return (
    <g aria-hidden="true" className={className}>
      <path
        d={d}
        fill="none"
        stroke="rgba(255, 255, 255, 0.18)"
        strokeWidth="1.5"
        strokeDasharray={dashed ? "4 4" : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {accent ? (
        <path
          d={d}
          fill="none"
          stroke="#455CE9"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          data-process-signal-path=""
          className="proc-signal-stroke"
        />
      ) : null}
    </g>
  );
}

/**
 * Stage Visual Container with scoped once-per-mount reveal & accessible caption
 * (Prompt 29 Sections 52, 53, 80). Never traps content at opacity: 0 without JS.
 */
export function ProcessVisualContainer({
  badgeLabel,
  stageNumber,
  caption,
  accessibleSummary,
  disableMotion = false,
  children,
}: {
  badgeLabel: string;
  stageNumber: string;
  caption?: string;
  accessibleSummary: string;
  disableMotion?: boolean;
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root || effectiveReduced) return;
      ensureGsapRegistered();

      const items = root.querySelectorAll<HTMLElement>("[data-proc-vis-item]");
      const paths = root.querySelectorAll<SVGPathElement>("[data-process-signal-path]");

      paths.forEach((path) => {
        const len = typeof path.getTotalLength === "function" ? path.getTotalLength() : 0;
        if (len > 0) {
          gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 84%",
          once: true,
        },
      });

      if (items.length > 0) {
        tl.from(items, {
          y: 14,
          opacity: 0,
          duration: 0.65,
          stagger: processMotionConfig.visualNodeStagger,
          ease: "power3.out",
          clearProps: "transform,opacity",
        });
      }

      if (paths.length > 0) {
        tl.to(
          paths,
          {
            strokeDashoffset: 0,
            duration: processMotionConfig.connectionDrawDuration,
            stagger: 0.12,
            ease: "power2.out",
            clearProps: "strokeDasharray,strokeDashoffset",
          },
          items.length > 0 ? "-=0.35" : 0
        );
      }
    },
    { scope: containerRef, dependencies: [effectiveReduced], revertOnUpdate: true }
  );

  return (
    <figure ref={containerRef} className="proc-vis-figure">
      <div className="proc-vis-frame">
        <div className="proc-vis-top">
          <span className="proc-vis-badge">{badgeLabel}</span>
          <span className="proc-vis-num" aria-hidden="true">
            {stageNumber}
          </span>
        </div>
        <p className="sr-only">{accessibleSummary}</p>
        {children}
      </div>
      {caption ? <figcaption className="proc-vis-caption">{caption}</figcaption> : null}
    </figure>
  );
}

/** 01. Discovery Workflow Visual — Central Idea Hub & Connected Context Nodes */
function DiscoveryWorkflowVisual({
  visual,
  stageNumber,
  disableMotion,
}: {
  visual: DiscoveryMapVisual;
  stageNumber: string;
  disableMotion: boolean;
}) {
  return (
    <ProcessVisualContainer
      badgeLabel="Illustrative discovery map"
      stageNumber={stageNumber}
      caption={visual.caption}
      accessibleSummary={visual.accessibleSummary}
      disableMotion={disableMotion}
    >
      <div className="proc-discovery-layout">
        <div className="proc-discovery-hub" data-proc-vis-item="">
          <span className="proc-discovery-hub-dot" aria-hidden="true" />
          <p className="proc-discovery-hub-label">{visual.centerLabel}</p>
          {visual.centerDetail ? (
            <p className="proc-discovery-hub-detail">{visual.centerDetail}</p>
          ) : null}
        </div>

        <svg
          viewBox="0 0 600 44"
          className="proc-discovery-bus"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <ProcessConnectionPath d="M 300 0 L 300 22 M 60 22 L 540 22" />
          <ProcessConnectionPath d="M 60 22 L 60 44 M 180 22 L 180 44 M 300 22 L 300 44 M 420 22 L 420 44 M 540 22 L 540 44" />
        </svg>

        <ul role="list" className="proc-discovery-nodes">
          {visual.nodes.map((node, idx) => (
            <li
              key={node.id}
              data-proc-vis-item=""
              className={cn("proc-node-card", node.accent && "proc-node-card--accent")}
            >
              <span className="proc-node-idx" aria-hidden="true">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <p className="proc-node-label">{node.label}</p>
              {node.detail ? <p className="proc-node-detail">{node.detail}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </ProcessVisualContainer>
  );
}

const PRIORITY_LABELS: Record<"core" | "supporting" | "future", string> = {
  core: "Core",
  supporting: "Supporting",
  future: "Future",
};

/** 02. Planning Workflow Visual — Editorial Requirements Groups -> Implementation Plan */
function PlanningWorkflowVisual({
  visual,
  stageNumber,
  disableMotion,
}: {
  visual: RequirementsDocumentVisual;
  stageNumber: string;
  disableMotion: boolean;
}) {
  return (
    <ProcessVisualContainer
      badgeLabel="Illustrative requirements outline"
      stageNumber={stageNumber}
      caption={visual.caption}
      accessibleSummary={visual.accessibleSummary}
      disableMotion={disableMotion}
    >
      <div className="proc-planning-doc" data-proc-vis-item="">
        <div className="proc-planning-doc-head">
          <span className="proc-planning-doc-title">{visual.documentTitle}</span>
          <span className="proc-planning-doc-tag">Conceptual structure</span>
        </div>

        <div className="proc-planning-groups">
          {visual.groups.map((group) => (
            <div key={group.id} className="proc-planning-group" data-proc-vis-item="">
              <div className="proc-planning-group-head">
                <p className="proc-planning-group-label">{group.label}</p>
                <span
                  className={cn(
                    "proc-priority-pill",
                    group.priority === "core" && "proc-priority-pill--core"
                  )}
                >
                  {PRIORITY_LABELS[group.priority]}
                </span>
              </div>
              <ul role="list" className="proc-planning-items">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <svg
          viewBox="0 0 600 32"
          className="proc-planning-connector"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <ProcessConnectionPath d="M 300 0 L 300 32" />
        </svg>

        <div className="proc-planning-outcome" data-proc-vis-item="">
          <span className="proc-outcome-dot" aria-hidden="true" />
          <span>{visual.planOutcomeLabel}</span>
        </div>
      </div>
    </ProcessVisualContainer>
  );
}

/** 03. Design Workflow Visual — Progressive Structure -> Interface -> Experience */
function DesignWorkflowVisual({
  visual,
  stageNumber,
  disableMotion,
}: {
  visual: WireframeCompositionVisual;
  stageNumber: string;
  disableMotion: boolean;
}) {
  return (
    <ProcessVisualContainer
      badgeLabel="Illustrative design progression"
      stageNumber={stageNumber}
      caption={visual.caption}
      accessibleSummary={visual.accessibleSummary}
      disableMotion={disableMotion}
    >
      <ol role="list" className="proc-design-stages">
        {visual.stages.map((st, idx) => (
          <li key={st.id} className="proc-design-card" data-proc-vis-item="">
            <div className="proc-design-mini-frame" aria-hidden="true">
              {idx === 0 ? (
                <div className="proc-wire-blocks">
                  <span className="proc-wire-bar" />
                  <div className="proc-wire-cols">
                    <span className="proc-wire-box" />
                    <span className="proc-wire-box proc-wire-box--tall" />
                  </div>
                </div>
              ) : idx === 1 ? (
                <div className="proc-ui-preview">
                  <div className="proc-ui-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="proc-ui-hero-line" />
                  <span className="proc-ui-sub-line" />
                  <span className="proc-ui-pill" />
                </div>
              ) : (
                <div className="proc-exp-devices">
                  <div className="proc-exp-desktop">
                    <span className="proc-exp-accent-bar" />
                    <span className="proc-exp-line" />
                  </div>
                  <div className="proc-exp-mobile">
                    <span className="proc-exp-mobile-dot" />
                    <span className="proc-exp-line" />
                  </div>
                </div>
              )}
            </div>
            <div className="proc-design-meta">
              <span className="proc-node-idx" aria-hidden="true">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <p className="proc-node-label">{st.label}</p>
              <p className="proc-node-detail">{st.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </ProcessVisualContainer>
  );
}

/** 04. Development / Engineering Architecture Visual — Linear-inspired Hairline Pipeline + Feedback Bus */
function DevelopmentWorkflowVisual({
  visual,
  stageNumber,
  disableMotion,
}: {
  visual: ArchitectureDiagramVisual | EngineeringWorkflowVisual;
  stageNumber: string;
  disableMotion: boolean;
}) {
  const integrationNote =
    visual.type === "architecture-diagram" ? visual.integrationNote : undefined;

  return (
    <ProcessVisualContainer
      badgeLabel="Illustrative system architecture"
      stageNumber={stageNumber}
      caption={visual.caption}
      accessibleSummary={visual.accessibleSummary}
      disableMotion={disableMotion}
    >
      <div className="proc-arch-wrap">
        <ol role="list" className="proc-arch-pipeline">
          {visual.nodes.map((node, idx) => (
            <li
              key={node.id}
              data-proc-vis-item=""
              className={cn("proc-arch-node", node.accent && "proc-node-card--accent")}
            >
              <span className="proc-node-idx" aria-hidden="true">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <p className="proc-node-label">{node.label}</p>
              {node.detail ? <p className="proc-node-detail">{node.detail}</p> : null}
            </li>
          ))}
        </ol>

        <svg
          viewBox="0 0 640 42"
          className="proc-arch-bus"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <ProcessConnectionPath d="M 80 0 L 80 24 Q 80 34 90 34 L 550 34 Q 560 34 560 24 L 560 0" />
          <ProcessConnectionPath d="M 240 0 L 240 34 M 400 0 L 400 34" />
        </svg>

        {integrationNote ? (
          <p className="proc-arch-note" data-proc-vis-item="">
            {integrationNote}
          </p>
        ) : null}
      </div>
    </ProcessVisualContainer>
  );
}

/** 05. Refinement / Testing Workflow Visual — Neutral Evaluation Areas (Zero Fake Scores) */
function RefinementWorkflowVisual({
  visual,
  stageNumber,
  disableMotion,
}: {
  visual: TestingWorkflowVisual;
  stageNumber: string;
  disableMotion: boolean;
}) {
  return (
    <ProcessVisualContainer
      badgeLabel="Illustrative evaluation areas"
      stageNumber={stageNumber}
      caption={visual.caption}
      accessibleSummary={visual.accessibleSummary}
      disableMotion={disableMotion}
    >
      <div className="proc-refine-wrap">
        <ul role="list" className="proc-refine-grid">
          {visual.areas.map((area, idx) => (
            <li key={area.id} className="proc-node-card" data-proc-vis-item="">
              <div className="proc-refine-head">
                <span className="proc-refine-ring" aria-hidden="true" />
                <span className="proc-node-idx" aria-hidden="true">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="proc-node-label">{area.label}</p>
              <p className="proc-node-detail">{area.detail}</p>
            </li>
          ))}
        </ul>

        <div className="proc-feedback-strip" data-proc-vis-item="">
          <svg
            viewBox="0 0 64 16"
            className="proc-feedback-svg"
            aria-hidden="true"
            focusable="false"
          >
            <ProcessConnectionPath d="M 2 8 L 58 8 M 52 3 L 58 8 L 52 13" />
          </svg>
          <span>{visual.feedbackLoopLabel}</span>
        </div>
      </div>
    </ProcessVisualContainer>
  );
}

/** 06. Delivery Workflow Visual — Build Frame + Documentation -> Abstract Release Destination */
function DeliveryWorkflowVisual({
  visual,
  stageNumber,
  disableMotion,
}: {
  visual: DeliveryWorkflowVisual;
  stageNumber: string;
  disableMotion: boolean;
}) {
  return (
    <ProcessVisualContainer
      badgeLabel="Illustrative handover workflow"
      stageNumber={stageNumber}
      caption={visual.caption}
      accessibleSummary={visual.accessibleSummary}
      disableMotion={disableMotion}
    >
      <div className="proc-delivery-wrap">
        <div className="proc-delivery-core" data-proc-vis-item="">
          <div className="proc-ui-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <p className="proc-delivery-core-label">{visual.coreArtifactLabel}</p>
        </div>

        <ul role="list" className="proc-delivery-items">
          {visual.supportingItems.map((item) => (
            <li key={item.id} className="proc-node-card" data-proc-vis-item="">
              <p className="proc-node-label">{item.label}</p>
              <p className="proc-node-detail">{item.detail}</p>
            </li>
          ))}
        </ul>

        <svg
          viewBox="0 0 600 30"
          className="proc-planning-connector"
          preserveAspectRatio="none"
          aria-hidden="true"
          focusable="false"
        >
          <ProcessConnectionPath d="M 300 0 L 300 30" />
        </svg>

        <div className="proc-planning-outcome" data-proc-vis-item="">
          <span className="proc-outcome-dot" aria-hidden="true" />
          <span>{visual.destinationLabel}</span>
        </div>
      </div>
    </ProcessVisualContainer>
  );
}

/**
 * Exhaustive Discriminated Renderer for all 10 ProcessVisual variants (Prompt 29 Section 51).
 */
export function ProcessVisualRenderer({
  visual,
  stageNumber,
  disableMotion = false,
}: {
  visual: ProcessVisual;
  stageNumber: string;
  disableMotion?: boolean;
}) {
  switch (visual.type) {
    case "discovery-map":
      return (
        <DiscoveryWorkflowVisual
          visual={visual}
          stageNumber={stageNumber}
          disableMotion={disableMotion}
        />
      );
    case "requirements-document":
      return (
        <PlanningWorkflowVisual
          visual={visual}
          stageNumber={stageNumber}
          disableMotion={disableMotion}
        />
      );
    case "wireframe-composition":
      return (
        <DesignWorkflowVisual
          visual={visual}
          stageNumber={stageNumber}
          disableMotion={disableMotion}
        />
      );
    case "architecture-diagram":
    case "engineering-workflow":
      return (
        <DevelopmentWorkflowVisual
          visual={visual}
          stageNumber={stageNumber}
          disableMotion={disableMotion}
        />
      );
    case "testing-workflow":
      return (
        <RefinementWorkflowVisual
          visual={visual}
          stageNumber={stageNumber}
          disableMotion={disableMotion}
        />
      );
    case "delivery-workflow":
      return (
        <DeliveryWorkflowVisual
          visual={visual}
          stageNumber={stageNumber}
          disableMotion={disableMotion}
        />
      );
    case "approved-image":
      return (
        <ProcessVisualContainer
          badgeLabel={visual.isIllustrative ? "Illustrative visual" : "Project artifact"}
          stageNumber={stageNumber}
          caption={visual.caption}
          accessibleSummary={visual.accessibleSummary}
          disableMotion={disableMotion}
        >
          <div className="proc-media-wrap">
            <Image
              src={visual.src}
              alt={visual.alt}
              width={visual.width}
              height={visual.height}
              unoptimized={visual.src.startsWith("data:")}
              className="proc-media-img"
            />
          </div>
        </ProcessVisualContainer>
      );
    case "approved-video":
      return (
        <ProcessVisualContainer
          badgeLabel={visual.isIllustrative ? "Illustrative preview" : "Project artifact"}
          stageNumber={stageNumber}
          caption={visual.caption}
          accessibleSummary={visual.accessibleSummary}
          disableMotion={disableMotion}
        >
          <div className="proc-media-wrap">
            <video
              src={visual.src}
              poster={visual.poster}
              muted
              playsInline
              controls
              aria-label={visual.alt}
              className="proc-media-img"
            />
          </div>
        </ProcessVisualContainer>
      );
    case "typography":
      return (
        <ProcessVisualContainer
          badgeLabel={visual.eyebrow}
          stageNumber={stageNumber}
          caption={visual.caption}
          accessibleSummary={visual.accessibleSummary}
          disableMotion={disableMotion}
        >
          <div className="proc-typo-fallback" data-proc-vis-item="">
            <p className="proc-typo-fallback-title">{visual.statement}</p>
            {visual.supportingLabel ? (
              <p className="proc-typo-fallback-sub">{visual.supportingLabel}</p>
            ) : null}
          </div>
        </ProcessVisualContainer>
      );
  }
}

/**
 * Iterative Feedback Diagram clarifying that software engineering is non-linear
 * (Prompt 29 Section 50).
 */
export function ProcessIterationDiagram({
  stages,
  summary,
}: {
  stages: readonly PublishedProcessStage[];
  summary: string;
}) {
  if (stages.length < 2) return null;

  return (
    <figure className="proc-iteration-card" data-process-iteration="">
      <div className="proc-vis-top">
        <span className="proc-vis-badge">Illustrative iterative cycle</span>
        <span className="proc-vis-num" aria-hidden="true">
          Feedback loops
        </span>
      </div>

      <ol role="list" className="proc-iteration-steps">
        {stages.map((stage, idx) => (
          <li key={stage.id} className="proc-iteration-step">
            <span className="proc-node-idx" aria-hidden="true">
              {stage.formattedNumber}
            </span>
            <span className="proc-iteration-label">{stage.shortTitle}</span>
            {idx < stages.length - 1 ? (
              <span className="proc-iteration-arrow" aria-hidden="true">
                →
              </span>
            ) : null}
          </li>
        ))}
      </ol>

      <svg
        viewBox="0 0 640 34"
        className="proc-iteration-loop-svg"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M 520 4 C 520 28, 220 28, 220 4"
          fill="none"
          stroke="rgba(141, 162, 255, 0.65)"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <path
          d="M 215 9 L 220 3 L 225 9"
          fill="none"
          stroke="rgba(141, 162, 255, 0.85)"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <figcaption className="proc-iteration-caption">{summary}</figcaption>
    </figure>
  );
}
