"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import {
  ArrowUpRight,
  Copy,
  Download,
  ExternalLink,
  ICON_STROKE_WIDTH,
  Search,
  X,
} from "@/components/ui/Icons";
import { resumeConfig } from "@/config/resume";
import {
  buildCommandPaletteItems,
  copyTextToClipboard,
  filterCommandPaletteItems,
  showToast,
  toggleUserMotionPreference,
  type CommandItemGroup,
  type CommandPaletteItem,
} from "@/lib/interactions";

const GROUP_ORDER: readonly CommandItemGroup[] = ["Navigation", "Projects", "Actions", "Social"];
let palettePointerMoved = false;

export interface CommandPaletteDialogProps {
  onClose: (options?: { restoreFocus?: boolean }) => void;
}

/**
 * Lazily-loaded Command Palette modal dialog (Phase 9.2 dynamic code-splitting).
 *
 * Isolates `PROJECT_REGISTRY`, `resumeConfig`, and search filtering strictly into an
 * on-demand client chunk so ordinary page loads never download unused palette code or
 * project registries until the visitor presses `Cmd/Ctrl+K` or clicks `Quick jump`.
 */
export default function CommandPaletteDialog({ onClose }: CommandPaletteDialogProps) {
  const pathname = usePathname() || "/";
  const { isReducedMotion } = useAnimationContext();
  const { navigate } = usePageTransition();

  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputId = useId();
  const listId = useId();
  const titleId = useId();

  useEffect(() => {
    palettePointerMoved = false;
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    const inertNodes = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-nav-page-content], [data-nav-header], [data-skip-link], [data-floating-menu-anchor]"
      )
    );
    const previousState = inertNodes.map((node) => ({
      node,
      inert: node.inert,
      ariaHidden: node.getAttribute("aria-hidden"),
    }));
    for (const node of inertNodes) {
      node.inert = true;
      node.setAttribute("aria-hidden", "true");
    }

    return () => {
      window.cancelAnimationFrame(raf);
      for (const entry of previousState) {
        entry.node.inert = entry.inert;
        if (entry.ariaHidden === null) {
          entry.node.removeAttribute("aria-hidden");
        } else {
          entry.node.setAttribute("aria-hidden", entry.ariaHidden);
        }
      }
    };
  }, []);

  const allItems = useMemo(
    () =>
      buildCommandPaletteItems({
        isReducedMotion,
      }),
    [isReducedMotion]
  );

  const filteredItems = useMemo(
    () => filterCommandPaletteItems(allItems, query),
    [allItems, query]
  );

  const groupedItems = useMemo(() => {
    const groups: Array<{
      group: CommandItemGroup;
      items: Array<{ item: CommandPaletteItem; flatIndex: number }>;
    }> = [];
    let flatIndex = 0;
    for (const group of GROUP_ORDER) {
      const matching = filteredItems.filter((item) => item.group === group);
      if (matching.length > 0) {
        groups.push({
          group,
          items: matching.map((item) => ({ item, flatIndex: flatIndex++ })),
        });
      }
    }
    return groups;
  }, [filteredItems]);

  const orderedFlatItems = useMemo(
    () => groupedItems.flatMap((g) => g.items.map((entry) => entry.item)),
    [groupedItems]
  );

  const executeItem = useCallback(
    async (item: CommandPaletteItem) => {
      switch (item.kind) {
        case "navigate": {
          onClose({ restoreFocus: false });
          if (item.href && item.href !== pathname) {
            navigate(item.href, { title: item.label, focusOnArrival: true });
          }
          break;
        }
        case "download-cv": {
          onClose({ restoreFocus: true });
          if (item.href) {
            const link = document.createElement("a");
            link.href = item.href;
            link.download = resumeConfig.document.downloadFilename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showToast({
              kind: "success",
              title: "Resume PDF download started",
              description: resumeConfig.document.downloadFilename,
            });
          }
          break;
        }
        case "copy-resume-url": {
          const url = `${window.location.origin}/resume`;
          const ok = await copyTextToClipboard(url);
          onClose({ restoreFocus: true });
          showToast(
            ok
              ? { kind: "success", title: "Resume link copied", description: url }
              : {
                  kind: "error",
                  title: "Clipboard unavailable",
                  description: "Please copy the resume URL from your browser address bar.",
                }
          );
          break;
        }
        case "copy-email": {
          if (!item.value) break;
          const ok = await copyTextToClipboard(item.value);
          onClose({ restoreFocus: true });
          showToast(
            ok
              ? { kind: "success", title: "Email address copied", description: item.value }
              : {
                  kind: "error",
                  title: "Clipboard unavailable",
                  description: `Please copy ${item.value} manually.`,
                }
          );
          break;
        }
        case "external-url": {
          onClose({ restoreFocus: true });
          if (item.href) {
            window.open(item.href, "_blank", "noopener,noreferrer");
          }
          break;
        }
        case "toggle-motion": {
          const next = toggleUserMotionPreference();
          onClose({ restoreFocus: true });
          showToast({
            kind: "info",
            title: next === "reduced" ? "Reduced motion enabled" : "Standard motion restored",
          });
          break;
        }
      }
    },
    [navigate, onClose, pathname]
  );

  const safeActiveIndex =
    orderedFlatItems.length > 0 ? Math.min(activeIndex, orderedFlatItems.length - 1) : -1;

  const handleDialogKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const count = orderedFlatItems.length;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (count > 0) setActiveIndex((prev) => (prev + 1) % count);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (count > 0) setActiveIndex((prev) => (prev - 1 + count) % count);
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      if (count > 0) setActiveIndex(0);
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      if (count > 0) setActiveIndex(count - 1);
      return;
    }

    if (event.key === "Enter") {
      if (
        event.target instanceof HTMLButtonElement &&
        event.target.closest(".mi-cmd-close, .mi-cmd-reset")
      ) {
        return;
      }
      const activeItem = safeActiveIndex >= 0 ? orderedFlatItems[safeActiveIndex] : null;
      if (activeItem) {
        event.preventDefault();
        void executeItem(activeItem);
      }
      return;
    }

    if (event.key === "Tab" && dialogRef.current) {
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'input:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0]!;
      const last = focusables[focusables.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  };

  const activeItemId =
    safeActiveIndex >= 0 && orderedFlatItems[safeActiveIndex]
      ? `${listId}-${orderedFlatItems[safeActiveIndex]!.id}`
      : undefined;

  return createPortal(
    <div
      data-command-palette-backdrop=""
      className="mi-cmd-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose({ restoreFocus: true });
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-command-palette-dialog=""
        data-lenis-prevent=""
        onKeyDown={handleDialogKeyDown}
        className="mi-cmd-dialog"
      >
        <h2 id={titleId} className="sr-only">
          Quick navigation command palette
        </h2>

        <div className="mi-cmd-search-row">
          <Search
            className="h-4 w-4 shrink-0 text-white/55"
            strokeWidth={ICON_STROKE_WIDTH}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id={inputId}
            name="command-palette-search"
            type="text"
            role="combobox"
            aria-expanded={groupedItems.length > 0 ? "true" : "false"}
            aria-controls={groupedItems.length > 0 ? listId : undefined}
            aria-activedescendant={groupedItems.length > 0 ? activeItemId : undefined}
            aria-autocomplete="list"
            aria-label="Search routes and actions"
            placeholder="Search pages or projects..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            className="mi-cmd-input"
          />
          <button
            type="button"
            onClick={() => onClose({ restoreFocus: true })}
            aria-label="Close command palette"
            className="mi-cmd-close"
          >
            <X className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          </button>
        </div>

        <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {query.trim()
            ? orderedFlatItems.length === 0
              ? `No matching routes or actions for ${query.trim()}.`
              : `${orderedFlatItems.length} matching ${orderedFlatItems.length === 1 ? "result" : "results"} for ${query.trim()}.`
            : ""}
        </p>

        {groupedItems.length === 0 ? (
          <div className="mi-cmd-results">
            <div className="mi-cmd-empty">
              <p className="text-sm text-white/75">
                No matching routes or actions for &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setActiveIndex(0);
                  inputRef.current?.focus();
                }}
                className="mi-cmd-reset"
              >
                Clear search
              </button>
            </div>
          </div>
        ) : (
          <div
            id={listId}
            role="listbox"
            aria-label="Available routes and actions"
            onPointerMove={() => {
              palettePointerMoved = true;
            }}
            className="mi-cmd-results"
          >
            {groupedItems.map(({ group, items }) => (
              <div key={group} className="mi-cmd-group">
                <p className="mi-cmd-group-label" aria-hidden="true">
                  {group}
                </p>
                {items.map(({ item, flatIndex }) => {
                  const isSelected = flatIndex === safeActiveIndex;
                  const isCurrentRoute = item.kind === "navigate" && item.href === pathname;
                  return (
                    <button
                      key={item.id}
                      id={`${listId}-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      data-active={isSelected ? "true" : "false"}
                      onMouseEnter={() => {
                        if (palettePointerMoved) setActiveIndex(flatIndex);
                      }}
                      onClick={() => void executeItem(item)}
                      className="mi-cmd-option"
                    >
                      <span className="mi-cmd-option-copy">
                        <span className="mi-cmd-option-title">
                          {item.label}
                          {isCurrentRoute ? (
                            <span className="mi-cmd-current-badge">Current</span>
                          ) : null}
                        </span>
                        <span className="mi-cmd-option-desc">{item.description}</span>
                      </span>

                      <span className="mi-cmd-option-icon" aria-hidden="true">
                        {item.kind === "download-cv" ? (
                          <Download className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                        ) : item.kind === "copy-email" || item.kind === "copy-resume-url" ? (
                          <Copy className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                        ) : item.kind === "external-url" ? (
                          <ExternalLink className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                        ) : (
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        <div className="mi-cmd-footer" aria-hidden="true">
          <span>↑↓ Navigate</span>
          <span>↵ Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>,
    document.body
  );
}
