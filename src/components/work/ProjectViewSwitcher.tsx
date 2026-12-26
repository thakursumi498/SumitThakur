"use client";

import { useEffect, useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { Magnetic } from "@/components/interactions/Magnetic";
import { GridViewIcon, ListViewIcon } from "@/components/ui/Icons";
import { homepageIntroductionMotionConfig } from "@/config/homepage";
import { attachCurvedCircleFill } from "@/lib/animations";
import type { WorkViewMode } from "@/types";
import { cn } from "@/lib/utils";

interface ViewToggleCircleProps {
  mode: WorkViewMode;
  active: boolean;
  ariaLabel: string;
  disableMotion: boolean;
  onSelect: () => void;
}

function ViewToggleCircle({
  mode,
  active,
  ariaLabel,
  disableMotion,
  onSelect,
}: ViewToggleCircleProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const { capabilities, isReducedMotion } = useAnimationContext();

  const effectiveReduced = disableMotion || isReducedMotion;
  const canAnimateFill =
    !effectiveReduced && !active && capabilities.hasFinePointer && capabilities.canHover;

  useEffect(() => {
    const button = buttonRef.current;
    const fill = fillRef.current;
    if (!button || !fill || !canAnimateFill) {
      return;
    }

    return attachCurvedCircleFill(button, fill, {
      enterDuration: homepageIntroductionMotionConfig.curvedFill.enterDuration,
      exitDuration: homepageIntroductionMotionConfig.curvedFill.exitDuration,
      ease: homepageIntroductionMotionConfig.curvedFill.ease,
      disabled: !canAnimateFill,
    });
  }, [canAnimateFill]);

  const fillMode = effectiveReduced ? "reduced" : canAnimateFill ? "gsap" : "css";

  return (
    <Magnetic preset="subtle" disabled={effectiveReduced}>
      <CursorTarget mode="hidden" as="span" disabled={effectiveReduced} className="inline-flex">
        <button
          ref={buttonRef}
          type="button"
          aria-label={ariaLabel}
          aria-pressed={active}
          data-work-view-toggle={mode}
          data-active={active ? "true" : "false"}
          data-curved-fill={fillMode}
          onClick={onSelect}
          className="work-view-btn"
        >
          <span aria-hidden="true" ref={fillRef} className="work-view-btn-fill" />
          <span data-magnetic-inner="" className="relative z-10 inline-flex items-center">
            {mode === "list" ? <ListViewIcon size={18} /> : <GridViewIcon size={18} />}
          </span>
        </button>
      </CursorTarget>
    </Magnetic>
  );
}

export interface ProjectViewSwitcherProps {
  activeView: WorkViewMode;
  disableMotion?: boolean;
  onSelectView: (mode: WorkViewMode) => void;
  className?: string;
}

/**
 * Circular two-option List / Grid view switcher (Prompt 16 Sections 16–17, 40).
 * Accessible semantic buttons (`Show list view` / `Show grid view` with `aria-pressed`).
 * Hidden cleanly on narrow mobile `< 768px` where single-column gallery is optimal.
 */
export function ProjectViewSwitcher({
  activeView,
  disableMotion = false,
  onSelectView,
  className,
}: ProjectViewSwitcherProps) {
  return (
    <div
      role="group"
      aria-label="Project archive layout"
      data-work-view-switcher=""
      className={cn("work-view-switcher", className)}
    >
      <ViewToggleCircle
        mode="list"
        active={activeView === "list"}
        ariaLabel="Show list view"
        disableMotion={disableMotion}
        onSelect={() => onSelectView("list")}
      />
      <ViewToggleCircle
        mode="grid"
        active={activeView === "grid"}
        ariaLabel="Show grid view"
        disableMotion={disableMotion}
        onSelect={() => onSelectView("grid")}
      />
    </div>
  );
}
