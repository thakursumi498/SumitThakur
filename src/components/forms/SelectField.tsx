import type { Ref, SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  ref?: Ref<HTMLSelectElement>;
  options: readonly SelectOption[];
  placeholder?: string;
  hasError?: boolean;
}

export function SelectField({
  ref,
  options,
  placeholder,
  hasError = false,
  className,
  ...rest
}: SelectFieldProps) {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        aria-invalid={hasError || rest["aria-invalid"] || undefined}
        className={cn(
          "type-body-lg min-h-12 w-full cursor-pointer appearance-none bg-transparent py-2 pr-10 text-[var(--color-text-primary)] focus:outline-none disabled:cursor-not-allowed disabled:opacity-45 forced-colors:focus:outline-solid",
          className
        )}
        {...rest}
      >
        {placeholder ? (
          <option
            value=""
            className="bg-[var(--color-background)] text-[var(--color-text-primary)]"
          >
            {placeholder}
          </option>
        ) : null}
        {options.map((opt) => (
          <option
            key={opt.value}
            value={opt.value}
            className="bg-[var(--color-background)] text-[var(--color-text-primary)]"
          >
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute top-1/2 right-1 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]"
        strokeWidth={ICON_STROKE_WIDTH}
        aria-hidden="true"
      />
    </div>
  );
}
