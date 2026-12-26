"use client";

import { useState, type CSSProperties } from "react";
import { Pause, Play } from "lucide-react";
import { ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type { TechnologyCategoryGroup, TechnologyItem } from "@/data/skills";
import { cn } from "@/lib/utils";

export interface TechnologyListProps {
  items: readonly TechnologyItem[];
  className?: string;
}

/**
 * Minimal editorial inline technology listing (monochrome marks + labels, zero skill bars).
 */
export function TechnologyList({ items, className }: TechnologyListProps) {
  return (
    <ul className={cn("flex flex-wrap gap-x-6 gap-y-3", className)}>
      {items.map((tech) => (
        <li
          key={tech.id}
          className="type-body-sm inline-flex items-center gap-2.5 text-[var(--color-text-primary)]"
        >
          <span
            aria-hidden="true"
            className="type-meta inline-flex h-6 w-7 items-center justify-center border border-[var(--color-border)] text-[10px] text-[var(--color-text-secondary)]"
          >
            {tech.shortMark}
          </span>
          <span>{tech.name}</span>
        </li>
      ))}
    </ul>
  );
}

export interface TechnologyGroupGridProps {
  groups: readonly TechnologyCategoryGroup[];
  className?: string;
}

/**
 * Categorized editorial ledger across Frontend, Backend, Database, AI & Automation, and Cloud.
 */
export function TechnologyGroupGrid({ groups, className }: TechnologyGroupGridProps) {
  return (
    <div
      className={cn(
        "divide-y divide-[var(--color-border)] border-t border-b border-[var(--color-border)]",
        className
      )}
    >
      {groups.map((group) => (
        <div
          key={group.id}
          className="grid grid-cols-1 gap-4 py-7 md:grid-cols-12 md:items-baseline md:gap-8"
        >
          <div className="flex items-baseline gap-4 md:col-span-4">
            <span className="type-meta text-[var(--color-accent-text)] tabular-nums">
              {group.index}
            </span>
            <h3 className="type-heading-sm text-[var(--color-text-primary)]">{group.title}</h3>
          </div>
          <div className="md:col-span-8">
            <TechnologyList items={group.items} />
          </div>
        </div>
      ))}
    </div>
  );
}

export interface TechnologyMarqueeProps {
  items: readonly TechnologyItem[];
  durationSeconds?: number;
  direction?: "left" | "right";
  showControl?: boolean;
  className?: string;
}

/**
 * Controlled horizontal monochrome technology strip inspired by Magic UI Marquee & 21st.dev Toolchain Marquee.
 * Includes a WCAG 2.1 SC 2.2.2 Pause/Play control and automatic reduced-motion freeze.
 */
export function TechnologyMarquee({
  items,
  durationSeconds = 36,
  direction = "left",
  showControl = true,
  className,
}: TechnologyMarqueeProps) {
  const [isPaused, setIsPaused] = useState(false);

  const trackStyle = {
    "--marquee-duration": `${durationSeconds}s`,
  } as CSSProperties;

  const renderTrack = (ariaHidden: boolean) => (
    <div
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center gap-10 pr-10 md:gap-14 md:pr-14"
    >
      {items.map((tech) => (
        <span
          key={`${ariaHidden ? "clone-" : ""}${tech.id}`}
          className="type-heading-sm inline-flex shrink-0 items-center gap-3 whitespace-nowrap text-[var(--color-text-primary)]"
        >
          <span
            aria-hidden="true"
            className="type-meta inline-flex h-7 w-8 items-center justify-center border border-[var(--color-border)] text-[10px] text-[var(--color-text-secondary)]"
          >
            {tech.shortMark}
          </span>
          <span>{tech.name}</span>
        </span>
      ))}
    </div>
  );

  return (
    <div className={cn("w-full", className)}>
      <div className="ds-marquee-viewport w-full overflow-x-clip border-t border-b border-[var(--color-border)] py-6">
        <div
          data-direction={direction === "right" ? "reverse" : "normal"}
          data-pause-on-hover="true"
          data-paused={isPaused ? "true" : "false"}
          style={trackStyle}
          className="ds-marquee-track items-center"
        >
          {renderTrack(false)}
          {renderTrack(true)}
        </div>
      </div>

      {showControl ? (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
            className="type-meta transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-2 border border-[var(--color-border)] px-4 py-2 text-[var(--color-text-secondary)] hover:border-[var(--color-accent)] hover:text-[var(--color-text-primary)]"
          >
            {isPaused ? (
              <Play className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            )}
            <span>{isPaused ? "Resume marquee" : "Pause marquee"}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
