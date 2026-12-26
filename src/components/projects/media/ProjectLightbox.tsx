"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { useCursorContext } from "@/components/interactions/CursorProvider";
import { ArrowLeft, ArrowRight, ICON_STROKE_WIDTH, X } from "@/components/ui/Icons";
import { projectMediaConfig } from "@/config/project-media";
import { animateLightboxIn, animateLightboxOut, lockScroll, unlockScroll } from "@/lib/animations";
import type { ProjectImageAsset } from "@/types";

export interface LightboxImageItem extends ProjectImageAsset {
  /** Optional photographer/source credit displayed alongside caption inside the lightbox */
  credit?: string;
}

interface LightboxState {
  items: readonly LightboxImageItem[];
  index: number;
}

export interface ProjectLightboxContextValue {
  /** True only when a provider is mounted — image frames render expand affordances only then */
  available: boolean;
  open: (items: readonly LightboxImageItem[], index: number, trigger?: HTMLElement | null) => void;
  close: (immediate?: boolean) => void;
}

const ProjectLightboxContext = createContext<ProjectLightboxContextValue>({
  available: false,
  open: () => {},
  close: () => {},
});

export function useProjectLightbox(): ProjectLightboxContextValue {
  return useContext(ProjectLightboxContext);
}

/**
 * Accessible fullscreen project image viewer (Prompt 18 Sections 32–36).
 *
 * - Native `<dialog>.showModal()`: focus trap, Escape (`cancel`), inert background, top layer.
 * - Arrow keys / Home / End navigate; visible Close button (backdrop is NOT the only exit).
 * - Acquires ONLY the `project-lightbox` scroll-lock token and releases ONLY that token.
 * - Hides the custom cursor while open and restores focus to the originating trigger.
 * - Closes instantly on route change; cleans up on unmount; guards rapid open/close.
 */
