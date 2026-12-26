export function parseHttpOrigin(value: string | undefined | null): URL | null {
  const rawUrl = value?.trim();
  if (!rawUrl || !/^https?:\/\/[^/?#\\]+\/?$/i.test(rawUrl)) return null;

  try {
    const url = new URL(rawUrl);
    if ((url.protocol === "http:" || url.protocol === "https:") && url.href === `${url.origin}/`) {
      return url;
    }
  } catch {
    // Optional configuration can be absent or malformed in local and preview builds.
  }

  return null;
}

export function isProductionOriginConfigured(rawUrl = process.env.NEXT_PUBLIC_SITE_URL): boolean {
  const url = parseHttpOrigin(rawUrl);
  return Boolean(
    url &&
    url.protocol === "https:" &&
    !url.port &&
    /\.[a-z][a-z\d-]*$/i.test(url.hostname) &&
    !/(?:^|\.)(?:localhost|local|vercel\.app)$/i.test(url.hostname)
  );
}

export interface IndexingEnvSignals {
  readonly nextPublicEnableIndexing?: string;
  readonly siteUrl?: string;
  readonly vercelEnv?: string;
  readonly vercelTargetEnv?: string;
  readonly nodeEnv?: string;
}

export function resolveIndexingEnabled({
  nextPublicEnableIndexing = process.env.NEXT_PUBLIC_ENABLE_INDEXING,
  siteUrl = process.env.NEXT_PUBLIC_SITE_URL,
  vercelEnv = process.env.VERCEL_ENV,
  vercelTargetEnv = process.env.VERCEL_TARGET_ENV,
  nodeEnv = process.env.NODE_ENV,
}: IndexingEnvSignals = {}): boolean {
  return (
    nodeEnv === "production" &&
    (!vercelEnv || vercelEnv === "production") &&
    (!vercelTargetEnv || vercelTargetEnv === "production") &&
    /^(true|1|yes)$/i.test(nextPublicEnableIndexing?.trim() ?? "") &&
    isProductionOriginConfigured(siteUrl)
  );
}
