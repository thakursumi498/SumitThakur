import type { DemoAssetModeConfig, PortfolioAssetId, PortfolioAssetRecord } from "@/types/assets";

/**
 * Centralized Demo Asset Mode configuration.
 *
 * Set `useDemoAssets: false` once all authentic portraits and product screenshots have been
 * placed under `public/images/real/` (or assigned directly on `personalProfile` / project records).
 * While `preferRealAssets: true`, server-side resolvers automatically detect and prefer any real
 * asset saved at the matching `realSrc` path inside `public/images/real/...`.
 */
export const demoAssetConfig: DemoAssetModeConfig = {
  useDemoAssets: true,
  preferRealAssets: true,
  showDevDemoIndicators: false,
};

type PortfolioAssetSeed = Omit<
  PortfolioAssetRecord,
  "focalPoint" | "mobileFocalPoint" | "license" | "approvedForPublication"
> &
  Partial<
    Pick<
      PortfolioAssetRecord,
      "focalPoint" | "mobileFocalPoint" | "license" | "approvedForPublication"
    >
  >;

const DEMO_ASSET_LICENSE =
  "Original temporary portfolio demonstration asset (replace with authentic owner media prior to public launch)";

function defaultFocalPointForSeed(seed: PortfolioAssetSeed): {
  focalPoint: string;
  mobileFocalPoint?: string;
} {
  if (seed.id === "hero-portrait" || seed.id === "about-portrait") {
    return { focalPoint: "50% 16%", mobileFocalPoint: "50% 14%" };
  }
  if (seed.id === "contact-avatar") {
    return { focalPoint: "50% 20%" };
  }
  if (seed.id === "about-craft-detail") {
    return { focalPoint: "50% 45%" };
  }
  if (seed.aspectRatio === "9:16") {
    return { focalPoint: "50% 0%" };
  }
  return { focalPoint: "50% 50%" };
}

function finalizePortfolioAssets(
  seeds: Readonly<Record<PortfolioAssetId, PortfolioAssetSeed>>
): Readonly<Record<PortfolioAssetId, PortfolioAssetRecord>> {
  const entries = Object.entries(seeds).map(([key, seed]) => {
    const defaults = defaultFocalPointForSeed(seed);
    const record: PortfolioAssetRecord = {
      ...seed,
      focalPoint: seed.focalPoint ?? defaults.focalPoint,
      mobileFocalPoint: seed.mobileFocalPoint ?? defaults.mobileFocalPoint,
      license: seed.license ?? DEMO_ASSET_LICENSE,
      approvedForPublication: seed.approvedForPublication ?? !seed.isDemo,
    };
    return [key, record] as const;
  });

  return Object.fromEntries(entries) as Readonly<Record<PortfolioAssetId, PortfolioAssetRecord>>;
}

/**
 * Canonical typed registry of all 35 optimized WebP temporary demo assets.
 * Every entry declares explicit pixel dimensions, aspect ratios, focal points, tiny base64
 * WebP `blurDataURL` placeholders, drop-in `realSrc` paths, licensing, and honest `isDemo` /
 * `isConceptVisual` / `approvedForPublication` provenance flags.
 */
