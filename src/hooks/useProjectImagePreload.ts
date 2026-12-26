"use client";

import { useEffect, useRef, type RefObject } from "react";
import { getProjectPreviewMedia } from "@/lib/projects/projectListing";
import type { ProjectListing } from "@/types";

export interface UseProjectImagePreloadOptions {
  sectionRef: RefObject<HTMLElement | null>;
  projects: readonly ProjectListing[];
  enabled?: boolean;
}

/**
 * Lazily preloads preview-sized project images ONLY when the Selected Work section
 * approaches the viewport (`rootMargin: "320px 0px"`), ensuring zero impact on Hero LCP
 * and zero flashing during desktop hover transitions once authentic images are supplied.
 */
export function useProjectImagePreload({
  sectionRef,
  projects,
  enabled = true,
}: UseProjectImagePreloadOptions): void {
  const preloadedUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !enabled || typeof window === "undefined") {
      return;
    }

    const urls = projects
      .map((project) => getProjectPreviewMedia(project)?.src)
      .filter((src): src is string => Boolean(src));

    if (urls.length === 0) {
      return;
    }

    let cancelled = false;
    const activeImages: HTMLImageElement[] = [];

    const triggerPreload = () => {
      if (cancelled) return;
      for (const src of urls) {
        if (preloadedUrlsRef.current.has(src)) continue;
        preloadedUrlsRef.current.add(src);
        const img = new window.Image();
        img.decoding = "async";
        img.src = src;
        if (typeof img.decode === "function") {
          void img.decode().catch(() => {
            // Ignore decode failures gracefully — ProjectPreviewImage handles onError fallback
          });
        }
        activeImages.push(img);
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      triggerPreload();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          triggerPreload();
          observer.disconnect();
        }
      },
      { rootMargin: "320px 0px" }
    );

    observer.observe(section);

    return () => {
      cancelled = true;
      observer.disconnect();
      activeImages.forEach((img) => {
        img.onload = null;
        img.onerror = null;
      });
    };
  }, [sectionRef, projects, enabled]);
}
