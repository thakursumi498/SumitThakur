/**
 * Centralized Phase 8.4 Optional Feature Flags (Section 29).
 *
 * Flip any boolean here to disable the feature cleanly across routes,
 * navigation, keyboard shortcuts, and visual primitives without leaving
 * broken links or orphaned controls.
 *
 * Audio stays strictly disabled by default (`soundEnabled: false`, Section 27).
 */
export interface PortfolioFeatureFlags {
  readonly playgroundEnabled: boolean;
  readonly commandPaletteEnabled: boolean;
  readonly easterEggsEnabled: boolean;
  readonly customCursorEnabled: boolean;
  readonly microinteractionsEnabled: boolean;
  readonly webglEnabled: boolean;
  readonly soundEnabled: boolean;
}

export const featureFlags: PortfolioFeatureFlags = {
  playgroundEnabled: true,
  commandPaletteEnabled: true,
  easterEggsEnabled: true,
  customCursorEnabled: true,
  microinteractionsEnabled: true,
  webglEnabled: true,
  soundEnabled: false,
};

export function isFeatureEnabled(
  flag: keyof PortfolioFeatureFlags,
  overrides?: Partial<PortfolioFeatureFlags>
): boolean {
  if (overrides && typeof overrides[flag] === "boolean") {
    return overrides[flag]!;
  }
  return featureFlags[flag];
}
