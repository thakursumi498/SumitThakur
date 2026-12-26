import type { Ref, TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
  hasError?: boolean;
}

/**
 * Transparent editorial multiline textarea compatible with React Hook Form register() refs.
 */
export function TextArea({ ref, rows = 4, hasError = false, className, ...rest }: TextAreaProps) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={hasError || rest["aria-invalid"] || undefined}
      className={cn(
        "type-body-lg min-h-[7.5rem] w-full resize-y bg-transparent py-2 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] placeholder:opacity-75 focus:outline-none disabled:cursor-not-allowed disabled:opacity-45 forced-colors:focus:outline-solid",
        className
      )}
      {...rest}
    />
  );
}
