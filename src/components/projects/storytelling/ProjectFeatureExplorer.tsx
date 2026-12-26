"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ensureGsapRegistered, gsap, refreshScrollTrigger, useGSAP } from "@/lib/animations/gsap";

export interface FeaturePanel {
  id: string;
  title: string;
  content: ReactNode;
}

export function ProjectFeatureExplorer({
  panels,
  anchor,
  label,
}: {
  panels: readonly FeaturePanel[];
  anchor: string;
  label: string;
}) {
  const initialId = panels[0]?.id;
  const [activeId, setActiveId] = useState(initialId);
  const [focusId, setFocusId] = useState(initialId);
  const active = panels.find(({ id }) => id === activeId)?.id ?? initialId;
  const previouslyAnimated = useRef(active);
  const tabRefs = useRef(new Map<string, HTMLButtonElement>());
  const root = useRef<HTMLDivElement>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();

  useGSAP(
    () => {
      if (previouslyAnimated.current === active) return;
      previouslyAnimated.current = active;
      refreshScrollTrigger();

      const panel = root.current?.querySelector<HTMLElement>("[role='tabpanel']:not([hidden])");
      if (!panel || isReducedMotion || motionProfile === "reduced") return;
      ensureGsapRegistered();
      gsap.fromTo(
        panel,
        { opacity: 0.78, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.38,
          ease: "power3.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { scope: root, dependencies: [active, isReducedMotion, motionProfile], revertOnUpdate: true }
  );

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowDown":
        next = (index + 1) % panels.length;
        break;
      case "ArrowUp":
        next = (index - 1 + panels.length) % panels.length;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = panels.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    const id = panels[next]?.id;
    if (!id) return;
    setFocusId(id);
    tabRefs.current.get(id)?.focus();
  }

  return (
    <div className="story-feature-explorer" ref={root} data-feature-explorer="">
      <div
        role="tablist"
        aria-label={label}
        aria-orientation="vertical"
        className="story-feature-tabs"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusId(active);
        }}
      >
        {panels.map(({ id, title }, index) => (
          <button
            key={id}
            type="button"
            ref={(button) => {
              if (button) tabRefs.current.set(id, button);
              else tabRefs.current.delete(id);
            }}
            role="tab"
            id={`${anchor}-tab-${id}`}
            aria-controls={`${anchor}-panel-${id}`}
            aria-selected={id === active}
            tabIndex={id === focusId ? 0 : -1}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              setFocusId(id);
              setActiveId(id);
            }}
            onKeyDown={(event) => moveFocus(event, index)}
          >
            <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            {title}
          </button>
        ))}
      </div>
      <div className="story-feature-panels">
        {panels.map(({ id, content }) => (
          <div
            key={id}
            role="tabpanel"
            id={`${anchor}-panel-${id}`}
            aria-labelledby={`${anchor}-tab-${id}`}
            hidden={id !== active}
            tabIndex={0}
          >
            {id === active ? content : null}
          </div>
        ))}
      </div>
    </div>
  );
}
