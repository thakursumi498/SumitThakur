import { homepageHeroConfig } from "@/config/homepage";
import { cn } from "@/lib/utils";
import { HeroArrow } from "./HeroArrow";
import { HeroAvailability } from "./HeroAvailability";

export interface HeroDesignationProps {
  /** Compact spacing for mobile & tablet bottom composition vs spacious desktop editorial block */
  compact?: boolean;
  className?: string;
}

/**
 * Refined editorial professional designation block (Prompts 11 & 13 Section 13).
 * Displays intentional 2-line composition (`Software Engineer` / `& Creative Developer`),
 * refined diagonal `HeroArrow`, and optional verified `HeroAvailability`.
 */
export function HeroDesignation({ compact = false, className }: HeroDesignationProps) {
  const { designation, designationLines, location } = homepageHeroConfig;

  return (
    <div data-hero-designation="" className={cn("hero-designation-group text-left", className)}>
      {designation.showArrow ? (
        <HeroArrow size={compact ? 24 : 34} className={compact ? "mb-3" : "mb-7 lg:mb-10"} />
      ) : null}

      <p className="hero-designation-text">
        {designationLines.map((line) => (
          <span key={line} className="block overflow-hidden">
            <span data-hero-designation-line="" className="block whitespace-nowrap">
              {line}
            </span>
          </span>
        ))}
      </p>

      {/* Ultra-narrow mobile (< 375px): keep location visibly readable without crowding the globe */}
      {compact ? (
        <p aria-hidden="true" className="mt-1.5 text-[11px] text-white/85 min-[375px]:hidden">
          {location.fullLabel}
        </p>
      ) : null}

      {/* Verified-only availability status (renders null while unconfigured/hidden) */}
      <HeroAvailability className={compact ? "mt-2" : "mt-5"} />
    </div>
  );
}
