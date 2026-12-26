import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

export interface FormSuccessProps {
  title?: string;
  message: string;
  className?: string;
}

export function FormSuccess({ title = "Message received", message, className }: FormSuccessProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "border-l-2 border-[var(--color-success)] bg-[var(--color-surface)] px-6 py-5",
        className
      )}
    >
      <Eyebrow>{title}</Eyebrow>
      <p className="type-body mt-2 text-[var(--color-text-primary)]">{message}</p>
    </div>
  );
}
