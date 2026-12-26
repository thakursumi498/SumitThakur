import Image from "next/image";
import { threeSceneConfig } from "@/lib/three/scene-config";
import { cn } from "@/lib/utils";

export interface SceneFallbackProps {
  /** True while the WebGL canvas is mounted on top and fully opaque */
  hiddenBehindCanvas?: boolean;
  /** Optional status caption for dev diagnostics (never displays raw error messages to visitors) */
  mode?: "initial" | "static" | "reduced-motion";
  className?: string;
}

/**
 * High-craft studio-lit sculptural ST Monogram visual / fallback (Phase 8.1 Section 22).
 *
 * When `threeSceneConfig.fallback.mode === "static-image"`, renders the bespoke
 * brushed-silver & gunmetal ST monogram studio render at 0ms with 0.00 CLS and no
 * WebGL overhead. Falls back to the procedural inline SVG when `mode === "procedural-svg"`.
 */
export function SceneFallback({
  hiddenBehindCanvas = false,
  mode = "initial",
  className,
}: SceneFallbackProps) {
  const { fallback } = threeSceneConfig;
  const useStudioImage = fallback.mode === "static-image" && Boolean(fallback.staticImageSrc);

  return (
    <div
      data-scene-fallback={mode}
      aria-hidden="true"
      className={cn(
        "three-fallback-layer",
        useStudioImage && "three-fallback-layer--studio",
        hiddenBehindCanvas && "three-fallback-layer--hidden",
        className
      )}
    >
      {useStudioImage && fallback.staticImageSrc ? (
        <Image
          src={fallback.staticImageSrc}
          alt=""
          fill
          sizes="(max-width: 1023px) 100vw, 56vw"
          quality={90}
          placeholder={fallback.blurDataURL ? "blur" : undefined}
          blurDataURL={fallback.blurDataURL}
          className="three-monogram-img"
        />
      ) : (
        <svg
          viewBox="0 0 640 480"
          fill="none"
          role="presentation"
          aria-hidden="true"
          focusable="false"
          className="three-fallback-svg"
        >
          <defs>
            {/* Ambient studio radial glow (subtle cobalt edge behind dark charcoal) */}
            <radialGradient id="stStudioHalo" cx="56%" cy="44%" r="52%">
              <stop offset="0%" stopColor="#455CE9" stopOpacity="0.24" />
              <stop offset="48%" stopColor="#262A36" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#1C1D20" stopOpacity="0" />
            </radialGradient>

            {/* Satin brushed chrome gradient for sculptural S ribbon */}
            <linearGradient
              id="stChromeRibbon"
              x1="170"
              y1="88"
              x2="465"
              y2="392"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="24%" stopColor="#D2D7E0" />
              <stop offset="50%" stopColor="#7C8393" />
              <stop offset="76%" stopColor="#E4E9F2" />
              <stop offset="92%" stopColor="#8CA1F8" />
              <stop offset="100%" stopColor="#455CE9" />
            </linearGradient>

            {/* Specular core highlight running along the S spine */}
            <linearGradient
              id="stChromeHighlight"
              x1="210"
              y1="115"
              x2="430"
              y2="365"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
              <stop offset="45%" stopColor="#E6ECFF" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#6D83FF" stopOpacity="0.65" />
            </linearGradient>

            {/* Dark anodized titanium for interlocking T beam */}
            <linearGradient
              id="stTitaniumBeam"
              x1="220"
              y1="120"
              x2="420"
              y2="375"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#474E5E" />
              <stop offset="35%" stopColor="#252933" />
              <stop offset="72%" stopColor="#191C22" />
              <stop offset="100%" stopColor="#3B4882" />
            </linearGradient>

            {/* Cobalt orbital framing ring */}
            <linearGradient
              id="stCobaltRing"
              x1="120"
              y1="140"
              x2="520"
              y2="340"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#455CE9" stopOpacity="0.22" />
              <stop offset="42%" stopColor="#7F95FF" stopOpacity="0.88" />
              <stop offset="70%" stopColor="#455CE9" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.25" />
            </linearGradient>

            <filter id="stSoftShadow" x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow
                dx="0"
                dy="18"
                stdDeviation="20"
                floodColor="#0B0C0E"
                floodOpacity="0.65"
              />
            </filter>
          </defs>

          {/* Studio backdrop glow */}
          <ellipse cx="332" cy="236" rx="236" ry="184" fill="url(#stStudioHalo)" />

          {/* Back arc of precision orbital cobalt ring */}
          <ellipse
            cx="320"
            cy="240"
            rx="188"
            ry="66"
            transform="rotate(-21 320 240)"
            stroke="url(#stCobaltRing)"
            strokeWidth="2.5"
            opacity="0.65"
          />

          {/* Interlocking machined T architecture (recessed behind S crossover) */}
          <g filter="url(#stSoftShadow)">
            {/* T horizontal crossbar */}
            <rect
              x="218"
              y="128"
              width="204"
              height="28"
              rx="10"
              fill="url(#stTitaniumBeam)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.2"
            />
            {/* T vertical spine */}
            <rect
              x="306"
              y="142"
              width="28"
              height="214"
              rx="10"
              fill="url(#stTitaniumBeam)"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="1.2"
            />
          </g>

          {/* Sculptural brushed-chrome S ribbon interlocking over T spine */}
          <g filter="url(#stSoftShadow)">
            <path
              d="M 386 154 C 378 118, 260 116, 250 166 C 242 208, 300 226, 326 240 C 354 256, 396 276, 386 320 C 374 366, 260 364, 248 326"
              stroke="url(#stChromeRibbon)"
              strokeWidth="34"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 386 154 C 378 118, 260 116, 250 166 C 242 208, 300 226, 326 240 C 354 256, 396 276, 386 320 C 374 366, 260 364, 248 326"
              stroke="url(#stChromeHighlight)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>

          {/* Front specular highlight arc of precision orbital ring */}
          <path
            d="M 148 308 A 188 66 -21 0 0 494 176"
            stroke={threeSceneConfig.accentColor}
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.82"
          />
        </svg>
      )}
      <span className="sr-only">{threeSceneConfig.fallback.label}</span>
    </div>
  );
}
