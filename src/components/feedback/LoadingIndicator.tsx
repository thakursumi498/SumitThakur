import { cn } from "@/lib/utils";

export interface LoadingIndicatorProps {
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

/**
 * Minimal editorial sweep bar — avoids generic circular dashboard spinners.
 */
export function LoadingIndicator({
  label = "Loading",
  size = "md",
  className,
}: LoadingIndicatorProps) {
  return (
    <div role="status" aria-live="polite" className={cn("inline-flex flex-col gap-3", className)}>
      <span className="type-meta text-[var(--color-text-secondary)]">{label}</span>
      <div
        aria-hidden="true"
        className={cn(
          "relative overflow-hidden bg-[var(--color-border)]",
          size === "sm" ? "h-px w-24" : "h-0.5 w-40"
        )}
      >
        <span className="ds-loading-bar absolute inset-y-0 left-0 w-1/2 bg-[var(--color-accent)]" />
      </div>
    </div>
  );
}
