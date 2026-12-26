"use client";

import { useEffect, useState, type RefObject } from "react";
import { ensureGsapRegistered, ScrollTrigger, subscribeScrollSnapshot } from "@/lib/animations";

export interface UseActiveChapterOptions {
  containerRef: RefObject<HTMLElement | null>;
  chapterSlugs: readonly string[];
  enabled?: boolean;
}

/**
 * ScrollTrigger-backed active chapter detection (Prompt 22 Section 22 & Prompt 25 Sections 63–64).
 *
 * Supports both `[data-bio-chapter-slug="<slug>"]` biography chapters and standard
 * `#<slug>` page section anchors. Updates React state ONLY when the active slug actually
 * changes, and activates the final chapter cleanly when scrolling reaches document bottom.
 */
export function useActiveChapter({
  containerRef,
  chapterSlugs,
  enabled = true,
}: UseActiveChapterOptions): { activeSlug: string | null; setActiveSlug: (slug: string) => void } {
  const firstSlug = chapterSlugs[0] ?? null;
  const lastSlug = chapterSlugs[chapterSlugs.length - 1] ?? null;
  const [activeSlug, setActiveSlug] = useState<string | null>(firstSlug);
  const slugsKey = chapterSlugs.join(",");

  useEffect(() => {
    const container = containerRef.current;
    if (!enabled || !container || chapterSlugs.length === 0) {
      return;
    }

    ensureGsapRegistered();

    // Respect initial URL fragment when landing directly on a chapter anchor
    const initialHash = typeof window !== "undefined" ? window.location.hash.replace(/^#/, "") : "";
    if (initialHash && chapterSlugs.includes(initialHash)) {
      queueMicrotask(() => setActiveSlug(initialHash));
    } else if (firstSlug) {
      queueMicrotask(() => {
        setActiveSlug((prev) => (prev && chapterSlugs.includes(prev) ? prev : firstSlug));
      });
    }

    const triggers: ScrollTrigger[] = [];

    for (const slug of chapterSlugs) {
      const target =
        container.querySelector<HTMLElement>(`[data-bio-chapter-slug="${slug}"]`) ??
        container.querySelector<HTMLElement>(`[id="${CSS.escape(slug)}"]`) ??
        document.getElementById(slug);
      if (!target) continue;

      const trigger = ScrollTrigger.create({
        trigger: target,
        start: "top 42%",
        end: "bottom 42%",
        invalidateOnRefresh: true,
        onEnter: () => setActiveSlug((prev) => (prev === slug ? prev : slug)),
        onEnterBack: () => setActiveSlug((prev) => (prev === slug ? prev : slug)),
      });

      triggers.push(trigger);
    }

    // Ensure keyboard `End` / bottom-of-document scroll activates the final chapter even when
    // the closing section + footer are shorter than the 42% viewport activation threshold.
    const unsubscribeScroll = subscribeScrollSnapshot(() => {
      if (!lastSlug) return;
      const docEl = document.documentElement;
      const atBottom = window.scrollY + window.innerHeight >= docEl.scrollHeight - 28;
      if (atBottom) {
        setActiveSlug((prev) => (prev === lastSlug ? prev : lastSlug));
      } else if (window.scrollY <= 24 && firstSlug) {
        setActiveSlug((prev) => (prev === firstSlug ? prev : firstSlug));
      }
    });

    const handleHashChange = () => {
      const nextHash = window.location.hash.replace(/^#/, "");
      if (nextHash && chapterSlugs.includes(nextHash)) {
        setActiveSlug((prev) => (prev === nextHash ? prev : nextHash));
      }
    };

    window.addEventListener("hashchange", handleHashChange);

    return () => {
      unsubscribeScroll();
      window.removeEventListener("hashchange", handleHashChange);
      for (const trigger of triggers) {
        trigger.kill();
      }
    };
  }, [containerRef, enabled, slugsKey, firstSlug, lastSlug, chapterSlugs]);

  return { activeSlug, setActiveSlug };
}
