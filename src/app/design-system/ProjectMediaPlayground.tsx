"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { Container, Section, Stack } from "@/components/layout";
import { LaptopMockup } from "@/components/projects/devices/LaptopMockup";
import { BrowserMockup } from "@/components/projects/devices/BrowserMockup";
import { MultiDeviceShowcase } from "@/components/projects/devices/MultiDeviceShowcase";
import { PhoneShowcase } from "@/components/projects/devices/PhoneShowcase";
import { TabletMockup } from "@/components/projects/devices/TabletMockup";
import { ProjectCover } from "@/components/projects/case-study/ProjectCover";
import { ProjectExternalLinks } from "@/components/projects/case-study/ProjectExternalLinks";
import { ProjectHero } from "@/components/projects/case-study/ProjectHero";
import { AsymmetricMedia } from "@/components/projects/media/AsymmetricMedia";
import { FeatureMedia } from "@/components/projects/media/FeatureMedia";
import { FullWidthMedia } from "@/components/projects/media/FullWidthMedia";
import { ProjectGallery } from "@/components/projects/media/ProjectGallery";
import { ProjectImageGrid } from "@/components/projects/media/ProjectImageGrid";
import { ProjectLightboxProvider } from "@/components/projects/media/ProjectLightbox";
import { ProjectVideo } from "@/components/projects/media/ProjectVideo";
import { ProjectMediaImage } from "@/components/projects/media/ProjectMediaImage";
import { SectionHeading } from "@/components/shared";
import { Button, Eyebrow } from "@/components/ui";
import { defineProject } from "@/lib/projects";
import type {
  AsymmetricMediaLayout,
  ImageGridLayout,
  MultiDeviceComposition,
  PhoneComposition,
  Project,
  ProjectCoverVariant,
  ProjectImageAsset,
  ProjectVideoAsset,
} from "@/types";

/* ── Clearly labelled development fixtures (never published, never real screenshots) ───────── */
function devImage(
  id: string,
  label: string,
  width: number,
  height: number,
  bg = "#22242A",
  mobile = false
): ProjectImageAsset {
  const bar = Math.round(height * 0.07);
  const pad = Math.round(width * 0.05);
  const cards = mobile ? 2 : 3;
  const cardW = Math.round((width - pad * 2 - pad * (cards - 1)) / cards);
  const cardsSvg = Array.from({ length: cards })
    .map((_, i) => {
      const x = pad + i * (cardW + pad);
      return `<rect x='${x}' y='${Math.round(height * 0.62)}' width='${cardW}' height='${Math.round(height * 0.26)}' fill='rgba(255,255,255,0.07)'/>`;
    })
    .join("");
  const font = Math.round(width * (mobile ? 0.085 : 0.045));
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}' viewBox='0 0 ${width} ${height}'>` +
    `<rect width='100%' height='100%' fill='${bg}'/>` +
    `<rect x='${pad}' y='${pad}' width='${width - pad * 2}' height='${bar}' fill='rgba(255,255,255,0.1)'/>` +
    `<text x='${pad}' y='${Math.round(height * 0.38)}' font-family='Arial, sans-serif' font-size='${font}' fill='#ffffff'>DEV FIXTURE</text>` +
    `<text x='${pad}' y='${Math.round(height * 0.38) + font * 1.4}' font-family='Arial, sans-serif' font-size='${Math.round(font * 0.6)}' fill='#b5b7ba'>${label}</text>` +
    `<rect x='${pad}' y='${Math.round(height * 0.5)}' width='${Math.round(width * 0.32)}' height='${Math.round(bar * 0.5)}' fill='#455CE9'/>` +
    cardsSvg +
    `</svg>`;
  return {
    id,
    src: `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`,
    alt: `Development fixture placeholder: ${label}. Not a real project screenshot.`,
    width,
    height,
    caption: `Dev fixture — ${label}`,
  };
}

