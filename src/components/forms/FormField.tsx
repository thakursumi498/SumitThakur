import type { ReactNode } from "react";
import { FormError } from "./FormError";
import { cn } from "@/lib/utils";

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  optionalLabel?: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
  className?: string;
}

export function FormField({
  id,
  label,
  required = false,
  optionalLabel,
  hint,
  error,
  children,
  className,
}: FormFieldProps) {
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return (
    <div
      className={cn(
        "ds-field-underline transition-editorial border-b py-6",
        error ? "border-[var(--color-error)]" : "border-[var(--color-border)]",
        className
      )}
    >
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

      <div className="mt-2.5">{children}</div>

      {hint && !error ? (
        <p id={hintId} className="type-caption mt-2 text-[var(--color-text-secondary)]">
          {hint}
        </p>
      ) : null}

      <FormError id={errorId} message={error} />
    </div>
  );
}
