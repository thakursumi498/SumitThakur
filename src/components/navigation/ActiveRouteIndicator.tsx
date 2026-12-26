import { cn } from "@/lib/utils";

export interface ActiveRouteIndicatorProps {
  active: boolean;
  /** "under" places a crisp dot below desktop header links; "left" sits beside drawer titles; "inline" renders in normal flow */
  placement?: "under" | "left" | "inline";
  className?: string;
}

/**
 * Minimal Dennis Snellenberg circular route indicator.
 */
export function ActiveRouteIndicator({
  active,
  placement = "under",
  className,
}: ActiveRouteIndicatorProps) {
  if (placement === "inline") {
    return (
      <span
        aria-hidden="true"
        data-active-indicator={active ? "true" : "false"}
        className={cn(
          "inline-block h-1.5 w-1.5 rounded-[var(--radius-full)] bg-current transition-opacity duration-200",
          active ? "opacity-100" : "opacity-30",
          className
        )}
      />
    );
  }

  if (placement === "left") {
    return (
      <span
        aria-hidden="true"
        data-active-indicator={active ? "true" : "false"}
        className={cn("nav-drawer-link-dot", className)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      data-active-indicator={active ? "true" : "false"}
      className={cn(
        "transition-editorial absolute -bottom-2.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-[var(--radius-full)] bg-current",
        active
          ? "scale-100 opacity-100"
          : "scale-0 opacity-0 group-hover/link:scale-100 group-hover/link:opacity-100 group-focus-visible/link:scale-100 group-focus-visible/link:opacity-100",
        className
      )}
    />
  );
}
