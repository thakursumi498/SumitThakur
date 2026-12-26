import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

const MONOGRAM_DATA_URI = `data:image/png;base64,${readFileSync(
  path.join(process.cwd(), "src/assets/brand/st-monogram-mark.png")
).toString("base64")}`;

/**
 * Crisp `180 × 180` Apple Touch Icon rendering the sculptural brushed-silver & gunmetal
 * ST monogram matching `src/app/icon.svg`.
 */
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#141416",
      }}
    >
      <img
        src={MONOGRAM_DATA_URI}
        alt="ST Monogram"
        width={180}
        height={180}
        style={{ width: 180, height: 180, objectFit: "cover" }}
      />
    </div>,
    { ...size }
  );
}
