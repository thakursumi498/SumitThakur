import { projectMediaConfig } from "@/config/project-media";

export interface ParallaxBounds {
  distance: number;
  disabled: boolean;
}

/**
 * Computes the maximum SAFE parallax travel (px, each side) for a media frame.
 *
 * - Caps at the configured desktop/mobile distance.
 * - Caps at `maximumOverscanRatio` of the frame height.
 * - Caps at the real image overscan: with the layer sized `H + 2d` and `object-fit: cover`,
 *   the image only fills the layer without extra cropping when `W / aspect >= H + 2d`.
 * - Returns `disabled: true` when the safe overscan is below `minimumSafeOverscanPx`.
 */
export function computeParallaxBounds(
  width: number,
  height: number,
  options: { naturalAspect?: number; simplified?: boolean; viewportWidth: number }
): ParallaxBounds {
  const cfg = projectMediaConfig.parallax;
  const isMobile = options.viewportWidth < cfg.mobileBreakpointPx;
  let target: number = isMobile || options.simplified ? cfg.mobileDistance : cfg.desktopDistance;

  target = Math.min(target, height * cfg.maximumOverscanRatio);

  if (options.naturalAspect && options.naturalAspect > 0) {
    const naturalHeight = width / options.naturalAspect;
    target = Math.min(target, (naturalHeight - height) / 2);
  }

  if (!Number.isFinite(target) || target < cfg.minimumSafeOverscanPx) {
    return { distance: 0, disabled: true };
  }

  return { distance: Math.floor(target), disabled: false };
}