const DESKTOP_1 = devImage("dev-desktop-1", "Desktop interface 01", 1600, 1000, "#22242A");
const DESKTOP_2 = devImage("dev-desktop-2", "Desktop interface 02", 1600, 1000, "#1D2A3A");
const DESKTOP_3 = devImage("dev-desktop-3", "Desktop interface 03", 1600, 1000, "#2A2430");
const TALL_1 = devImage("dev-tall-1", "Tall capture for parallax overscan", 1600, 1500, "#243026");
const MOBILE = [
  devImage("dev-mobile-1", "Mobile screen 01", 780, 1690, "#22242A", true),
  devImage("dev-mobile-2", "Mobile screen 02", 780, 1690, "#1D2A3A", true),
  devImage("dev-mobile-3", "Mobile screen 03", 780, 1690, "#2A2430", true),
] as const;
const TABLET_L = devImage("dev-tablet-l", "Tablet landscape", 1600, 1200, "#26272B");
const TABLET_P = devImage("dev-tablet-p", "Tablet portrait", 1200, 1600, "#26272B");
const GALLERY = [
  devImage("dev-gal-1", "Gallery 01", 1600, 1000, "#22242A"),
  devImage("dev-gal-2", "Gallery 02", 1600, 1000, "#1D2A3A"),
  devImage("dev-gal-3", "Gallery 03", 1600, 1000, "#2A2430"),
  devImage("dev-gal-4", "Gallery 04", 1600, 1000, "#243026"),
  devImage("dev-gal-5", "Gallery 05", 1600, 1000, "#30262A"),
  devImage("dev-gal-6", "Gallery 06", 1600, 1000, "#26272B"),
] as const;
const BROKEN: ProjectImageAsset = {
  id: "dev-broken",
  src: "/images/projects/__dev-missing__/missing.webp",
  alt: "Intentionally missing development fixture image",
  width: 1600,
  height: 1000,
};

function makeFixtureProject(title: string, withMedia: boolean): Project {
  return defineProject({
    id: `dev-media-${title.toLowerCase().replace(/\s+/g, "-")}`,
    slug: "dev-media-fixture",
    title,
    subtitle: "Development fixture subtitle demonstrating the cinematic project hero.",
    summary: "Development fixture summary for the cinematic project media system.",
    primaryCategory: "Enterprise SaaS",
    categories: ["full-stack"],
    role: "Dev Fixture Role",
    year: "2026 (Fixture)",
    technologies: ["Fixture A", "Fixture B"],
    projectType: "Development Fixture",
    featured: false,
    published: false,
    displayOrder: 990,
    status: "completed",
    caseStudyStatus: "complete",
    theme: { coverBackground: "#1D222A" },
    assets: withMedia ? { cover: DESKTOP_1, mobileScreenshots: [MOBILE[0]], coverVideo: null } : {},
    links: {
      live: { label: "Live site", url: "https://example.com", type: "live", visibility: "public" },
    },
    seo: { schemaType: "WebApplication" },
  });
}

