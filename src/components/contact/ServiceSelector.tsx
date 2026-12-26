"use client";

import { Check } from "@/components/ui/Icons";
import type { ContactServiceOption } from "@/types/contact";
import { cn } from "@/lib/utils";

export interface ServiceSelectorProps {
  options: readonly ContactServiceOption[];
  selectedIds: readonly string[];
  onChange: (nextSelected: string[]) => void;
  labelledBy?: string;
  describedBy?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Reusable accessible multi-select Service Selector (Phase 7.2 Section 08).
 *
 * Uses native `<button type="button" aria-pressed>` controls (never clickable divs),
 * deduplicates selections automatically, ignores unknown service IDs, and provides
 * polite screen-reader selected-count announcements.
 */
export function ServiceSelector({
  options,
  selectedIds,
  onChange,
  labelledBy,
  describedBy,
  disabled = false,
  className,
}: ServiceSelectorProps) {
  const validIdSet = new Set(options.map((opt) => opt.id));
  const cleanSelected = Array.from(new Set(selectedIds.filter((id) => validIdSet.has(id))));

  const toggleService = (serviceId: string) => {
    if (disabled || !validIdSet.has(serviceId)) return;
    const exists = cleanSelected.includes(serviceId);
    const next = exists
      ? cleanSelected.filter((id) => id !== serviceId)
      : [...cleanSelected, serviceId];
    onChange(next);
  };

  return (
    <div className={cn("w-full", className)}>
      <div
        role="group"
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        data-contact-services=""
        className="ct-choice-group"
      >
        {options.map((option) => {
          const isSelected = cleanSelected.includes(option.id);
          return (
            <button
              key={option.id}
              type="button"
              aria-pressed={isSelected}
              data-service-option={option.id}
              disabled={disabled}
              onClick={() => toggleService(option.id)}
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

      <p role="status" aria-live="polite" className="sr-only">
        {cleanSelected.length === 0
          ? "No services selected."
          : `${cleanSelected.length} ${cleanSelected.length === 1 ? "service" : "services"} selected.`}
      </p>
    </div>
  );
}
