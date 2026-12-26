import type { NextConfig } from "next";
import { buildSecurityHeaders } from "./src/lib/security/headers";
import { resolveIndexingEnabled } from "./src/lib/site-origin";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85, 90],
  },
  async headers() {
    const securityHeaders = [...buildSecurityHeaders(process.env)];
    const headerRules: { source: string; headers: { key: string; value: string }[] }[] = [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];

    if (!resolveIndexingEnabled()) {
      headerRules.push({
        source: "/:path*",
        headers: [
          {
            key: "X-Robots-Tag",
            value: "noindex, nofollow",
          },
        ],
      });
    } else if (process.env.NEXT_PUBLIC_RESUME_NOINDEX === "true") {
      for (const directory of ["resume", "documents"]) {
        headerRules.push({
          source: `/${directory}/:path*.pdf`,
          headers: [{ key: "X-Robots-Tag", value: "noindex" }],
        });
      }
    }

    return headerRules;
  },
};

export default nextConfig;
