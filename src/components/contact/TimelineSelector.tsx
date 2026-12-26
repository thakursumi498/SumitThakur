"use client";

import { Check } from "@/components/ui/Icons";
import type { ContactChoiceOption, ProjectTimelineId } from "@/types/contact";
import { cn } from "@/lib/utils";

export interface TimelineSelectorProps {
  options: readonly ContactChoiceOption<ProjectTimelineId>[];
  value: string;
  onChange: (nextValue: string) => void;
  labelledBy?: string;
  describedBy?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Optional Project Timeline Selector (Phase 7.2 Section 10).
 * Captures target timeframe context without promising delivery within the selected window.
 */
export function TimelineSelector({
  options,
  value,
  onChange,
  labelledBy,
  describedBy,
  disabled = false,
  className,
}: TimelineSelectorProps) {
  const handleSelect = (optionId: string) => {
    if (disabled) return;
    onChange(value === optionId ? "" : optionId);
  };

  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      data-contact-timeline=""
      className={cn("ct-choice-group", className)}
    >
      {options.map((option) => {
        const isSelected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            data-timeline-option={option.id}
            disabled={disabled}
            onClick={() => handleSelect(option.id)}
            className="ct-choice-pill"
          >
            {isSelected ? (
              <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
            ) : null}
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