function Demo({
  index,
  title,
  note,
  children,
  controls,
}: {
  index: string;
  title: string;
  note?: string;
  children: ReactNode;
  controls?: ReactNode;
}) {
  return (
    <section className="space-y-5 border-t border-[var(--color-border)] pt-8" data-pm-demo={index}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Eyebrow index={index}>{title}</Eyebrow>
          {note ? (
            <p className="type-body-sm mt-2 max-w-2xl text-[var(--color-text-secondary)]">{note}</p>
          ) : null}
        </div>
        {controls ? <div className="flex flex-wrap gap-2">{controls}</div> : null}
      </div>
      <div>{children}</div>
    </section>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button
      variant={active ? "charcoal" : "outline"}
      size="sm"
      aria-pressed={active}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

/** Generates a real, silent, playable dev-fixture clip in the browser (no fabricated recordings shipped). */
function useDevFixtureVideo() {
  const [url, setUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "recording" | "ready" | "unsupported">("idle");
  const urlRef = useRef<string | null>(null);

  const generate = useCallback(async () => {
    if (typeof MediaRecorder === "undefined") {
      setStatus("unsupported");
      return;
    }
    setStatus("recording");
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 540;
    const ctx = canvas.getContext("2d");
    if (!ctx || typeof canvas.captureStream !== "function") {
      setStatus("unsupported");
      return;
    }
    const stream = canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const done = new Promise<void>((resolve) => (recorder.onstop = () => resolve()));
    recorder.start();
    const start = performance.now();
    const draw = () => {
      const t = (performance.now() - start) / 1000;
      ctx.fillStyle = "#1c1d20";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#455ce9";
      ctx.fillRect(60 + ((t * 220) % 700), 380, 160, 14);
      ctx.fillStyle = "#fff";
      ctx.font = "52px Arial";
      ctx.fillText("DEV FIXTURE VIDEO", 60, 220);
      ctx.fillStyle = "#b5b7ba";
      ctx.font = "26px Arial";
      ctx.fillText("Silent generated clip — not a project recording", 60, 270);
      if (t < 3) requestAnimationFrame(draw);
      else recorder.stop();
    };
    draw();
    await done;
    const blob = new Blob(chunks, { type: "video/webm" });
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(blob);
    setUrl(urlRef.current);
    setStatus("ready");
  }, []);

  useEffect(
    () => () => {
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );

  return { url, status, generate };
}

const COVER_VARIANTS: ProjectCoverVariant[] = [
  "full-bleed",
  "contained",
  "editorial",
  "laptop",
  "multi-device",
  "text-led",
];

/**
 * Development-only Section 36 playground for Prompt 18 (Cinematic Project Media System).
 * Uses the real production components with clearly labelled, generated dev fixtures.
 */
export function ProjectMediaPlayground() {
  const [reduced, setReduced] = useState(false);
  const [mobileFrame, setMobileFrame] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [longTitle, setLongTitle] = useState(false);
  const [coverVariant, setCoverVariant] = useState<ProjectCoverVariant>("full-bleed");
  const [phoneComposition, setPhoneComposition] = useState<PhoneComposition>("trio");
  const [multi, setMulti] = useState<MultiDeviceComposition>("laptop-phone");
  const [gridLayout, setGridLayout] = useState<ImageGridLayout>("60-40");
  const [asym, setAsym] = useState<AsymmetricMediaLayout>("large-left");
  const [decorativeVideo, setDecorativeVideo] = useState(false);
  const [showBroken, setShowBroken] = useState(false);
  const video = useDevFixtureVideo();

  const heroProject = useMemo(
    () =>
      makeFixtureProject(longTitle ? "AI Voice Calling Agent Automation Platform" : "Relay", true),
    [longTitle]
  );
  const coverProject = useMemo(() => {
    const base = makeFixtureProject("Cover Fixture", true);
    return defineProject({
      id: base.id,
      slug: base.slug,
      title: base.title,
      summary: base.summary,
      primaryCategory: base.primaryCategory,
      categories: base.categories,
      featured: false,
      published: false,
      displayOrder: 991,
      status: "completed",
      caseStudyStatus: "complete",
      theme: { coverBackground: "#1D222A" },
      assets:
        coverVariant === "text-led" ? {} : { cover: DESKTOP_1, mobileScreenshots: [MOBILE[0]] },
      cover: { variant: coverVariant, aspectRatio: "16:9", frameColour: "silver" },
      seo: { schemaType: "WebApplication" },
    });
  }, [coverVariant]);

  const videoAsset: ProjectVideoAsset | null = video.url
    ? {
        src: video.url,
        poster: DESKTOP_1.src,
        width: 960,
        height: 540,
        hasAudio: false,
        mode: decorativeVideo ? "decorative" : "demo",
        autoplay: decorativeVideo,
        description: "Silent generated development fixture clip with a moving blue bar.",
        caption: "Dev fixture clip",
      }
    : null;

  const frameStyle: CSSProperties = {
    ["--cs-bg" as string]: "#ffffff",
    ["--cs-fg" as string]: "#1c1d20",
    ["--cs-muted" as string]: "#66686b",
    ["--cs-border" as string]: "#d8d8d8",
    ["--cs-border-subtle" as string]: "rgba(28,29,32,0.14)",
    ["--cs-media-bg" as string]: "#f1f1f1",
    ["--cs-accent" as string]: "#455ce9",
  };

  return (
    <Section
      surface="off-white"
      spacing="lg"
      id="project-media-playground"
      aria-labelledby="ds-project-media-playground"
    >
      <Container>
        <Stack gap="xl">
          <SectionHeading
            id="ds-project-media-playground"
            index="36"
            eyebrow="Prompt 18 · Cinematic Project Media System"
            title="Heroes, Covers, Devices, Parallax, Gallery, Lightbox & Video"
            description="Production media components rendered with clearly labelled, generated development fixtures. No fixture is ever published; every demo uses the real reusable components."
          />

          <div className="flex flex-wrap items-center gap-3">
            <Chip active={reduced} onClick={() => setReduced((v) => !v)}>
              Motion: {reduced ? "Reduced (static)" : "Cinematic"}
            </Chip>
            <Chip active={mobileFrame} onClick={() => setMobileFrame((v) => !v)}>
              Viewport: {mobileFrame ? "390px mobile frame" : "Fluid desktop"}
            </Chip>
            <Button variant="blue" size="sm" onClick={() => setReplayKey((k) => k + 1)}>
              Replay entrances
            </Button>
          </div>

          <div
            data-preview-mobile={mobileFrame ? "true" : undefined}
            className={
              mobileFrame
                ? "mx-auto w-full max-w-[390px] overflow-hidden border border-[var(--color-border)] bg-white"
                : "w-full overflow-hidden border border-[var(--color-border)] bg-white"
            }
          >
            <ProjectLightboxProvider>
              <div key={replayKey} className="cs-page space-y-16 pb-16" style={frameStyle}>
                <div className="space-y-16 px-0">
                  <div className="cs-container pt-8">
                    <Demo
                      index="01"
                      title="Cinematic project hero + 04 circular Live site action"
                      note="Oversized fluid title, subtitle, editorial metadata and the circular magnetic external action."
                      controls={
                        <Chip active={longTitle} onClick={() => setLongTitle((v) => !v)}>
                          Title: {longTitle ? "Long (wraps)" : "Short"}
                        </Chip>
                      }
                    >
                      <div className="border border-[var(--color-border)] pb-10">
                        <ProjectHero
                          project={heroProject}
                          headingAs="h3"
                          showBackLink={false}
                          disableTransition
                          className="!pt-10"
                        />
                        <ProjectExternalLinks
                          project={heroProject}
                          overlapCover={false}
                          disableMotion={reduced}
                        />
                      </div>
                    </Demo>
                  </div>

                  <div>
                    <div className="cs-container">
                      <Demo
                        index="02"
                        title="Cinematic cover variants + 03 scale-normalization reveal"
                        controls={COVER_VARIANTS.map((v) => (
                          <Chip
                            key={v}
                            active={coverVariant === v}
                            onClick={() => setCoverVariant(v)}
                          >
                            {v}
                          </Chip>
                        ))}
                      >
                        <ProjectCover
                          key={`${coverVariant}-${replayKey}`}
                          project={coverProject}
                          priority={false}
                          disableMotion={reduced}
                          replayKey={replayKey}
                        />
                      </Demo>
                    </div>
                  </div>

                  <div className="cs-container">
                    <Demo
                      index="05"
                      title="Laptop mockup"
                      note="CSS/SVG-free frame; screenshot keeps its real aspect ratio."
                    >
                      <div className="cs-media-band p-6 md:p-12">
                        <LaptopMockup
                          screenshot={DESKTOP_1}
                          frameColour="charcoal"
                          enableLightbox
                        />
                      </div>
                    </Demo>
                  </div>

                  <div className="cs-container">
                    <Demo index="06" title="Browser mockup (light & dark chrome, no fake address)">
                      <div className="cs-media-band grid gap-8 p-6 md:grid-cols-2 md:p-12">
                        <BrowserMockup screenshot={DESKTOP_2} frameColour="light" enableLightbox />
                        <BrowserMockup
                          screenshot={DESKTOP_3}
                          frameColour="charcoal"
                          domainLabel="dev-fixture.local"
                        />
                      </div>
                    </Demo>
                  </div>

                  <div className="cs-container">
                    <Demo
                      index="07 + 08"
                      title="Phone mockup & multi-phone compositions"
                      note="Mobile: native horizontal scroll-snap row instead of unreadable tiny phones."
                      controls={(["single", "pair", "trio", "asymmetric"] as const).map((c) => (
                        <Chip
                          key={c}
                          active={phoneComposition === c}
                          onClick={() => setPhoneComposition(c)}
                        >
                          {c}
                        </Chip>
                      ))}
                    >
                      <div className="cs-media-band p-6 md:p-12">
                        <PhoneShowcase
                          key={phoneComposition}
                          screens={
                            phoneComposition === "single"
                              ? [MOBILE[0]]
                              : phoneComposition === "pair"
                                ? [MOBILE[0], MOBILE[1]]
                                : MOBILE
                          }
                          composition={phoneComposition}
                          enableLightbox
                          disableMotion={reduced}
                        />
                      </div>
                    </Demo>
                  </div>

                  <div className="cs-container">
                    <Demo
                      index="09"
                      title="Tablet + multi-device composition"
                      controls={(
                        [
                          "laptop-phone",
                          "browser-phone",
                          "tablet-phone",
                          "laptop-tablet-phone",
                          "dual-desktop",
                        ] as const
                      ).map((c) => (
                        <Chip key={c} active={multi === c} onClick={() => setMulti(c)}>
                          {c}
                        </Chip>
                      ))}
                    >
                      <div className="cs-media-band p-6 md:p-12">
                        <MultiDeviceShowcase
                          key={`${multi}-${replayKey}`}
                          composition={multi}
                          primary={DESKTOP_1}
                          secondary={DESKTOP_2}
                          tablet={multi === "laptop-tablet-phone" ? TABLET_P : TABLET_L}
                          phone={MOBILE[1]}
                          enableLightbox
                          disableMotion={reduced}
                        />
                      </div>
                      <div className="mt-8 grid gap-8 md:grid-cols-2">
                        <TabletMockup screenshot={TABLET_L} orientation="landscape" />
                        <div className="mx-auto w-full max-w-sm">
                          <TabletMockup screenshot={TABLET_P} orientation="portrait" />
                        </div>
                      </div>
                    </Demo>
                  </div>

                  <div>
                    <div className="cs-container">
                      <Demo
                        index="10"
                        title="Scroll-driven media parallax (overscan-safe)"
                        note="Tall capture cropped to 21:9 — travel is clamped to real image overscan and disabled when unsafe."
                      >
                        <span />
                      </Demo>
                    </div>
                    <FullWidthMedia
                      image={TALL_1}
                      layout="full-bleed"
                      aspectRatio="21:9"
                      enableParallax={!reduced}
                      enableReveal={!reduced}
                      enableLightbox
                      mediaNumber="01"
                      mediaLabel="Parallax full-bleed"
                    />
                  </div>

                  <div className="cs-container">
                    <Demo index="11" title="Full-width media (contained)">
                      <FullWidthMedia
                        image={DESKTOP_3}
                        layout="contained"
                        aspectRatio="21:9"
                        enableReveal={!reduced}
                        enableLightbox
                        mediaNumber="02"
                        mediaLabel="Contained reveal"
                      />
                    </Demo>
                  </div>

                  <div className="cs-container">
                    <Demo
                      index="12"
                      title="Editorial image grid"
                      controls={(
                        ["equal-2", "60-40", "large-supporting", "trio", "single-column"] as const
                      ).map((l) => (
                        <Chip key={l} active={gridLayout === l} onClick={() => setGridLayout(l)}>
                          {l}
                        </Chip>
                      ))}
                    >
                      <ProjectImageGrid
                        key={gridLayout}
                        images={
                          gridLayout === "trio"
                            ? [DESKTOP_1, DESKTOP_2, DESKTOP_3]
                            : gridLayout === "single-column"
                              ? [DESKTOP_1]
                              : [DESKTOP_1, DESKTOP_2]
                        }
                        layout={gridLayout}
                        enableReveal={!reduced}
                        enableLightbox
                      />
                    </Demo>
                  </div>

                  <div className="cs-container">
                    <Demo
                      index="13"
                      title="Asymmetric media composition + feature media"
                      controls={(["large-left", "large-right", "offset-pair", "trio"] as const).map(
                        (l) => (
                          <Chip key={l} active={asym === l} onClick={() => setAsym(l)}>
                            {l}
                          </Chip>
                        )
                      )}
                    >
                      <AsymmetricMedia
                        key={asym}
                        images={[DESKTOP_1, DESKTOP_2, DESKTOP_3]}
                        layout={asym}
                        enableReveal={!reduced}
                        enableLightbox
                      />
                      <div className="mt-16">
                        <FeatureMedia
                          image={DESKTOP_2}
                          title="Dev fixture feature"
                          summary="Verified feature copy appears here — fixtures never claim real product features."
                          placement="right"
                          enableReveal={!reduced}
                          enableLightbox
                          mediaNumber="03"
                          mediaLabel="Feature media"
                        />
                      </div>
                    </Demo>
                  </div>

                  <div className="cs-container">
                    <Demo
                      index="14 – 16"
                      title="Animated gallery, controls & fullscreen viewer"
                      note="Visitor-controlled: buttons, arrow keys, thumbnails, native swipe. Click an image to Expand."
                    >
                      <ProjectGallery
                        images={GALLERY}
                        aspectRatio="16:10"
                        label="Dev fixture gallery"
                      />
                    </Demo>
                  </div>

                  <div className="cs-container">
                    <Demo
                      index="17"
                      title="Project video"
                      note="A real silent clip is generated in-browser for testing (no recordings are published)."
                      controls={
                        <>
                          <Button
                            variant="blue"
                            size="sm"
                            onClick={() => void video.generate()}
                            disabled={video.status === "recording"}
                          >
                            {video.status === "recording" ? "Generating…" : "Generate dev clip"}
                          </Button>
                          <Chip
                            active={decorativeVideo}
                            onClick={() => setDecorativeVideo((v) => !v)}
                          >
                            Mode: {decorativeVideo ? "Decorative loop" : "Demo (native controls)"}
                          </Chip>
                        </>
                      }
                    >
                      {videoAsset ? (
                        <ProjectVideo
                          key={`${videoAsset.mode}-${video.url}`}
                          video={videoAsset}
                          title="Dev fixture clip"
                          mediaNumber="04"
                          mediaLabel="Video"
                        />
                      ) : (
                        <p className="type-body-sm text-[var(--color-text-secondary)]">
                          {video.status === "unsupported"
                            ? "MediaRecorder is unavailable in this browser."
                            : "Press “Generate dev clip” to create a playable silent fixture."}
                        </p>
                      )}
                    </Demo>
                  </div>

                  <div className="cs-container">
                    <Demo
                      index="18"
                      title="Missing-image fallback"
                      note="A failing src recovers to a neutral tile — never a broken-image icon."
                      controls={
                        <Chip active={showBroken} onClick={() => setShowBroken((v) => !v)}>
                          {showBroken ? "Hide missing image" : "Trigger missing image"}
                        </Chip>
                      }
                    >
                      {showBroken ? (
                        <div className="pm-frame" style={{ aspectRatio: "16 / 9" }}>
                          <ProjectMediaImage
                            asset={BROKEN}
                            sizes="(max-width: 768px) 94vw, 900px"
                          />
                        </div>
                      ) : (
                        <p className="type-body-sm text-[var(--color-text-secondary)]">
                          Opt-in: triggering a failing request logs one expected 404 in the console.
                        </p>
                      )}
                    </Demo>
                  </div>
                </div>
              </div>
            </ProjectLightboxProvider>
          </div>
        </Stack>
      </Container>
    </Section>
  );
}