const RAW_PORTFOLIO_ASSETS: Readonly<Record<PortfolioAssetId, PortfolioAssetSeed>> = {
  "hero-portrait": {
    id: "hero-portrait",
    category: "profile",
    src: "/images/real/profile/hero-portrait.webp",
    realSrc: "/images/real/profile/hero-portrait.webp",
    alt: "Portrait of Sumit Thakur wearing glasses and a black button-down shirt beneath warm architectural lights",
    width: 682,
    height: 853,
    aspectRatio: "4:5",
    focalPoint: "50% 14%",
    mobileFocalPoint: "50% 12%",
    blurDataURL:
      "data:image/webp;base64,UklGRqIAAABXRUJQVlA4IJYAAABQBACdASoQABQAPsFOoEqnpCMhsAgA8BgJZgCdMoAlsA/RrV2ZzeEY0ylgAP6H0B8IwCq/WnbA5w8OOQ9DnFe0R1KsbLIdoqTAjMZ18sV8jyHKHvlSTBJTv3tRd7kCS97jiCn/1fy8O62QjZEdZYszQZkO3iInUC1Za6vAE4ykIJ2ZnMeLVEKnUeIHtgmGl0KOmCgAAAA=",
    isDemo: false,
    isConceptVisual: false,
    approvedForPublication: true,
    license: "All rights reserved — Sumit Thakur",
    source: "Owner-supplied authentic photograph",
    attribution: null,
    sizeKb: 51,
    replacementSpec: "1200×1500+ px (4:5 portrait), neutral #999D9E studio backdrop, WebP/AVIF",
  },
  "contact-avatar": {
    id: "contact-avatar",
    category: "profile",
    src: "/images/real/profile/contact-avatar.webp",
    realSrc: "/images/real/profile/contact-avatar.webp",
    alt: "Portrait avatar of Sumit Thakur",
    width: 480,
    height: 480,
    aspectRatio: "1:1",
    focalPoint: "50% 22%",
    blurDataURL:
      "data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAACwAgCdASoQABAAAsBIJbACdAdwLgE7LHChwZm6wwAA/BtpvrcNJbrh2PGc7b0P7wWkfyaftUEv7L8/C6+PcSUt6ESV1RUu5rbmjsNMzzybJUxdT9zKvjIWU++pZxtHgq9UUzlvrwP98xTDG/jzIjuFh+uNzb06k5wp1laKzF1ugAAA",
    isDemo: false,
    isConceptVisual: false,
    approvedForPublication: true,
    license: "All rights reserved — Sumit Thakur",
    source: "Owner-supplied authentic photograph",
    attribution: null,
    sizeKb: 28,
    replacementSpec: "480×480+ px (1:1 square), head-and-shoulders studio crop, WebP/AVIF",
  },
  "about-portrait": {
    id: "about-portrait",
    category: "about",
    src: "/images/real/about/about-portrait.webp",
    realSrc: "/images/real/about/about-portrait.webp",
    alt: "Editorial portrait of Sumit Thakur wearing glasses and a black button-down shirt beneath warm architectural lights",
    width: 682,
    height: 853,
    aspectRatio: "4:5",
    focalPoint: "50% 14%",
    mobileFocalPoint: "50% 12%",
    blurDataURL:
      "data:image/webp;base64,UklGRqIAAABXRUJQVlA4IJYAAABQBACdASoQABQAPsFOoEqnpCMhsAgA8BgJZgCdMoAlsA/RrV2ZzeEY0ylgAP6H0B8IwCq/WnbA5w8OOQ9DnFe0R1KsbLIdoqTAjMZ18sV8jyHKHvlSTBJTv3tRd7kCS97jiCn/1fy8O62QjZEdZYszQZkO3iInUC1Za6vAE4ykIJ2ZnMeLVEKnUeIHtgmGl0KOmCgAAAA=",
    isDemo: false,
    isConceptVisual: false,
    approvedForPublication: true,
    license: "All rights reserved — Sumit Thakur",
    source: "Owner-supplied authentic photograph",
    attribution: null,
    sizeKb: 51,
    replacementSpec: "1200×1500+ px (4:5 portrait), soft natural architectural light, WebP/AVIF",
  },
  "about-workspace": {
    id: "about-workspace",
    category: "about",
    src: "/images/demo/about/workspace-studio.webp",
    realSrc: "/images/real/about/workspace-studio.webp",
    alt: "Minimalist creative developer desk studio with laptop, notebook, ceramic cup, and architectural daylight shadows",
    width: 1600,
    height: 1066,
    aspectRatio: "3:2",
    blurDataURL:
      "data:image/webp;base64,UklGRloAAABXRUJQVlA4IE4AAADQAQCdASoQAAsAA8BgJYwCdABs52nkAAD+m+Nx9g+kib6brkz3NN8zrR3VIymlsJ7svQFS98cSvt7XH4TQFhcSUJSGyZZnzDlsM34AAAA=",
    isDemo: true,
    isConceptVisual: false,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 80,
    replacementSpec:
      "1600×1066+ px (3:2 landscape), real workspace/desk editorial photography, WebP",
  },
  "about-craft-detail": {
    id: "about-craft-detail",
    category: "about",
    src: "/images/demo/about/detail-craft.webp",
    realSrc: "/images/real/about/detail-craft.webp",
    alt: "Minimalist studio tabletop detail with aluminum laptop edge, ink wireframe grid sketches, and matte black pen",
    width: 1200,
    height: 1500,
    aspectRatio: "4:5",
    blurDataURL:
      "data:image/webp;base64,UklGRnIAAABXRUJQVlA4IGYAAAAQBACdASoQABQAPwForE6rJaQiMAgBYCAJZwDE2BeMsMwsD1fFXas86AD7ax1JLwFiWzUxAChgZWVmeESU8cdA8pgAMdPYNb5WdCWNK5odRJJs104s25Ae76KSUKuZmoh70iiAAAA=",
    isDemo: true,
    isConceptVisual: false,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 139,
    replacementSpec:
      "1200×1500+ px (4:5 vertical), tactile studio/craft process detail photo, WebP",
  },

  /* ── StaffSphere (Enterprise HR & Workforce Management SaaS) ───────────────────────────── */
  "staffsphere-thumb": {
    id: "staffsphere-thumb",
    category: "project",
    projectSlug: "staffsphere",
    src: "/images/demo/projects/staffsphere/thumb.webp",
    realSrc: "/images/real/projects/staffsphere/thumb.webp",
    alt: "StaffSphere illustrative enterprise workforce platform preview",
    width: 1200,
    height: 900,
    aspectRatio: "4:3",
    blurDataURL:
      "data:image/webp;base64,UklGRkwAAABXRUJQVlA4IEAAAADQAQCdASoQAAwAA8BgJaQAAudSgGH5AAD8MPa7vLO618EQxBmkXpNLzd/M9dqQ6FvmUusd3wq7XhRlS356QMAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 25,
    replacementSpec: "1200×900+ px (4:3), real StaffSphere studio-framed product preview, WebP",
  },
  "staffsphere-cover": {
    id: "staffsphere-cover",
    category: "project",
    projectSlug: "staffsphere",
    src: "/images/demo/projects/staffsphere/cover.webp",
    realSrc: "/images/real/projects/staffsphere/cover.webp",
    alt: "StaffSphere enterprise HR platform cover concept on matte charcoal surface",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRkgAAABXRUJQVlA4IDwAAADQAQCdASoQAAkAA8BgJaQAAujdqlbM8AD+0rF7va+rBqyO/tTzq15uG9VN8LvhKwg1wB1ZPzgK32hwAAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 26,
    replacementSpec: "1600×900+ px (16:9), real StaffSphere flagship hero cover, WebP",
  },
  "staffsphere-desktop-main": {
    id: "staffsphere-desktop-main",
    category: "project",
    projectSlug: "staffsphere",
    src: "/images/demo/projects/staffsphere/desktop-main.webp",
    realSrc: "/images/real/projects/staffsphere/desktop-main.webp",
    alt: "StaffSphere illustrative HR dashboard showing employee directory and attendance chart",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRi4AAABXRUJQVlA4ICIAAAAwAQCdASoQAAkAA8BgJaQAA3AA/vMWLYypDlnMlZYSeeAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 52,
    replacementSpec:
      "1600×900+ px (16:9), real StaffSphere primary desktop dashboard capture, WebP",
  },
  "staffsphere-desktop-detail": {
    id: "staffsphere-desktop-detail",
    category: "project",
    projectSlug: "staffsphere",
    src: "/images/demo/projects/staffsphere/desktop-detail.webp",
    realSrc: "/images/real/projects/staffsphere/desktop-detail.webp",
    alt: "StaffSphere illustrative workforce scheduling timeline and leave approval interface",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRjgAAABXRUJQVlA4ICwAAABwAQCdASoQAAkAA8BgJZ2HgAGIAAD+8grJuTzTq5z9esMeK5YfRSQ/+wgcAA==",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 45,
    replacementSpec: "1600×900+ px (16:9), real StaffSphere scheduling/workflow view capture, WebP",
  },
  "staffsphere-mobile": {
    id: "staffsphere-mobile",
    category: "project",
    projectSlug: "staffsphere",
    src: "/images/demo/projects/staffsphere/mobile-screen.webp",
    realSrc: "/images/real/projects/staffsphere/mobile-screen.webp",
    alt: "StaffSphere illustrative mobile employee check-in and shift schedule interface",
    width: 720,
    height: 1280,
    aspectRatio: "9:16",
    blurDataURL:
      "data:image/webp;base64,UklGRngAAABXRUJQVlA4IGwAAAAQBACdASoQABwAPwForE6rJaQiMAgBYCAJYwAAYf+A99EpyRkeJvMVAAD+6r7L4LBYPIvhTmueQXAmTT/Aw5B7N0/e7NWE51FYUHgFyUbR9MrfQg3ZImFu1+f8Y7lbm4irWzx1bn716k9sCAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 32,
    replacementSpec:
      "720×1280+ px (9:16 portrait), real StaffSphere mobile interface capture, WebP",
  },

  /* ── Relay (WhatsApp Business Automation & Campaigns) ──────────────────────────────────── */
  "relay-thumb": {
    id: "relay-thumb",
    category: "project",
    projectSlug: "relay",
    src: "/images/demo/projects/relay/thumb.webp",
    realSrc: "/images/real/projects/relay/thumb.webp",
    alt: "Relay illustrative WhatsApp business automation platform preview",
    width: 1200,
    height: 900,
    aspectRatio: "4:3",
    blurDataURL:
      "data:image/webp;base64,UklGRkYAAABXRUJQVlA4IDoAAACwAQCdASoQAAwAA8BgJZwAAujVHGYYAP7a17KSpkCZ5mTODTeSTvwc+23+0+XSWo7By/ryvLlu6FAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 33,
    replacementSpec: "1200×900+ px (4:3), real Relay studio-framed product preview, WebP",
  },
  "relay-cover": {
    id: "relay-cover",
    category: "project",
    projectSlug: "relay",
    src: "/images/demo/projects/relay/cover.webp",
    realSrc: "/images/real/projects/relay/cover.webp",
    alt: "Relay WhatsApp automation workflow and live chat preview concept on dark slate",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRlAAAABXRUJQVlA4IEQAAACwAQCdASoQAAkAA8BgJZwAAuQgDYygAP6tn4Vt3ijntjKvTw76qKGXQfwWu1RbrIAyK1NG7ERlixnz91nySzLMYl4AAA==",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 37,
    replacementSpec: "1600×900+ px (16:9), real Relay flagship hero cover, WebP",
  },
  "relay-desktop-main": {
    id: "relay-desktop-main",
    category: "project",
    projectSlug: "relay",
    src: "/images/demo/projects/relay/desktop-main.webp",
    realSrc: "/images/real/projects/relay/desktop-main.webp",
    alt: "Relay illustrative visual campaign flow builder with connected trigger and template nodes",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRiYAAABXRUJQVlA4IBoAAAAwAQCdASoQAAkAA8BgJaQAA3AA/vMVFRYAAA==",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 67,
    replacementSpec: "1600×900+ px (16:9), real Relay visual flow builder screenshot, WebP",
  },
  "relay-desktop-detail": {
    id: "relay-desktop-detail",
    category: "project",
    projectSlug: "relay",
    src: "/images/demo/projects/relay/desktop-detail.webp",
    realSrc: "/images/real/projects/relay/desktop-detail.webp",
    alt: "Relay illustrative WhatsApp campaign broadcasts and unified conversation inbox",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRjIAAABXRUJQVlA4ICYAAACwAQCdASoQAAkAA8BgJaQAAu053bwAAP72CeBkwWQvWznn8YAAAA==",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 92,
    replacementSpec: "1600×900+ px (16:9), real Relay broadcast campaigns & inbox screenshot, WebP",
  },
  "relay-mobile": {
    id: "relay-mobile",
    category: "project",
    projectSlug: "relay",
    src: "/images/demo/projects/relay/mobile-screen.webp",
    realSrc: "/images/real/projects/relay/mobile-screen.webp",
    alt: "Relay illustrative mobile WhatsApp automated business conversation screen",
    width: 720,
    height: 1280,
    aspectRatio: "9:16",
    blurDataURL:
      "data:image/webp;base64,UklGRnYAAABXRUJQVlA4IGoAAADQAwCdASoQABwAPwFqrU6rJiQiMAgBYCAJZQAAXK/lAzv2pUM/HwAA/uskd+eY8CAvPUkwkf5tGP0qhWBKtCRsOsixOPiOjsNqaIV1vgEvhwWu+Bm4AeYQEFqWnSFB+P7RJdUcNn4jkAAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 49,
    replacementSpec: "720×1280+ px (9:16 portrait), real Relay mobile conversation capture, WebP",
  },

  /* ── Property25 (Real Estate Marketplace) ──────────────────────────────────────────────── */
  "property25-thumb": {
    id: "property25-thumb",
    category: "project",
    projectSlug: "property25",
    src: "/images/demo/projects/property25/thumb.webp",
    realSrc: "/images/real/projects/property25/thumb.webp",
    alt: "Property25 illustrative architectural real estate marketplace preview",
    width: 1200,
    height: 900,
    aspectRatio: "4:3",
    blurDataURL:
      "data:image/webp;base64,UklGRmAAAABXRUJQVlA4IFQAAAAQAgCdASoQAAwAA8BgJZwAEmAKT+V56mgAAOJ+1TjiXB3IdQo33DGNjbBvp1G/b+8t5M2KdahrW/aiR7//fVxL688IFi9VRydLeiI1d8UdOyI4AAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 66,
    replacementSpec: "1200×900+ px (4:3), real Property25 editorial listing preview, WebP",
  },
  "property25-cover": {
    id: "property25-cover",
    category: "project",
    projectSlug: "property25",
    src: "/images/demo/projects/property25/cover.webp",
    realSrc: "/images/real/projects/property25/cover.webp",
    alt: "Property25 luxury architectural residence marketplace cover concept",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAADQAQCdASoQAAkAA8BgJaQAAujcn2vUAAD+rekyPBqZRe9zeHdvrkWMdr6z+80fe+sxeneC5+Hbyc20w3Q7JHUKBAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 67,
    replacementSpec: "1600×900+ px (16:9), real Property25 flagship cover visual, WebP",
  },
  "property25-desktop-main": {
    id: "property25-desktop-main",
    category: "project",
    projectSlug: "property25",
    src: "/images/demo/projects/property25/desktop-main.webp",
    realSrc: "/images/real/projects/property25/desktop-main.webp",
    alt: "Property25 illustrative property search grid with neighborhood map panel",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRkQAAABXRUJQVlA4IDgAAACQAQCdASoQAAkAA8BgJZwAAtyJGzQA/uevnoW9aGNx90e11b9+tgr3XbLAsV2BH7/RkwsrYAAAAA==",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 124,
    replacementSpec: "1600×900+ px (16:9), real Property25 search & map directory capture, WebP",
  },
  "property25-desktop-detail": {
    id: "property25-desktop-detail",
    category: "project",
    projectSlug: "property25",
    src: "/images/demo/projects/property25/desktop-detail.webp",
    realSrc: "/images/real/projects/property25/desktop-detail.webp",
    alt: "Property25 illustrative residence detail interface with architectural gallery and floor plan",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAACwAQCdASoQAAkAA8BgJZQAAubjsHxiAPyPlikHXzacAcV9zc+AHhps95GoT0w4yB3zZAWwN2aW5dtnFONY6h3GN+ZeAAAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 100,
    replacementSpec: "1600×900+ px (16:9), real Property25 property detail page capture, WebP",
  },
  "property25-mobile": {
    id: "property25-mobile",
    category: "project",
    projectSlug: "property25",
    src: "/images/demo/projects/property25/mobile-screen.webp",
    realSrc: "/images/real/projects/property25/mobile-screen.webp",
    alt: "Property25 illustrative mobile property listing and viewing request screen",
    width: 720,
    height: 1280,
    aspectRatio: "9:16",
    blurDataURL:
      "data:image/webp;base64,UklGRogAAABXRUJQVlA4IHwAAADwAwCdASoQABwAPwForE6rJaQiMAgBYCAJZwAAW8vHTmSiOrGyuUaAAP7vuxjEVRdLHc6NUnMqf8b4bXCVwLf32BexAVBbWK4qDPJ1GnR0+RjTJoAn/ttThrAntdAnaFfokfyhvn/1Xwdkilb27Pr7X07+f83VsvY4gAAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 70,
    replacementSpec: "720×1280+ px (9:16 portrait), real Property25 mobile listing capture, WebP",
  },

  /* ── AI Voice Calling Agent (Conversational AI) ────────────────────────────────────────── */
  "ai-voice-thumb": {
    id: "ai-voice-thumb",
    category: "project",
    projectSlug: "ai-voice-calling-agent",
    src: "/images/demo/projects/ai-voice-agent/thumb.webp",
    realSrc: "/images/real/projects/ai-voice-agent/thumb.webp",
    alt: "AI Voice Calling Agent illustrative conversational audio preview",
    width: 1200,
    height: 900,
    aspectRatio: "4:3",
    blurDataURL:
      "data:image/webp;base64,UklGRjgAAABXRUJQVlA4ICwAAADQAQCdASoQAAwAA8BgJZQCdAEPDLM44AD+9XBrX5qTsUS+UmQY6jbAx2QAAA==",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 32,
    replacementSpec: "1200×900+ px (4:3), real AI Voice Calling Agent preview visual, WebP",
  },
  "ai-voice-cover": {
    id: "ai-voice-cover",
    category: "project",
    projectSlug: "ai-voice-calling-agent",
    src: "/images/demo/projects/ai-voice-agent/cover.webp",
    realSrc: "/images/real/projects/ai-voice-agent/cover.webp",
    alt: "AI Voice Calling Agent acoustic waveform and live transcript cover concept",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRjYAAABXRUJQVlA4ICoAAAAQAgCdASoQAAkAA8BgJZwC7AERHz1OSmgAAP71dJVKb376kYxw87Q2gAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 34,
    replacementSpec: "1600×900+ px (16:9), real AI Voice Calling Agent flagship cover, WebP",
  },
  "ai-voice-desktop-main": {
    id: "ai-voice-desktop-main",
    category: "project",
    projectSlug: "ai-voice-calling-agent",
    src: "/images/demo/projects/ai-voice-agent/desktop-main.webp",
    realSrc: "/images/real/projects/ai-voice-agent/desktop-main.webp",
    alt: "AI Voice Calling Agent illustrative dark-mode live call console and transcript viewer",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRioAAABXRUJQVlA4IB4AAAAwAQCdASoQAAkAA8BgJaQAA3AA/vDs3dTKqFWgoAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 70,
    replacementSpec: "1600×900+ px (16:9), real AI Voice live call console capture, WebP",
  },
  "ai-voice-desktop-detail": {
    id: "ai-voice-desktop-detail",
    category: "project",
    projectSlug: "ai-voice-calling-agent",
    src: "/images/demo/projects/ai-voice-agent/desktop-detail.webp",
    realSrc: "/images/real/projects/ai-voice-agent/desktop-detail.webp",
    alt: "AI Voice Calling Agent illustrative prompt editor and webhook call-flow studio",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRiwAAABXRUJQVlA4ICAAAAAwAQCdASoQAAkAA8BgJZwAA3AA/vDcylA6ZVP23QcAAA==",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 83,
    replacementSpec: "1600×900+ px (16:9), real AI Voice agent configuration studio capture, WebP",
  },
  "ai-voice-mobile": {
    id: "ai-voice-mobile",
    category: "project",
    projectSlug: "ai-voice-calling-agent",
    src: "/images/demo/projects/ai-voice-agent/mobile-screen.webp",
    realSrc: "/images/real/projects/ai-voice-agent/mobile-screen.webp",
    alt: "AI Voice Calling Agent illustrative mobile active call waveform and transcript screen",
    width: 720,
    height: 1280,
    aspectRatio: "9:16",
    blurDataURL:
      "data:image/webp;base64,UklGRl4AAABXRUJQVlA4IFIAAABwAwCdASoQABwAPwForE6rJaQiMAgBYCAJZwAAhAfqHX7HI0AA/u8CTYB57Tw5m/be8kwOEQST86KAFzOU5yMLZAAgz+Ama/VUg3PzAAIeAAAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 36,
    replacementSpec: "720×1280+ px (9:16 portrait), real AI Voice mobile call capture, WebP",
  },

  /* ── Portmic (Podcast Services & Bookings Platform) ────────────────────────────────────── */
  "portmic-thumb": {
    id: "portmic-thumb",
    category: "project",
    projectSlug: "portmic",
    src: "/images/demo/projects/portmic/thumb.webp",
    realSrc: "/images/real/projects/portmic/thumb.webp",
    alt: "Portmic illustrative podcast studio booking platform preview",
    width: 1200,
    height: 900,
    aspectRatio: "4:3",
    blurDataURL:
      "data:image/webp;base64,UklGRlIAAABXRUJQVlA4IEYAAADwAQCdASoQAAwAA8BgJZwAAv922/IOuQAA/vESnI7Gxk/kgvdoX3LJeZVsi63p5buJFGdqcUSldYSoJZTAFyvicrlVKHAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 56,
    replacementSpec: "1200×900+ px (4:3), real Portmic podcast platform preview, WebP",
  },
  "portmic-cover": {
    id: "portmic-cover",
    category: "project",
    projectSlug: "portmic",
    src: "/images/demo/projects/portmic/cover.webp",
    realSrc: "/images/real/projects/portmic/cover.webp",
    alt: "Portmic broadcast condenser microphone and studio reservation concept",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAADwAQCdASoQAAkAA8BgJaQAAxdGvMelmAAA/vF/SpGJOEmvwcMpvCPJK++lIUZMW9sU2t7wXQXHeowp2zJtU+cAAAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 61,
    replacementSpec: "1600×900+ px (16:9), real Portmic studio cover visual, WebP",
  },
  "portmic-desktop-main": {
    id: "portmic-desktop-main",
    category: "project",
    projectSlug: "portmic",
    src: "/images/demo/projects/portmic/desktop-main.webp",
    realSrc: "/images/real/projects/portmic/desktop-main.webp",
    alt: "Portmic illustrative recording studio directory and time-slot reservation UI",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRk4AAABXRUJQVlA4IEIAAADQAQCdASoQAAkAA8BgJZQCw7ENF4PgAAD+8hKf1nqX41nWyylCtVQm6bvSSAFBgX/ECg1oyc2b1GlFs3riaDgAAAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 105,
    replacementSpec:
      "1600×900+ px (16:9), real Portmic booking calendar & studio list capture, WebP",
  },
  "portmic-desktop-detail": {
    id: "portmic-desktop-detail",
    category: "project",
    projectSlug: "portmic",
    src: "/images/demo/projects/portmic/desktop-detail.webp",
    realSrc: "/images/real/projects/portmic/desktop-detail.webp",
    alt: "Portmic illustrative podcast post-production waveform timeline and gear breakdown UI",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRjQAAABXRUJQVlA4ICgAAABQAQCdASoQAAkAA8BgJaQABAAAAP7xiWSrmIEbWszQ30XwcY+ATAAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 89,
    replacementSpec: "1600×900+ px (16:9), real Portmic production services & package view, WebP",
  },
  "portmic-mobile": {
    id: "portmic-mobile",
    category: "project",
    projectSlug: "portmic",
    src: "/images/demo/projects/portmic/mobile-screen.webp",
    realSrc: "/images/real/projects/portmic/mobile-screen.webp",
    alt: "Portmic illustrative mobile acoustic booth booking interface",
    width: 720,
    height: 1280,
    aspectRatio: "9:16",
    blurDataURL:
      "data:image/webp;base64,UklGRqAAAABXRUJQVlA4IJQAAAAwBACdASoQABwAPwFqrU8rJaQiMAgBYCAJZQAFEALtuqpBeKkO3S1oREAA/u3Y0S2gaQ48OW6AeqQrud0sPk7hU2WPtmph7dPvgmzeYygSfjLRnOL2J/V8G0tr1oP24htd7G1sACBwKR58L/5ZswcNS0AHqvTP6je6tz1QoAR9ga4EOU7hUaj4HN3RWoumlY8HgAAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 47,
    replacementSpec: "720×1280+ px (9:16 portrait), real Portmic mobile reservation capture, WebP",
  },

  /* ── Oops We Did It (Technology & Digital Solutions Brand) ─────────────────────────────── */
  "oops-thumb": {
    id: "oops-thumb",
    category: "project",
    projectSlug: "oops-we-did-it",
    src: "/images/demo/projects/oops-we-did-it/thumb.webp",
    realSrc: "/images/real/projects/oops-we-did-it/thumb.webp",
    alt: "Oops We Did It illustrative Swiss-editorial digital brand preview",
    width: 1200,
    height: 900,
    aspectRatio: "4:3",
    blurDataURL:
      "data:image/webp;base64,UklGRooAAABXRUJQVlA4IH4AAADwAQCdASoQAAwAA8BgJaQAD4ALHOR/rAAAzfApDCNVrHfpCO9hcz/3uJtxNBkE/Wcpj2Lqf9dc4r+X5z8pcVGN/038E0qRNDyirkMncSydzvqJm9OFPbvK6LGsPbsa4g6AvXhmoISVrqAPXPeYucmu3/9iLsL6plxn3EHAAAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 20,
    replacementSpec: "1200×900+ px (4:3), real Oops We Did It brand thumbnail, WebP",
  },
  "oops-cover": {
    id: "oops-cover",
    category: "project",
    projectSlug: "oops-we-did-it",
    src: "/images/demo/projects/oops-we-did-it/cover.webp",
    realSrc: "/images/real/projects/oops-we-did-it/cover.webp",
    alt: "Oops We Did It bold monochrome typographic brand cover concept",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRmIAAABXRUJQVlA4IFYAAADwAQCdASoQAAkAA8BgJaQAD4ALF8YKIIAA+5n4P4J/tFJLXwJkydddLmPiombdef+IS76nUoVBGkkl6b3R+L6J9jYM9353yu/iQFzO9XDNPHerBwAAAA==",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 26,
    replacementSpec: "1600×900+ px (16:9), real Oops We Did It hero brand cover, WebP",
  },
  "oops-desktop-main": {
    id: "oops-desktop-main",
    category: "project",
    projectSlug: "oops-we-did-it",
    src: "/images/demo/projects/oops-we-did-it/desktop-main.webp",
    realSrc: "/images/real/projects/oops-we-did-it/desktop-main.webp",
    alt: "Oops We Did It illustrative minimalist digital agency flagship homepage UI",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRlQAAABXRUJQVlA4IEgAAADQAQCdASoQAAkAA8BgJaQAAuzW2GouvAD+6zayOcVbWXpfKyUuF+jUOHhIx4tmzvwe/ukYtSmRjx/5TITtbpisfREqxXAAAAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 36,
    replacementSpec: "1600×900+ px (16:9), real Oops We Did It flagship site screenshot, WebP",
  },
  "oops-desktop-detail": {
    id: "oops-desktop-detail",
    category: "project",
    projectSlug: "oops-we-did-it",
    src: "/images/demo/projects/oops-we-did-it/desktop-detail.webp",
    realSrc: "/images/real/projects/oops-we-did-it/desktop-detail.webp",
    alt: "Oops We Did It illustrative Swiss brand identity and design token specimen UI",
    width: 1600,
    height: 900,
    aspectRatio: "16:9",
    blurDataURL:
      "data:image/webp;base64,UklGRmYAAABXRUJQVlA4IFoAAADwAQCdASoQAAkAA8BgJQAJwADwsq27qOAA/vBKUx9rhGvTTaV57UTR/MlbPsPkhsMu3WDouFjRr36Z0KN9+UDy4CZGyEVG9DDAd5EwihqyuzKfplX71tgQAAA=",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 59,
    replacementSpec: "1600×900+ px (16:9), real Oops We Did It brand system capture, WebP",
  },
  "oops-mobile": {
    id: "oops-mobile",
    category: "project",
    projectSlug: "oops-we-did-it",
    src: "/images/demo/projects/oops-we-did-it/mobile-screen.webp",
    realSrc: "/images/real/projects/oops-we-did-it/mobile-screen.webp",
    alt: "Oops We Did It illustrative mobile Swiss typography landing screen",
    width: 720,
    height: 1280,
    aspectRatio: "9:16",
    blurDataURL:
      "data:image/webp;base64,UklGRqYAAABXRUJQVlA4IJoAAAAwBACdASoQABwAPwFqrU6rJiQiMAgBYCAJaQAD5FISOJCrq2ART8ozuAAA/u1iLQWM1pLp1igEz5fTLTSjyiy2/MW9xQ3o5JdHzw62iN4QjOHrIv9zo32uTmaJPBWjJEUKa/GTocb+WBkkUrdUb4r3B6hQLtSa7wFglNRm2HiYxo3dRDJj/+jwPek7XlsubuPAacSpZ6rAAAAA",
    isDemo: true,
    isConceptVisual: true,
    source: "Original AI-generated temporary demo asset (Nano Banana)",
    attribution: null,
    sizeKb: 35,
    replacementSpec: "720×1280+ px (9:16 portrait), real Oops We Did It mobile experience, WebP",
  },
};

export const PORTFOLIO_ASSETS: Readonly<Record<PortfolioAssetId, PortfolioAssetRecord>> =
  finalizePortfolioAssets(RAW_PORTFOLIO_ASSETS);
