import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { PortfolioAnalytics } from "@/components/analytics/PortfolioAnalytics";
import { GlobalFooter } from "@/components/footer";
import { GlobalNavigation } from "@/components/navigation";
import { AppProviders } from "@/components/providers";
import { analyticsConfig } from "@/config/analytics";
import { seoConfig } from "@/config/seo";
import { buildCanonicalUrl, resolveRobotsDirectives } from "@/lib/seo/canonical";
import "./globals.css";

const dmSans = localFont({
  src: "./fonts/dm-sans-latin.woff2",
  weight: "100 1000",
  variable: "--font-dm-sans",
  display: "swap",
});

const hasVerificationTokens = Boolean(seoConfig.verification.google || seoConfig.verification.bing);

export const metadata: Metadata = {
  metadataBase: new URL(seoConfig.siteUrl),
  applicationName: seoConfig.siteName,
  title: {
    default: seoConfig.defaultTitle,
    template: seoConfig.titleTemplate,
  },
  description: seoConfig.defaultDescription,
  keywords: [...seoConfig.keywords],
  authors: [{ name: seoConfig.authorName, url: buildCanonicalUrl("/about") }],
  creator: seoConfig.authorName,
  publisher: seoConfig.authorName,
  openGraph: {
    type: "website",
    locale: seoConfig.locale,
    url: buildCanonicalUrl("/"),
    siteName: seoConfig.siteName,
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: seoConfig.defaultTitle,
    description: seoConfig.defaultDescription,
  },
  robots: resolveRobotsDirectives(),
  ...(hasVerificationTokens
    ? {
        verification: {
          ...(seoConfig.verification.google ? { google: seoConfig.verification.google } : {}),
          ...(seoConfig.verification.bing
            ? { other: { "msvalidate.01": seoConfig.verification.bing } }
            : {}),
        },
      }
    : {}),
};

export const viewport: Viewport = {
  themeColor: "#1C1D20",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="en"
      className={dmSans.variable}
      data-analytics-enabled={analyticsConfig.analyticsEnabled ? "true" : undefined}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning className="flex min-h-dvh flex-col">
        <AppProviders>
          <a
            href="#main-content"
            data-skip-link=""
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[var(--z-modal)] focus:bg-[var(--color-accent)] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
          >
            Skip to main content
          </a>
          <GlobalNavigation />
          <div data-nav-page-content="" className="flex flex-1 flex-col">
            <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
              {children}
            </main>
            <GlobalFooter />
          </div>
          <PortfolioAnalytics
            analyticsEnabled={analyticsConfig.analyticsEnabled}
            speedInsightsEnabled={analyticsConfig.speedInsightsEnabled}
          />
        </AppProviders>
      </body>
    </html>
  );
}
