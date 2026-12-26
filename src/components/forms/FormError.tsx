import { cn } from "@/lib/utils";

export interface FormErrorProps {
  id?: string;
  message?: string | null;
  className?: string;
}

export function FormError({ id, message, className }: FormErrorProps) {
  if (!message) {
    return null;
  }

  return (
    <p
      id={id}
      role="alert"
      aria-live="polite"
      className={cn("type-body-sm mt-2 text-[var(--color-error)]", className)}
    >
      {message}
    </p>
  );
}
