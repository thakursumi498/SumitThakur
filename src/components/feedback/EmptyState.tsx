import type { ReactNode } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  eyebrow = "Nothing to display",
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn("border-t border-b border-[var(--color-border)] py-12", className)}
    >
      <Eyebrow>{eyebrow}</Eyebrow>
      <h3 className="type-heading-md mt-4 text-[var(--color-text-primary)]">{title}</h3>
      {description ? (
        <p className="type-body mt-3 max-w-xl text-[var(--color-text-secondary)]">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}
