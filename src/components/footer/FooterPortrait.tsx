import Image from "next/image";
import type { FooterPortraitData } from "@/types/footer";
import { cn } from "@/lib/utils";

export interface FooterPortraitProps {
  portrait: FooterPortraitData | null;
  className?: string;
}

/**
 * Editorial circular portrait beside the Global Footer CTA headline (Phase 7.5 Section 06).
 *
 * - Prefers approved personal photography; when using temporary demo studio photography,
 *   labels it honestly and never claims a placeholder model is Sumit Thakur.
 * - Lazy-loaded below the fold with tiny blur placeholder to prevent layout shift.
 */
export function FooterPortrait({ portrait, className }: FooterPortraitProps) {
  if (!portrait) return null;

  return (
    <div
      data-footer-portrait=""
      data-demo-asset={portrait.isDemo ? "true" : "false"}
      aria-hidden="true"
      className={cn("gf-portrait-wrap", className)}
    >
      <div className="gf-portrait-frame">
        <Image
          src={portrait.src}
          alt=""
          width={portrait.width}
          height={portrait.height}
          sizes="(max-width: 767px) 60px, 92px"
          loading="lazy"
          placeholder={portrait.blurDataURL ? "blur" : undefined}
          blurDataURL={portrait.blurDataURL}
          className="gf-portrait-img"
        />
      </div>
    </div>
  );
}