export function ProjectLightboxProvider({
  children,
  ariaLabel = "Project image viewer",
}: {
  children: ReactNode;
  ariaLabel?: string;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const closingRef = useRef(false);
  const cleanupClosingRef = useRef(false);
  const cancelAnimationRef = useRef<(() => void) | null>(null);
  const pathname = usePathname();

  const [state, setState] = useState<LightboxState | null>(null);
  const stateRef = useRef<LightboxState | null>(null);

  const { isReducedMotion, motionProfile } = useAnimationContext();
  const { hideCursor, showCursor } = useCursorContext();
  const reduced = isReducedMotion || motionProfile === "reduced";
  const lockToken = projectMediaConfig.lightbox.scrollLockToken;

  const finish = useCallback(() => {
    cancelAnimationRef.current?.();
    cancelAnimationRef.current = null;
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    unlockScroll(lockToken);
    showCursor();
    closingRef.current = false;
    stateRef.current = null;
    setState(null);
    const trigger = triggerRef.current;
    triggerRef.current = null;
    if (trigger?.isConnected) {
      window.requestAnimationFrame(() => trigger.focus({ preventScroll: true }));
    }
  }, [lockToken, showCursor]);

  const close = useCallback(
    (immediate = false) => {
      const dialog = dialogRef.current;
      if (!stateRef.current || closingRef.current) return;
      closingRef.current = true;

      if (immediate || reduced || !dialog) {
        finish();
        return;
      }

      cancelAnimationRef.current?.();
      cancelAnimationRef.current = animateLightboxOut(dialog, stageRef.current, finish);
    },
    [finish, reduced]
  );

  const open = useCallback(
    (items: readonly LightboxImageItem[], index: number, trigger?: HTMLElement | null) => {
      if (stateRef.current || closingRef.current || items.length === 0) return;
      triggerRef.current =
        trigger ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
      const next = { items, index: Math.min(items.length - 1, Math.max(0, index)) };
      stateRef.current = next;
      setState(next);
    },
    []
  );

  // Open the modal dialog, acquire the scoped lock, hide the custom cursor, animate in
  useEffect(() => {
    if (!state) return;
    const dialog = dialogRef.current;
    if (!dialog) return;

    cleanupClosingRef.current = false;
    if (!dialog.open) dialog.showModal();
    lockScroll(lockToken, { persistAcrossRouteChange: false });
    hideCursor();

    if (!reduced) {
      cancelAnimationRef.current?.();
      cancelAnimationRef.current = animateLightboxIn(dialog, stageRef.current);
    }

    return () => {
      cancelAnimationRef.current?.();
      cancelAnimationRef.current = null;
      if (dialog.open) {
        cleanupClosingRef.current = true;
        dialog.close();
      }
      unlockScroll(lockToken);
      showCursor();
    };
    // Only react to open/close transitions, not index changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state === null]);

  // Close instantly on route change; always release lock on unmount
  useEffect(() => {
    close(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    return () => {
      cancelAnimationRef.current?.();
      unlockScroll(lockToken);
      showCursor();
    };
  }, [lockToken, showCursor]);

  const step = useCallback((delta: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const index = prev.index + delta;
      if (index < 0 || index >= prev.items.length) return prev;
      const next = { ...prev, index };
      stateRef.current = next;
      return next;
    });
  }, []);

  const jump = useCallback((index: number) => {
    setState((prev) => {
      if (!prev) return prev;
      const clamped = Math.min(prev.items.length - 1, Math.max(0, index));
      const next = { ...prev, index: clamped };
      stateRef.current = next;
      return next;
    });
  }, []);

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      jump(0);
    } else if (event.key === "End") {
      event.preventDefault();
      jump(Number.MAX_SAFE_INTEGER);
    }
  };

  const value = useMemo<ProjectLightboxContextValue>(
    () => ({ available: true, open, close }),
    [open, close]
  );

  const current = state ? state.items[state.index] : null;
  const total = state?.items.length ?? 0;
  const hasMultiple = total > 1;
  const captionId = "project-lightbox-caption";

  return (
    <ProjectLightboxContext.Provider value={value}>
      {children}

      <dialog
        ref={dialogRef}
        aria-label={ariaLabel}
        aria-describedby={current?.caption ? captionId : undefined}
        data-project-lightbox=""
        className="pl-dialog"
        style={{ ["--pl-bg" as string]: projectMediaConfig.lightbox.backdropColour }}
        onClick={(event) => {
          if (event.target === dialogRef.current) close();
        }}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={() => {
          if (dialogRef.current?.open || cleanupClosingRef.current) {
            cleanupClosingRef.current = false;
            return;
          }
          if (stateRef.current && !closingRef.current) close(true);
        }}
        onKeyDown={handleKeyDown}
      >
        {current && state ? (
          <>
            <div className="pl-header">
              <p className="pl-counter" aria-live="polite">
                <strong>{String(state.index + 1).padStart(2, "0")}</strong>
                {" / "}
                {String(total).padStart(2, "0")}
              </p>
              <button
                type="button"
                className="pl-btn"
                aria-label="Close image viewer"
                autoFocus
                onClick={() => close()}
              >
                <X className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
              </button>
            </div>

            <div ref={stageRef} className="pl-stage">
              <div key={current.id ?? current.src} className="pl-image">
                <Image
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="100vw"
                  quality={90}
                  unoptimized={current.src.startsWith("data:")}
                  className="object-contain"
                />
              </div>
            </div>

            <div className="pl-footer">
              {current.caption || current.credit ? (
                <p id={captionId} className="pl-caption">
                  {current.caption}
                  {current.caption && current.credit ? " · " : ""}
                  {current.credit ? <span>{current.credit}</span> : null}
                </p>
              ) : (
                <span />
              )}
              {hasMultiple ? (
                <div className="pg-controls">
                  <button
                    type="button"
                    className="pl-btn"
                    aria-label="Previous image"
                    disabled={state.index === 0}
                    onClick={() => step(-1)}
                  >
                    <ArrowLeft
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    className="pl-btn"
                    aria-label="Next image"
                    disabled={state.index === total - 1}
                    onClick={() => step(1)}
                  >
                    <ArrowRight
                      className="h-5 w-5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              ) : null}
            </div>
          </>
        ) : null}
      </dialog>
    </ProjectLightboxContext.Provider>
  );
}
