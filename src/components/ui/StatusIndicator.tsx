import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { AvailabilityState } from "@/types";

export type AvailabilityStatus =
  AvailabilityState | "available" | "selective" | "collaboration" | "hidden" | "limited";

export interface StatusIndicatorProps {
  /**
   * Availability state. When omitted, reads from `siteConfig.contact.availabilityState`
   * so components never invent or claim availability automatically.
   * Passing `"hidden"` cleanly suppresses output (`null`).
   */
  status?: AvailabilityStatus;
  /** Optional explicit label override. Falls back to verified status label. */
  label?: string;
  /** Subtle CSS ring pulse (never animates unavailable/hidden; halted under reduced motion or pause). */
  pulse?: boolean;
  /** External motion pause flag (e.g. hero motion control or offscreen pause). */
  paused?: boolean;
  /** Visual tone for light/dark or hero-neutral surfaces. */
  tone?: "default" | "hero";
  className?: string;
}

const defaultLabelMap: Record<Exclude<AvailabilityStatus, "hidden">, string> = {
  "available-work": "Available for work",
  "selected-projects": "Available for selected projects",
  "open-collaboration": "Open to collaborations",
  unavailable: "Currently unavailable",
  unconfigured: "Availability status pending verification",
  available: "Available for work",
  selective: "Available for selected projects",
  collaboration: "Open to collaborations",
  limited: "Available for selected projects",
};

const dotColorMap: Record<Exclude<AvailabilityStatus, "hidden">, string> = {
  "available-work": "bg-[#36B37E]",
  available: "bg-[#36B37E]",
  "selected-projects": "bg-[var(--color-electric-blue)]",
  selective: "bg-[var(--color-electric-blue)]",
  limited: "bg-[var(--color-electric-blue)]",
  "open-collaboration": "bg-[var(--color-electric-blue)]",
  collaboration: "bg-[var(--color-electric-blue)]",
  unavailable: "bg-[var(--color-neutral-grey)]",
  unconfigured: "bg-[var(--color-neutral-grey)]",
};

/**
 * Minimal editorial availability indicator (Prompt 04 foundation extended in Prompt 13).
 *
 * - Supports `available` (`#36B37E`), `selective`, `collaboration`, `unavailable`, and `hidden`.
 * - Never announces decorative pulse changes via `aria-live`.
 * - Automatically suppresses pulse for `unavailable` / `unconfigured` / `hidden` and
 *   honors `[data-motion-paused="true"]` + `prefers-reduced-motion: reduce`.
 */
export function StatusIndicator({
  status,
  label,
  pulse = false,
  paused = false,
  tone = "default",
  className,
}: StatusIndicatorProps) {
  const resolvedStatus: AvailabilityStatus = status ?? siteConfig.contact.availabilityState.value;

  if (resolvedStatus === "hidden") {
    return null;
  }

  const resolvedLabel = label ?? defaultLabelMap[resolvedStatus];
  const shouldPulse =
    pulse && resolvedStatus !== "unavailable" && resolvedStatus !== "unconfigured";

  return (
    <div
      data-status-indicator={resolvedStatus}
      data-motion-paused={paused ? "true" : "false"}
      className={cn(
        "type-body-sm inline-flex items-center gap-2.5",
        tone === "hero" ? "text-white/90" : "text-[var(--color-text-secondary)]",
        className
      )}
    >
      <span className="relative inline-flex h-2 w-2 shrink-0 items-center justify-center">
        {shouldPulse ? (
          <span
            aria-hidden="true"
            className={cn(
              "availability-pulse-ring absolute inset-0 rounded-[var(--radius-full)]",
              dotColorMap[resolvedStatus]
            )}
          />
        ) : null}
        <span
          aria-hidden="true"
          className={cn(
            "relative h-2 w-2 rounded-[var(--radius-full)]",
            dotColorMap[resolvedStatus]
          )}
        />
      </span>
      <span>{resolvedLabel}</span>
    </div>
  );
}
