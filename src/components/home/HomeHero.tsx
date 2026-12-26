import { homepageHeroConfig } from "@/config/homepage";
import { HERO_LAYER_TOKENS } from "@/lib/animations";
import { cn } from "@/lib/utils";
import { HeroBackground } from "./HeroBackground";
import { HeroDetails } from "./HeroDetails";
import { HeroEntrance } from "./HeroEntrance";
import { HeroPortrait, type ResolvedHeroPortraitAsset } from "./HeroPortrait";
import { HeroTypographyLayer } from "./HeroTypographyLayer";

/**
 * Fullscreen Cinematic Homepage Hero (Prompts 11–13 — Complete Hero Phase).
 *
 * Deliberate stacking architecture using design-system z-index tokens:
 * - Layer 01 (`--z-base`):       `HeroBackground` (studio-calibrated Neutral Grey `#999D9E`)
 * - Layer 03 (`--z-decorative`): `HeroPortrait` (centered portrait + upward parallax + subtle pointer depth)
 * - Layer 04 (`--z-preview`):    `HeroTypographyLayer` / `HeroNameMarquee` (monumental white `Sumit Thakur —`)
 * - Layer 05 (`--z-sticky`):     `HeroDetails` (flush LocationBadge + 3D AnimatedGlobe, HeroArrow,
 *                                HeroDesignation, optional verified HeroAvailability & global motion control)
 * - Layer 06 (`--z-header`):     Global `DesktopHeader` / `MobileHeader` (mounted persistently in RootLayout)
 * - Layer 07 (`--z-floating-nav`): Floating circular magnetic menu & curved drawer
 */
export interface HomeHeroProps {
  /** Optional server-resolved portrait override (e.g., real asset overriding demo asset) */
  portraitSrcOverride?: string | null;
  /** Server-resolved portrait metadata so the client bundle avoids importing all demo assets */
  portraitAsset?: ResolvedHeroPortraitAsset | null;
}

export function HomeHero({ portraitSrcOverride, portraitAsset }: HomeHeroProps = {}) {
  return (
    <HeroEntrance>
      {/* Authoritative semantic H1 for screen readers & search engines (non-duplicated by marquee) */}
      <h1 className="sr-only">{homepageHeroConfig.accessibleHeading}</h1>

      {/* Layer 01: Monochromatic studio backdrop */}
      <HeroBackground />

      {/* Layer 03: Centered full-height editorial portrait stage */}
      <HeroPortrait srcOverride={portraitSrcOverride} resolvedAsset={portraitAsset} />

      {/* Layer 05 Desktop 3-Zone Framing (>= 1024px): Left Location Badge + Right Designation */}
      <HeroDetails layout="desktop" />

      {/* Single authoritative foreground lower stack (ONE Marquee instance across all viewports) */}
      <div
        className={cn(
          "hero-foreground-stack pointer-events-none relative mt-auto flex flex-col justify-end pt-20 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:pt-0 lg:pb-[clamp(1.25rem,3.5vh,2.75rem)]",
          HERO_LAYER_TOKENS.foregroundMeta
        )}
      >
        {/* Layer 04: Dominant oversized personal name marquee (isolated scroll-drift layer) */}
        <HeroTypographyLayer className="hero-marquee-wrapper-spacing mb-4 md:mb-6 lg:mb-0" />

        {/* Dedicated Mobile & Tablet Bottom Bar (< 1024px) */}
        <HeroDetails layout="compact" />
      </div>
    </HeroEntrance>
  );
}
