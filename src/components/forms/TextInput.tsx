import type { InputHTMLAttributes, Ref } from "react";
import { cn } from "@/lib/utils";

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
  hasError?: boolean;
}

/**
 * Transparent editorial text input compatible with React Hook Form register() refs.
 */
export function TextInput({
  ref,
  type = "text",
  hasError = false,
  className,
  ...rest
}: TextInputProps) {
  return (
    <input
      ref={ref}
      type={type}
      aria-invalid={hasError || rest["aria-invalid"] || undefined}
      className={cn(
        "type-body-lg min-h-12 w-full bg-transparent py-2 text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] placeholder:opacity-75 focus:outline-none disabled:cursor-not-allowed disabled:opacity-45 forced-colors:focus:outline-solid",
        className
      )}
      {...rest}
    />
  );
}
