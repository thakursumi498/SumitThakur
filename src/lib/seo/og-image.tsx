import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const OG_IMAGE_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_IMAGE_CONTENT_TYPE = "image/png";

const MONOGRAM_DATA_URI = `data:image/png;base64,${readFileSync(
  path.join(process.cwd(), "src/assets/brand/st-monogram-mark.png")
).toString("base64")}`;

export interface BrandOgImageOptions {
  readonly eyebrow: string;
  readonly badge: string;
  readonly title: string;
  readonly subtitle: string;
  readonly footerItems?: readonly string[];
}

function clampText(value: string, maxLength: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLength) return clean;
  const slice = clean.slice(0, maxLength - 1);
  const lastSpace = slice.lastIndexOf(" ");
  const boundary = lastSpace > Math.floor(maxLength * 0.6) ? slice.slice(0, lastSpace) : slice;
  return `${boundary.replace(/[,;:\-—\s]+$/, "")}…`;
}

/**
 * Reusable editorial Open Graph & Twitter card renderer (`1200 × 630` PNG, Phase 9.1 Sections 19–20).
 *
 * - Strictly renders trusted local strings and the local sculptural ST monogram (zero external fetches).
 * - Preserves portfolio palette: Charcoal `#1C1D20`, Pure White `#FFFFFF`, Neutral Grey `#999D9E`,
 *   and Electric Blue `#455CE9`.
 */
export function renderBrandOgImage(options: BrandOgImageOptions): ImageResponse {
  const safeTitle = clampText(options.title, 54);
  const safeSubtitle = clampText(options.subtitle, 130);
  const titleFontSize = safeTitle.length > 28 ? 56 : safeTitle.length > 18 ? 68 : 80;
  const footerItems =
    options.footerItems && options.footerItems.length > 0
      ? options.footerItems.slice(0, 4)
      : [siteConfig.name, siteConfig.primaryRole, siteConfig.location.display];

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#161618",
        color: "#FFFFFF",
        padding: "64px 76px",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      {/* Top Eyebrow Bar */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 20,
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          color: "#999D9E",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: 9999,
              backgroundColor: "#455CE9",
            }}
          />
          <span>{clampText(options.eyebrow, 42)}</span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "6px 18px 6px 8px",
            borderRadius: 9999,
            border: "1px solid rgba(255, 255, 255, 0.16)",
            color: "#FFFFFF",
            fontSize: 16,
            letterSpacing: "0.12em",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MONOGRAM_DATA_URI}
            alt=""
            width={24}
            height={24}
            style={{ width: 24, height: 24, borderRadius: 9999, objectFit: "cover" }}
          />
          <span>{clampText(options.badge, 24)}</span>
        </div>
      </div>

      {/* Center Display Heading + Sculptural ST Monogram */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 48,
          width: "100%",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 740 }}>
          <div
            style={{
              fontSize: titleFontSize,
              lineHeight: 1.04,
              letterSpacing: "-0.04em",
              fontWeight: 500,
              color: "#FFFFFF",
            }}
          >
            {safeTitle}
          </div>
          <div
            style={{
              fontSize: 27,
              lineHeight: 1.4,
              color: "#B5B7BA",
              letterSpacing: "-0.01em",
              maxWidth: 700,
            }}
          >
            {safeSubtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 240,
            height: 240,
            borderRadius: 32,
            border: "1px solid rgba(255, 255, 255, 0.14)",
            backgroundColor: "#141416",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={MONOGRAM_DATA_URI}
            alt="ST Monogram"
            width={240}
            height={240}
            style={{ width: 240, height: 240, objectFit: "cover" }}
          />
        </div>
      </div>

      {/* Bottom Accent Rule & Verified Metadata Footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          borderTop: "1px solid rgba(255, 255, 255, 0.16)",
          paddingTop: 26,
          fontSize: 19,
          color: "#999D9E",
        }}
      >
        <div style={{ display: "flex", gap: 28 }}>
          {footerItems.map((item) => (
            <span key={item}>{clampText(item, 42)}</span>
          ))}
        </div>

        <div
          style={{
            width: 48,
            height: 4,
            borderRadius: 9999,
            backgroundColor: "#455CE9",
          }}
        />
      </div>
    </div>,
    { ...OG_IMAGE_SIZE }
  );
}
