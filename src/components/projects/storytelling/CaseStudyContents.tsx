"use client";

import { scrollToAnchor } from "@/lib/animations/scroll";

export function CaseStudyContents({
  entries,
}: {
  entries: readonly { anchor: string; label: string }[];
}) {
  return (
    <nav
      aria-label="Case study contents"
      className="story-contents cs-container"
      onClick={(event) => {
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
        if (link && scrollToAnchor(link.hash)) event.preventDefault();
      }}
    >
      <p className="cs-eyebrow">Contents</p>
      <ol role="list">
        {entries.map(({ anchor, label }, index) => (
          <li key={anchor}>
            <a href={`#${anchor}`}>
              <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span> {label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
