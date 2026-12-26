import { personalProfile, getVerifiedPublicSocials } from "@/config/profile";
import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import { featureFlags } from "@/lib/interactions/feature-flags";
import { isProductionOriginConfigured, resolveIndexingEnabled } from "@/lib/site-origin";
import { getBaseUrl } from "@/lib/utils";

export interface PortfolioSeoVerification {
  readonly google?: string;
  readonly bing?: string;
}

export interface PortfolioSeoConfig {
  readonly siteName: string;
  readonly siteUrl: string;
  readonly isProductionOriginConfigured: boolean;
  readonly defaultTitle: string;
  readonly titleTemplate: string;
  readonly defaultDescription: string;
  readonly defaultOgImage: string;
  readonly defaultOgImageAlt: string;
  readonly authorName: string;
  readonly professionalTitle: string;
  readonly locale: string;
  readonly language: string;
  readonly keywords: readonly string[];
  readonly socialProfiles: readonly string[];
  readonly indexingEnabled: boolean;
  readonly resumeIndexingEnabled: boolean;
  readonly playgroundIndexingEnabled: boolean;
  readonly verification: PortfolioSeoVerification;
}

export { isProductionOriginConfigured, resolveIndexingEnabled };

function readOptionalToken(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

const verifiedSocialUrls = getVerifiedPublicSocials(personalProfile)
  .map((social) => social.href)
  .filter((href): href is string => Boolean(href));

const googleToken = readOptionalToken(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION);
const bingToken = readOptionalToken(process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION);

/**
 * Single authoritative technical SEO configuration (Phase 9.1 Section 03).
 *
 * Reuses `siteConfig`, `personalProfile`, `resumeConfig`, and `featureFlags` without
 * duplicating personal information or inventing a production domain.
 */
export const seoConfig: PortfolioSeoConfig = {
  siteName: siteConfig.name,
  siteUrl: getBaseUrl(),
  isProductionOriginConfigured: isProductionOriginConfigured(),
  defaultTitle: siteConfig.seo.defaultTitle,
  titleTemplate: siteConfig.seo.titleTemplate,
  defaultDescription: siteConfig.seo.defaultDescription,
  defaultOgImage: "/opengraph-image",
  defaultOgImageAlt: siteConfig.seo.ogImageAlt,
  authorName: siteConfig.name,
  professionalTitle: siteConfig.primaryRole,
  locale: siteConfig.seo.locale,
  language: "en",
  keywords: [
    siteConfig.name,
    `${siteConfig.name} developer`,
    "Software Engineer",
    "Creative Developer",
    "Full-Stack Developer",
    "Next.js development",
    "React development",
    "AI automation",
    "SaaS development",
    "Custom web applications",
    siteConfig.location.city,
  ],
  socialProfiles: verifiedSocialUrls,
  indexingEnabled: resolveIndexingEnabled(),
  resumeIndexingEnabled: resumeConfig.visibility.allowSearchIndexing,
  playgroundIndexingEnabled: featureFlags.playgroundEnabled,
  verification: {
    ...(googleToken ? { google: googleToken } : {}),
    ...(bingToken ? { bing: bingToken } : {}),
  },
};
