"use client";

import Image from "next/image";
import type { PublishedService } from "@/types/service";
import { cn } from "@/lib/utils";

export interface ServiceVisualShowcaseProps {
  service: PublishedService;
  surface?: "light" | "dark";
  className?: string;
}

/**
 * Art-Directed Service Visual Showcase (Prompt 28 Sections 45–52).
 *
 * Supports:
 * - Approved project screenshots / device mockups (via `next/image`, never invented UI).
 * - Clearly labeled illustrative workflow / architecture diagrams (pure HTML + SVG,
 *   `aria-hidden` connectors + readable semantic steps, zero screen-reader clutter).
 * - Typography-led editorial fallback when no media asset is approved yet.
 */
export function ServiceVisualShowcase({
  service,
  surface = "light",
  className,
}: ServiceVisualShowcaseProps) {
  const media = service.media;
  const isDark = surface === "dark";

  // 1. Approved Project Screenshot / Device Mockup
  if (
    media &&
    media.src &&
    (media.type === "project-screenshot" || media.type === "device-mockup")
  ) {
    const isDataSvg = media.src.startsWith("data:image/svg+xml");
    return (
      <figure
        data-service-visual={media.type}
        className={cn("srv-visual-figure", isDark && "srv-visual-figure--dark", className)}
      >
        <div
          className={cn(
            "srv-visual-frame",
            media.type === "device-mockup" && "srv-visual-frame--device"
          )}
          style={media.background ? { backgroundColor: media.background } : undefined}
        >
          {media.type === "device-mockup" ? (
            <div className="srv-device-chrome" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
          ) : null}
          <div className="srv-visual-img-wrap">
            <Image
              src={media.src}
              alt={media.alt}
              width={media.width ?? 1200}
              height={media.height ?? 750}
              sizes="(max-width: 1024px) 100vw, 48vw"
              unoptimized={isDataSvg}
              className={cn(
                "srv-visual-img",
                media.objectFit === "contain" ? "object-contain" : "object-cover"
              )}
              style={media.objectPosition ? { objectPosition: media.objectPosition } : undefined}
            />
          </div>
        </div>
        {media.caption ? (
          <figcaption className="srv-visual-caption">
            {media.isIllustrative ? "Illustrative visual — " : ""}
            {media.caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  // 2. Clearly Labeled Illustrative Workflow / Architecture Diagram
  if (
    media &&
    (media.type === "workflow-diagram" || media.type === "architecture-diagram") &&
    media.diagramNodes &&
    media.diagramNodes.length > 0
  ) {
    const diagramLabel =
      media.type === "workflow-diagram" ? "Illustrative workflow" : "Illustrative architecture";
    return (
      <figure
        data-service-visual={media.type}
        className={cn("srv-visual-figure", isDark && "srv-visual-figure--dark", className)}
      >
        <div className="srv-diagram-stage">
          <div className="srv-diagram-top">
            <span className="srv-diagram-badge">{diagramLabel}</span>
            <span className="srv-diagram-num" aria-hidden="true">
              {service.formattedNumber}
            </span>
          </div>

          <ol role="list" className="srv-diagram-flow">
            {media.diagramNodes.map((step, idx) => (
              <li key={`${media.id}-${idx}`} className="srv-diagram-step">
                <span className="srv-diagram-step-index" aria-hidden="true">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="srv-diagram-step-body">
                  <p className="srv-diagram-step-label">{step.label}</p>
                  <p className="srv-diagram-step-detail">{step.detail}</p>
                </div>
                {idx < media.diagramNodes!.length - 1 ? (
                  <svg
                    aria-hidden="true"
                    focusable="false"
                    viewBox="0 0 24 14"
                    className="srv-diagram-connector"
                  >
                    <path
                      d="M12 0V11M7 7L12 12L17 7"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
        {media.caption ? (
          <figcaption className="srv-visual-caption">{media.caption}</figcaption>
        ) : null}
      </figure>
    );
  }

  // 3. Restrained Typography-Led Editorial Composition (Honest Missing-Media Fallback)
  return (
    <figure
      data-service-visual="typography-led"
      className={cn("srv-visual-figure", isDark && "srv-visual-figure--dark", className)}
    >
      <div className="srv-typo-card">
        <div className="srv-typo-card-top">
          <span className="srv-typo-card-cat">{service.categoryLabel}</span>
          <span className="srv-typo-card-num" aria-hidden="true">
            {service.formattedNumber}
          </span>
        </div>
        <p className="srv-typo-card-title">{service.shortTitle}</p>
        <p className="srv-typo-card-summary">{service.summary}</p>
        {service.deliverables.length > 0 ? (
          <div className="srv-typo-card-meta">
            <span>
              {service.deliverables.length}{" "}
              {service.deliverables.length === 1 ? "deliverable area" : "deliverable areas"}
            </span>
            {service.technologies.length > 0 ? (
              <span>
                {service.technologies.length}{" "}
                {service.technologies.length === 1 ? "technology" : "technologies"}
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
      {media?.caption ? (
        <figcaption className="srv-visual-caption">{media.caption}</figcaption>
      ) : null}
    </figure>
  );
}
