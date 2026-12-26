import { cn } from "@/lib/utils";

export interface HeroArrowProps {
  size?: number;
  className?: string;
}

/**
 * Minimal geometric diagonal editorial arrow (Prompts 11 & 13 Sections 14–15).
 * Purely decorative directional cue paired above the professional designation;
 * strictly hidden from assistive technologies (`aria-hidden="true"`).
 * Responds with a restrained 4px diagonal nudge when its parent designation group is hovered
 * on fine-pointer desktops (zero endless bouncing).
 */
export function HeroArrow({ size = 34, className }: HeroArrowProps) {
  return (
    <span
      aria-hidden="true"
      data-hero-arrow=""
      className={cn("hero-arrow-cue inline-flex shrink-0 text-[var(--color-white)]", className)}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        <path
          d="M7 7L25 25M25 25V11M25 25H11"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
    </span>
  );
}
