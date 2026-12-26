"use client";

import { useEffect, useState } from "react";
import { useSmoothScroll } from "@/components/providers/SmoothScrollProvider";
import type { ResumeSectionId, ResumeSectionNavItem } from "@/types/resume";
import { cn } from "@/lib/utils";

export interface ResumeSectionNavProps {
  sections: readonly ResumeSectionNavItem[];
  className?: string;
}

/**
 * Compact resume anchor navigator (Phase 7.4 Section 18).
 *
 * - Renders ONLY links for sections that actually exist on the page.
 * - Integrates smoothly with Lenis while preserving normal hash updates and
 *   restoring keyboard focus to the destination section.
 * - Cleanly hidden in `@media print`.
 */
export function ResumeSectionNav({ sections, className }: ResumeSectionNavProps) {
  const { scrollToAnchor } = useSmoothScroll();
  const [activeId, setActiveId] = useState<ResumeSectionId | null>(sections[0]?.id ?? null);

  useEffect(() => {
    if (sections.length === 0 || typeof IntersectionObserver === "undefined") return;

    const elements = sections
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id as ResumeSectionId);
        }
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: 0 }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [sections]);

  if (sections.length < 2) return null;

  const handleAnchorClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    section: ResumeSectionNavItem
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    const handled = scrollToAnchor(section.href, {
      offset: -96,
      updateHash: true,
      focusTarget: true,
    });

    if (handled) {
      event.preventDefault();
      setActiveId(section.id);
    }
  };

  return (
    <nav
      aria-label="Resume sections"
      data-resume-section-nav=""
      data-resume-no-print=""
      className={cn("res-section-nav", className)}
    >
      <div className="res-container">
        <ul role="list" className="res-section-nav-list">
          {sections.map((section) => {
            const isActive = activeId === section.id;
            return (
              <li key={section.id} className="res-section-nav-item">
                <a
                  href={section.href}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(event) => handleAnchorClick(event, section)}
                  className={cn("res-section-nav-link", isActive && "res-section-nav-link--active")}
                >
                  <span>{section.label}</span>
                  {typeof section.count === "number" ? (
                    <span className="res-section-nav-count">{section.count}</span>
                  ) : null}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
