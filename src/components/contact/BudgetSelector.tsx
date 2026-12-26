"use client";

import { Check } from "@/components/ui/Icons";
import type { ContactBudgetOption } from "@/types/contact";
import { cn } from "@/lib/utils";

export interface BudgetSelectorProps {
  options: readonly ContactBudgetOption[];
  value: string;
  onChange: (nextValue: string) => void;
  labelledBy?: string;
  describedBy?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Configurable optional Project Budget Selector (Phase 7.2 Section 09).
 * Provisional inquiry ranges only (never published pricing). Clicking the active
 * option deselects cleanly so visitors are never trapped into picking a range.
 */
export function BudgetSelector({
  options,
  value,
  onChange,
  labelledBy,
  describedBy,
  disabled = false,
  className,
}: BudgetSelectorProps) {
  const handleSelect = (optionId: string) => {
    if (disabled) return;
    onChange(value === optionId ? "" : optionId);
  };

  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      data-contact-budget=""
      className={cn("ct-choice-group", className)}
    >
      {options.map((option) => {
        const isSelected = value === option.id;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            data-budget-option={option.id}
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
