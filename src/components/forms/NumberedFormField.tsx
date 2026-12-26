import type { ReactNode } from "react";
import { FormError } from "./FormError";
import { cn } from "@/lib/utils";

export interface NumberedFormFieldProps {
  index: string;
  id: string;
  label: string;
  required?: boolean;
  optionalLabel?: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
  className?: string;
}

/**
 * Dennis Snellenberg–inspired numbered editorial contact field (01–06).
 * Features transparent background, hairline separators, animated #455CE9 focus underline,
 * accessible explicit label binding, and screen-reader-safe error messaging.
 */
export function NumberedFormField({
  index,
  id,
  label,
  required = false,
  optionalLabel,
  hint,
  error,
  children,
  className,
}: NumberedFormFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div
      data-numbered-field={index}
      className={cn(
        "ds-field-underline transition-editorial grid grid-cols-12 gap-4 border-b py-7 first:border-t md:py-9",
        error ? "border-[var(--color-error)]" : "border-[var(--color-border)]",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="type-meta col-span-2 pt-1.5 text-[var(--color-text-secondary)] tabular-nums sm:col-span-1"
      >
        {index}
      </span>

      <div className="col-span-10 sm:col-span-11">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor={id} className="type-form-label block text-[var(--color-text-primary)]">
            {label}
            {required ? (
              <span aria-hidden="true" className="ml-1 text-[var(--color-accent-text)]">
                *
              </span>
            ) : null}
          </label>
          {!required && optionalLabel ? (
            <span className="type-caption text-[var(--color-text-secondary)]">{optionalLabel}</span>
          ) : null}
        </div>

        <div className="mt-3">{children}</div>

        {hint && !error ? (
          <p id={hintId} className="type-caption mt-2 text-[var(--color-text-secondary)]">
            {hint}
          </p>
        ) : null}

        <FormError id={errorId} message={error} />
      </div>
    </div>
  );
}
