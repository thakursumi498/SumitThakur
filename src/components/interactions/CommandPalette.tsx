"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { useNavigationContext } from "@/components/navigation/NavigationProvider";
import { ICON_STROKE_WIDTH, Search } from "@/components/ui/Icons";
import { lockScroll, unlockScroll } from "@/lib/animations";
import { featureFlags } from "@/lib/interactions/feature-flags";
import { cn } from "@/lib/utils";
import { useCursorContext } from "./CursorProvider";

const DynamicCommandPaletteDialog = dynamic(() => import("./CommandPaletteDialog"), {
  ssr: false,
  loading: () => null,
});

type PaletteOpenListener = (triggerEl: HTMLElement | null) => void;
const openListeners = new Set<PaletteOpenListener>();
let pendingRestoreFocusEl: HTMLElement | null = null;

export function openCommandPalette(triggerEl: HTMLElement | null = null): void {
  for (const listener of openListeners) {
    listener(triggerEl);
  }
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function matchesCommandShortcut(event: KeyboardEvent): boolean {
  if (event.altKey || event.shiftKey) return false;
  if (!event.metaKey && !event.ctrlKey) return false;
  return event.key.toLowerCase() === "k";
}

export interface CommandPaletteTriggerProps {
  tone?: "dark" | "light";
  label?: string;
  className?: string;
}

/**
 * Visible trigger pill for the Cmd/Ctrl+K Command Palette (Phase 8.4 Section 26).
 * Keeps keyboard shortcuts discoverable without pulling the palette dialog or project
 * registry into the initial bundle.
 */
export function CommandPaletteTrigger({
  tone = "dark",
  label = "Quick jump",
  className,
}: CommandPaletteTriggerProps) {
  if (!featureFlags.commandPaletteEnabled) return null;

  return (
    <button
      type="button"
      onClick={(event) => openCommandPalette(event.currentTarget)}
      data-command-palette-trigger=""
      data-tone={tone}
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+K Control+K"
      title="Open quick navigation command palette (⌘K / Ctrl+K)"
      className={cn("mi-cmd-trigger", className)}
    >
      <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      <span>{label}</span>
      <kbd aria-hidden="true" className="mi-cmd-kbd">
        ⌘K
      </kbd>
    </button>
  );
}

/**
 * Lightweight Global Command Palette Launcher (`Cmd+K` / `Ctrl+K`, Phase 9.2).
 *
 * Mounts zero modal DOM, zero `PROJECT_REGISTRY` data, and zero `resumeConfig` code until
 * the visitor explicitly opens the palette via keyboard shortcut or visible trigger button.
 */
export function CommandPalette() {
  const isClient = useIsClient();
  const { isOpen: isNavOpen, closeMenu } = useNavigationContext();
  const { hideCursor, showCursor } = useCursorContext();
  const [isOpen, setIsOpen] = useState(false);

  const closePalette = useCallback(
    (options?: { restoreFocus?: boolean }) => {
      setIsOpen(false);
      unlockScroll("command-palette");
      showCursor();

      if (options?.restoreFocus !== false) {
        const target = pendingRestoreFocusEl;
        pendingRestoreFocusEl = null;
        if (target && target.isConnected) {
          window.requestAnimationFrame(() => {
            target.focus();
          });
        }
      } else {
        pendingRestoreFocusEl = null;
      }
    },
    [showCursor]
  );

  const openPalette = useCallback(
    (triggerEl: HTMLElement | null = null) => {
      if (!featureFlags.commandPaletteEnabled) return;
      if (isNavOpen) {
        closeMenu({ restoreFocus: false, immediate: true });
      }
      pendingRestoreFocusEl =
        triggerEl ??
        (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      setIsOpen(true);
      lockScroll("command-palette");
      hideCursor();
    },
    [isNavOpen, closeMenu, hideCursor]
  );

  useEffect(() => {
    if (!featureFlags.commandPaletteEnabled) return;
    const listener: PaletteOpenListener = (triggerEl) => {
      openPalette(triggerEl);
    };
    openListeners.add(listener);
    return () => {
      openListeners.delete(listener);
    };
  }, [openPalette]);

  useEffect(() => {
    if (!featureFlags.commandPaletteEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (matchesCommandShortcut(event)) {
        const otherDialog = document.querySelector(
          '[role="dialog"]:not([data-command-palette-dialog]):not([data-nav-panel])'
        );
        if (otherDialog) return;

        event.preventDefault();
        if (isOpen) {
          closePalette({ restoreFocus: true });
        } else {
          openPalette(null);
        }
        return;
      }

      if (event.key === "Escape" && isOpen) {
        event.preventDefault();
        closePalette({ restoreFocus: true });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, openPalette, closePalette]);

  useEffect(() => {
    return () => {
      unlockScroll("command-palette");
      showCursor();
    };
  }, [showCursor]);

  if (!featureFlags.commandPaletteEnabled || !isClient || !isOpen) {
    return null;
  }

  return <DynamicCommandPaletteDialog onClose={closePalette} />;
}
