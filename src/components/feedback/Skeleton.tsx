import { cn } from "@/lib/utils";

export interface SkeletonProps {
  variant?: "line" | "heading" | "media";
  className?: string;
}

const variantClasses = {
  line: "h-4 w-full max-w-md",
  heading: "h-10 w-3/4 max-w-xl",
  media: "aspect-[16/9] w-full",
} as const;

export function Skeleton({ variant = "line", className }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "border border-[var(--color-border-subtle)] bg-[var(--color-surface)]",
        variantClasses[variant],
        className
      )}
    />
  );
}
