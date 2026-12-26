export interface AnalyticsEnvSignals {
  readonly nodeEnv?: string;
  readonly vercelEnv?: string;
  readonly vercelTargetEnv?: string;
  readonly enableAnalytics?: string;
  readonly enableSpeedInsights?: string;
  readonly debug?: string;
}

export interface PortfolioAnalyticsConfig {
  readonly provider: "vercel-web-analytics";
  readonly speedInsightsProvider: "vercel-speed-insights";
  readonly analyticsEnabled: boolean;
  readonly speedInsightsEnabled: boolean;
  readonly debugLoggingEnabled: boolean;
  readonly optOutStorageKey: string;
  readonly environment: "production" | "preview" | "development";
}

function parseExplicitEnable(value: string | undefined): boolean {
  if (!value) return false;
  const normalized = value.trim().toLowerCase();
  return normalized === "true" || normalized === "1" || normalized === "yes";
}

/**
 * Resolves strict opt-in activation policy for privacy-conscious analytics (Phase 10.1 Sections 24–25).
 *
 * - Development: ALWAYS disabled for external dispatch (optional local console debug only).
 * - Preview (`VERCEL_ENV === "preview"`): ALWAYS disabled so staging traffic never pollutes metrics.
 * - Production: Disabled by default until `NEXT_PUBLIC_ENABLE_ANALYTICS=true` is explicitly set
 *   by the portfolio owner after privacy review.
 * - Speed Insights is gated independently via `NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS=true`.
 */
export function resolveAnalyticsConfig(
  signals: AnalyticsEnvSignals = {
    nodeEnv: process.env.NODE_ENV,
    vercelEnv: process.env.VERCEL_ENV,
    vercelTargetEnv: process.env.VERCEL_TARGET_ENV,
    enableAnalytics: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS,
    enableSpeedInsights: process.env.NEXT_PUBLIC_ENABLE_SPEED_INSIGHTS,
    debug: process.env.NEXT_PUBLIC_ANALYTICS_DEBUG,
  }
): PortfolioAnalyticsConfig {
  const isProdNode = signals.nodeEnv === "production";
  const vercelEnv = signals.vercelEnv?.trim().toLowerCase();
  const productionTarget = !signals.vercelTargetEnv || signals.vercelTargetEnv === "production";
  const allowExternal = isProdNode && vercelEnv === "production" && productionTarget;
  const environment = allowExternal
    ? "production"
    : vercelEnv === "preview"
      ? "preview"
      : "development";

  return {
    provider: "vercel-web-analytics",
    speedInsightsProvider: "vercel-speed-insights",
    analyticsEnabled: allowExternal && parseExplicitEnable(signals.enableAnalytics),
    speedInsightsEnabled: allowExternal && parseExplicitEnable(signals.enableSpeedInsights),
    debugLoggingEnabled: !isProdNode && parseExplicitEnable(signals.debug),
    optOutStorageKey: "st-analytics-opt-out",
    environment,
  };
}

export const analyticsConfig: PortfolioAnalyticsConfig = resolveAnalyticsConfig();
