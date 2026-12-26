import { HERO_LAYER_TOKENS } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface HeroBackgroundProps {
  className?: string;
}

/**
 * Layer 01 — Monochromatic Neutral Grey (#999D9E studio key light) hero backdrop.
 * Avoids loud gradients, neon glows, or decorative noise while preserving WCAG AA
 * readability for pure white editorial typography and top navigation.
 */
export function HeroBackground({ className }: HeroBackgroundProps) {
  return (
    <div
      aria-hidden="true"
      data-hero-background=""
      className={cn("hero-studio-backdrop", HERO_LAYER_TOKENS.background, className)}
    />
  );
}
