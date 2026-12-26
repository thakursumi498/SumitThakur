"use client";

import type { MutableRefObject, RefObject } from "react";
import type { PreloaderGreeting } from "@/types/preloader";

export interface GreetingSequenceProps {
  /** Ordered greeting sequence from centralized configuration */
  greetings: readonly PreloaderGreeting[];
  /** Index rendered visible before GSAP starts (used for curve-exit & reduced-motion modes) */
  initialVisibleIndex?: number;
  /** Mutable array of item DOM refs driven directly by the single GSAP timeline */
  itemRefs: MutableRefObject<Array<HTMLSpanElement | null>>;
  /** Optional ref to the overlapping grid stage */
  stageRef?: RefObject<HTMLDivElement | null>;
}

const NON_LATIN_LANGS = new Set(["hi", "pa", "ja"]);

/**
 * Pure visual composition for the centered multilingual preloader greeting (`• Hello`).
 *
 * All greeting items occupy `grid-area: 1 / 1` inside a single centered CSS Grid stack so:
 * - Zero layout jumping occurs when switching between short and wide scripts.
 * - Zero React state updates occur during GSAP animation playback.
 * - Devanagari (Hindi), Gurmukhi (Punjabi), and Japanese glyphs pre-shape with generous
 *   line height and script fallbacks so vowel marks/matras are never clipped.
 * - Marked `aria-hidden="true"` so screen readers are never spammed by rapid text swaps.
 */
export function GreetingSequence({
  greetings,
  initialVisibleIndex,
  itemRefs,
  stageRef,
}: GreetingSequenceProps) {
  return (
    <div ref={stageRef} className="preloader-greeting-stage" aria-hidden="true">
      {greetings.map((greeting, index) => {
        const isNonLatin = NON_LATIN_LANGS.has(greeting.lang);
        const fontFamily = greeting.fontFallback
          ? `var(--font-sans-stack), ${greeting.fontFallback}`
          : undefined;

        return (
          <span
            key={greeting.id}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            data-greeting-id={greeting.id}
            data-greeting-lang={greeting.lang}
            data-initial-visible={initialVisibleIndex === index ? "true" : undefined}
            className="preloader-greeting-item"
          >
            <span className="preloader-greeting-bullet" aria-hidden="true" />
            <span
              lang={greeting.lang}
              data-non-latin={isNonLatin ? "true" : undefined}
              className="preloader-greeting-text"
              style={fontFamily ? { fontFamily } : undefined}
            >
              {greeting.text}
            </span>
          </span>
        );
      })}
    </div>
  );
}
