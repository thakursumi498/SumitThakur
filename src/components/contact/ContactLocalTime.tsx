import { LocalTime } from "@/components/shared/LocalTime";
import { cn } from "@/lib/utils";

export interface ContactLocalTimeProps {
  timeZone: string;
  label?: string;
  className?: string;
}

/**
 * Editorial local-time indicator for `/contact` (Phase 7.1 Section 15).
 * Delegates directly to the reusable hydration-safe `LocalTime` component.
 */
export function ContactLocalTime({
  timeZone,
  label = "Local Time",
  className,
}: ContactLocalTimeProps) {
  return (
    <LocalTime
      timeZone={timeZone}
      label={label}
      className={cn("gap-1.5", className)}
      timeClassName="ct-detail-value"
    />
  );
}
