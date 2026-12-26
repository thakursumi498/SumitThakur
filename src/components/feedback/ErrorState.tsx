import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

export interface ErrorStateProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function ErrorState({
  eyebrow = "Something went wrong",
  title,
  description,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "border-l-2 border-[var(--color-error)] bg-[var(--color-surface)] px-6 py-6",
        className
      )}
    >
      <Eyebrow>{eyebrow}</Eyebrow>
      <h3 className="type-heading-md mt-3 text-[var(--color-text-primary)]">{title}</h3>
      {description ? (
        <p className="type-body-sm mt-2 max-w-xl text-[var(--color-text-secondary)]">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
