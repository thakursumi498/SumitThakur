"use client";

import { useEffect, useId, useRef, type ElementType, type ReactNode } from "react";
import { useCursorContext } from "./CursorProvider";
import type { CursorMode } from "@/types/interactions";

export interface CursorTargetProps {
  children: ReactNode;
  mode: CursorMode;
  label?: string;
  as?: ElementType;
  disabled?: boolean;
  className?: string;
}

/**
 * Declarative contextual cursor zone.
 * Pushes its cursor mode onto CursorProvider's stack on pointer enter, updates
 * immediately if `mode` or `label` changes while hovered (e.g. Play -> Pause),
 * and restores the exact previous nested mode upon pointer leave or unmount.
 */
export function CursorTarget({
  children,
  mode,
  label,
  as: Component = "div",
  disabled = false,
  className,
}: CursorTargetProps) {
  const targetId = useId();
  const isInsideRef = useRef(false);
  const { pushCursorState, popCursorState } = useCursorContext();

  // Keep stationary hover cursor synchronized when dynamic props (e.g. Play/Pause) change
  useEffect(() => {
    if (isInsideRef.current && !disabled) {
      pushCursorState({ id: targetId, mode, label });
    }
  }, [targetId, mode, label, disabled, pushCursorState]);

  useEffect(() => {
    return () => {
      isInsideRef.current = false;
      popCursorState(targetId);
    };
  }, [targetId, popCursorState]);

  const handlePointerEnter = (event: React.PointerEvent) => {
    if (disabled || event.pointerType === "touch") return;
    isInsideRef.current = true;
    pushCursorState({ id: targetId, mode, label });
  };

  const handlePointerLeave = () => {
    isInsideRef.current = false;
    popCursorState(targetId);
  };

  return (
    <Component
      data-cursor-target={mode}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={className}
    >
      {children}
    </Component>
  );
}
