"use client";

import { useRef, type KeyboardEvent } from "react";
import { contactConfig } from "@/config/contact";
import type { ContactInquiryKind, InquiryTypeDefinition } from "@/types/contact";
import { cn } from "@/lib/utils";

export interface InquiryTypeSelectorProps {
  value: ContactInquiryKind;
  onChange: (nextType: ContactInquiryKind) => void;
  options?: readonly InquiryTypeDefinition[];
  disabled?: boolean;
  className?: string;
}

/**
 * Editorial 4-option Inquiry Type Selector (`project`, `job`, `collaboration`, `general`)
 * (Phase 7.2 Section 02).
 *
 * Implements WAI-ARIA APG Radio Group keyboard semantics (`ArrowLeft/Right/Up/Down`,
 * `Home`/`End`, roving `tabIndex`), crisp editorial typography, active accent indicator,
 * and polite screen-reader announcement of the active workflow.
 */
export function InquiryTypeSelector({
  value,
  onChange,
  options = contactConfig.inquiryTypes,
  disabled = false,
  className,
}: InquiryTypeSelectorProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (disabled) return;
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % options.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + options.length) % options.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = options.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = options[nextIndex];
      if (target) {
        onChange(target.id);
        buttonRefs.current[nextIndex]?.focus();
      }
    }
  };

  const activeDef = options.find((opt) => opt.id === value);

  return (
    <fieldset
      data-inquiry-type-selector=""
      disabled={disabled}
      className={cn("ct-type-fieldset", className)}
    >
      <legend className="ct-meta-label mb-4 block">{contactConfig.form.inquiryTypeLabel}</legend>

      <div
        role="radiogroup"
        aria-label={contactConfig.form.inquiryTypeLabel}
        className="ct-type-grid"
      >
        {options.map((option, index) => {
          const isSelected = option.id === value;
          return (
            <button
              key={option.id}
              ref={(el) => {
                buttonRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={isSelected}
              tabIndex={isSelected ? 0 : -1}
              data-inquiry-type-option={option.id}
              disabled={disabled}
              onClick={() => onChange(option.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className="ct-type-card"
            >
              <span className="ct-type-card-top">
                <span className="ct-type-card-num" aria-hidden="true">
                  {option.number}
                </span>
                <span className="ct-type-card-dot" aria-hidden="true" />
              </span>
              <span className="ct-type-card-label">{option.label}</span>
              <span className="ct-type-card-desc">{option.shortDescription}</span>
            </button>
          );
        })}
      </div>

      <p role="status" aria-live="polite" className="sr-only">
        {activeDef ? `Selected inquiry type: ${activeDef.label}.` : ""}
      </p>
    </fieldset>
  );
}
