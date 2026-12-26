import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ContactFieldProps {
  /** Editorial two-digit row number (e.g. "01" – "06") */
  number: string;
  /** Visible question label */
  label: string;
  /** Associated `<input>` or `<textarea>` ID for native label clicking; omit for fieldset/group rows */
  htmlFor?: string;
  /** Optional ID applied to the heading/legend label for `aria-labelledby` on choice groups */
  labelId?: string;
  required?: boolean;
  helperText?: string;
  helperId?: string;
  error?: string;
  errorId?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Numbered editorial inquiry row (`01`–`06`) with low-opacity hairline dividers,
 * clear typography hierarchy, required indicators, and accessible error layout
 * (Phase 7.1 Section 08). Never shifts focused inputs during typing.
 */
export function ContactField({
  number,
  label,
  htmlFor,
  labelId,
  required = false,
  helperText,
  helperId,
  error,
  errorId,
  children,
  className,
}: ContactFieldProps) {
  return (
    <div
      data-contact-field={number}
      data-invalid={error ? "true" : undefined}
      className={cn("ct-field-row", className)}
    >
      <span className="ct-field-num" aria-hidden="true">
        {number}
      </span>

      <div className="ct-field-body">
        {htmlFor ? (
          <label htmlFor={htmlFor} id={labelId} className="ct-field-label">
            <span>{label}</span>
            {required ? (
              <span className="ct-field-required" aria-hidden="true">
                *
              </span>
            ) : null}
          </label>
        ) : (
          <span id={labelId} className="ct-field-label">
            <span>{label}</span>
            {required ? (
              <span className="ct-field-required" aria-hidden="true">
                *
              </span>
            ) : null}
          </span>
        )}

        {helperText ? (
          <p id={helperId} className="ct-field-helper">
            {helperText}
          </p>
        ) : null}

        {children}

        {error ? (
          <p id={errorId} className="ct-field-error">
            <span aria-hidden="true">!</span>
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
