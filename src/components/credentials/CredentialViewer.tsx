"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Check, Copy, Download, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { useCursorContext } from "@/components/interactions/CursorProvider";
import { ArrowLeft, ArrowRight, ArrowUpRight, ICON_STROKE_WIDTH, X } from "@/components/ui/Icons";
import { credentialsConfig } from "@/config/credentials";
import {
  animateLightboxIn,
  animateLightboxOut,
  gsap,
  lockScroll,
  unlockScroll,
} from "@/lib/animations";
import type { PublishedCredential } from "@/types/credential";

export type CredentialViewerPhase = "closed" | "opening" | "open" | "switching" | "closing";

export interface CredentialViewerOpenOptions {
  requestId: number;
  items: readonly PublishedCredential[];
  index: number;
  trigger?: HTMLElement | null;
  sourceRect?: DOMRect | null;
  /** Strictly for Section 100 playground state demonstrations (never used on real credentials) */
  simulatedMediaState?: "loading" | "error";
}

export interface CredentialViewerProps {
  request: CredentialViewerOpenOptions | null;
  onCloseComplete: () => void;
  fallbackFocusRef?: React.RefObject<HTMLElement | null>;
  disableMotion?: boolean;
}

const ZOOM_STEPS = credentialsConfig.credentials.viewer.zoomLevels;
const LOCK_TOKEN = credentialsConfig.credentials.viewer.scrollLockToken;

function initialMediaStatusFor(
  item: PublishedCredential | undefined,
  simulated?: "loading" | "error"
): "idle" | "loading" | "loaded" | "error" {
  if (simulated) return simulated;
  if (!item) return "idle";
  return item.fullAsset || item.previewAsset || item.thumbnail ? "loading" : "idle";
}

function CredentialViewerSession({
  request,
  onCloseComplete,
  fallbackFocusRef,
  disableMotion,
}: {
  request: CredentialViewerOpenOptions;
  onCloseComplete: () => void;
  fallbackFocusRef?: React.RefObject<HTMLElement | null>;
  disableMotion: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const imageWrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLElement | null>(request.trigger ?? null);
  const phaseRef = useRef<CredentialViewerPhase>("opening");
  const cancelAnimRef = useRef<(() => void) | null>(null);
  const initialPathnameRef = useRef<string | null>(null);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, pointerId: -1, startX: 0, startY: 0, originX: 0, originY: 0 });

  const pathname = usePathname();
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const { hideCursor, showCursor } = useCursorContext();
  const reduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const reducedRef = useRef(reduced);
  const sourceRectRef = useRef(request.sourceRect);
  const cleanupClosingRef = useRef(false);

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  const clampedInitial = Math.min(request.items.length - 1, Math.max(0, request.index));
  const [activeIndex, setActiveIndex] = useState(clampedInitial);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [mediaStatus, setMediaStatus] = useState<"idle" | "loading" | "loaded" | "error">(() =>
    initialMediaStatusFor(request.items[clampedInitial], request.simulatedMediaState)
  );
  const [copiedId, setCopiedId] = useState(false);

  const items = request.items;
  const current = items[activeIndex] ?? null;
  const activeAsset = current?.fullAsset ?? current?.previewAsset ?? current?.thumbnail ?? null;

  const setDomPhase = useCallback((next: CredentialViewerPhase) => {
    phaseRef.current = next;
    if (dialogRef.current) dialogRef.current.dataset.viewerPhase = next;
  }, []);

  // Adapt max zoom sensibly to source image resolution (Section 51)
  const availableZoomSteps = useMemo(() => {
    if (!activeAsset) return [1] as const;
    const longEdge = Math.max(activeAsset.width, activeAsset.height);
    if (longEdge < 900) return ZOOM_STEPS.filter((z) => z <= 1.5);
    if (longEdge < 1400) return ZOOM_STEPS.filter((z) => z <= 2);
    return [...ZOOM_STEPS];
  }, [activeAsset]);

  const zoom = availableZoomSteps[Math.min(zoomIndex, availableZoomSteps.length - 1)] ?? 1;
  const canPan = zoom > 1 && Boolean(activeAsset) && mediaStatus !== "error";

  const resetTransform = useCallback(() => {
    setZoomIndex(0);
    setPan({ x: 0, y: 0 });
    setIsDragging(false);
    dragRef.current.active = false;
  }, []);

  const finishClose = useCallback(() => {
    cancelAnimRef.current?.();
    cancelAnimRef.current = null;
    const dialog = dialogRef.current;
    if (dialog?.open) dialog.close();
    unlockScroll(LOCK_TOKEN);
    showCursor();
    setDomPhase("closed");
    const trigger = triggerRef.current;
    triggerRef.current = null;
    onCloseComplete();
    window.requestAnimationFrame(() => {
      if (trigger?.isConnected) {
        trigger.focus({ preventScroll: true });
      } else if (fallbackFocusRef?.current?.isConnected) {
        fallbackFocusRef.current.focus({ preventScroll: true });
      }
    });
  }, [fallbackFocusRef, onCloseComplete, setDomPhase, showCursor]);

  const closeViewer = useCallback(
    (immediate = false) => {
      if (phaseRef.current === "closed" || phaseRef.current === "closing") return;
      setDomPhase("closing");
      const dialog = dialogRef.current;
      if (immediate || reduced || !dialog) {
        finishClose();
        return;
      }
      cancelAnimRef.current?.();
      cancelAnimRef.current = animateLightboxOut(dialog, stageRef.current, finishClose);
    },
    [finishClose, reduced, setDomPhase]
  );

  // External DOM synchronization only (showModal, scroll lock, cursor hide, GSAP entrance).
  // Runs strictly once per mounted keyed session; live reduced-motion updates never tear down the dialog.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    cleanupClosingRef.current = false;

    if (!triggerRef.current && document.activeElement instanceof HTMLElement) {
      triggerRef.current = document.activeElement;
    }

    if (!dialog.open) dialog.showModal();
    lockScroll(LOCK_TOKEN, { persistAcrossRouteChange: false });
    hideCursor();
    setDomPhase("opening");

    if (reducedRef.current) {
      setDomPhase("open");
    } else {
      const stage = stageRef.current;
      const sourceRect = sourceRectRef.current;
      if (
        credentialsConfig.credentials.viewer.sharedElementTransition &&
        sourceRect &&
        sourceRect.width > 40 &&
        sourceRect.height > 40 &&
        stage
      ) {
        const targetRect = stage.getBoundingClientRect();
        const dx =
          sourceRect.left + sourceRect.width / 2 - (targetRect.left + targetRect.width / 2);
        const dy =
          sourceRect.top + sourceRect.height / 2 - (targetRect.top + targetRect.height / 2);
        const scale = Math.max(
          0.35,
          Math.min(
            0.95,
            Math.min(
              sourceRect.width / Math.max(targetRect.width, 1),
              sourceRect.height / Math.max(targetRect.height, 1)
            )
          )
        );
        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          onComplete: () => setDomPhase("open"),
        });
        tl.fromTo(
          dialog,
          { opacity: 0 },
          { opacity: 1, duration: 0.36, clearProps: "opacity" },
          0
        ).fromTo(
          stage,
          { x: dx, y: dy, scale, opacity: 0.4 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            duration: credentialsConfig.animation.viewerOpenDuration,
            clearProps: "transform,opacity",
          },
          0.02
        );
        cancelAnimRef.current = () => {
          tl.kill();
          gsap.set([dialog, stage], { clearProps: "opacity,transform" });
        };
      } else {
        cancelAnimRef.current = animateLightboxIn(dialog, stage);
        setDomPhase("open");
      }
    }

    return () => {
      cancelAnimRef.current?.();
      cancelAnimRef.current = null;
      if (dialog.open) {
        // Flag cleanup close so StrictMode's asynchronously queued `close` event is ignored after remount.
        cleanupClosingRef.current = true;
        dialog.close();
      }
      unlockScroll(LOCK_TOKEN);
      showCursor();
    };
  }, [hideCursor, setDomPhase, showCursor]);

  // Dismiss cleanly on route change
  useEffect(() => {
    if (initialPathnameRef.current === null) {
      initialPathnameRef.current = pathname;
      return;
    }
    if (initialPathnameRef.current !== pathname) {
      closeViewer(true);
    }
  }, [closeViewer, pathname]);

  const navigateTo = useCallback(
    (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= items.length || nextIndex === activeIndex) return;
      const direction = nextIndex > activeIndex ? 1 : -1;
      resetTransform();
      setCopiedId(false);
      setActiveIndex(nextIndex);
      setMediaStatus(initialMediaStatusFor(items[nextIndex], request.simulatedMediaState));

      if (!reduced && imageWrapRef.current) {
        setDomPhase("switching");
        gsap.fromTo(
          imageWrapRef.current,
          { opacity: 0, x: direction * 28 },
          {
            opacity: 1,
            x: 0,
            duration: credentialsConfig.animation.viewerSwitchDuration,
            ease: "power3.out",
            clearProps: "transform,opacity",
            onComplete: () => setDomPhase("open"),
          }
        );
      }
    },
    [activeIndex, items, reduced, request.simulatedMediaState, resetTransform, setDomPhase]
  );

  const stepZoom = useCallback(
    (delta: number) => {
      setZoomIndex((prev) => {
        const next = Math.min(availableZoomSteps.length - 1, Math.max(0, prev + delta));
        if (next === 0) setPan({ x: 0, y: 0 });
        return next;
      });
    },
    [availableZoomSteps.length]
  );

  const clampPan = useCallback(
    (x: number, y: number) => {
      const stage = stageRef.current;
      if (!stage || zoom <= 1) return { x: 0, y: 0 };
      const maxX = ((zoom - 1) * stage.clientWidth) / 2;
      const maxY = ((zoom - 1) * stage.clientHeight) / 2;
      return {
        x: Math.max(-maxX, Math.min(maxX, x)),
        y: Math.max(-maxY, Math.min(maxY, y)),
      };
    },
    [zoom]
  );

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!canPan || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: pan.x,
      originY: pan.y,
    };
    setIsDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const dx = event.clientX - dragRef.current.startX;
    const dy = event.clientY - dragRef.current.startY;
    setPan(clampPan(dragRef.current.originX + dx, dragRef.current.originY + dy));
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragRef.current.active = false;
    setIsDragging(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      navigateTo(activeIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigateTo(activeIndex - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      navigateTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      navigateTo(items.length - 1);
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      stepZoom(1);
    } else if (event.key === "-") {
      event.preventDefault();
      stepZoom(-1);
    } else if (event.key === "0") {
      event.preventDefault();
      resetTransform();
    }
  };

  const handleCopyId = async () => {
    if (!current?.credentialId) return;
    try {
      await navigator.clipboard.writeText(current.credentialId);
      setCopiedId(true);
      window.setTimeout(() => setCopiedId(false), 1800);
    } catch {
      // Clipboard unavailable — ignore gracefully
    }
  };

  if (!current) return null;

  const total = items.length;
  const hasMultiple = total > 1;
  const isAtMinZoom = zoomIndex <= 0;
  const isAtMaxZoom = zoomIndex >= availableZoomSteps.length - 1;

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby="credential-viewer-title"
      data-credential-viewer=""
      data-viewer-phase="opening"
      className="cv-dialog"
      onCancel={(event) => {
        event.preventDefault();
        closeViewer();
      }}
      onClose={() => {
        // Ignore stale asynchronously queued `close` events fired by React StrictMode effect cleanup
        // when the dialog has already been reopened by the remount effect.
        if (dialogRef.current?.open || cleanupClosingRef.current) {
          cleanupClosingRef.current = false;
          return;
        }
        if (phaseRef.current !== "closed" && phaseRef.current !== "closing") {
          closeViewer(true);
        }
      }}
      onKeyDown={handleKeyDown}
    >
      <div className="cv-shell">
        <header className="cv-header">
          <div className="cv-header-title-wrap">
            <p className="cv-issuer">
              {current.issuer.name} · {current.credentialTypeLabel}
            </p>
            <h2 id="credential-viewer-title" className="cv-title">
              {current.title}
            </h2>
          </div>

          <div className="cv-header-actions">
            {hasMultiple && (
              <p className="cv-counter" aria-live="polite">
                <strong>{String(activeIndex + 1).padStart(2, "0")}</strong>
                {" / "}
                {String(total).padStart(2, "0")}
              </p>
            )}
            <button
              type="button"
              className="cv-icon-btn"
              aria-label="Close credential viewer"
              autoFocus
              onClick={() => closeViewer()}
            >
              <X className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          ref={stageRef}
          className="cv-stage"
          data-pannable={canPan ? "true" : "false"}
          data-dragging={isDragging ? "true" : "false"}
          data-viewer-status={mediaStatus}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <div
            ref={imageWrapRef}
            className="cv-media-wrap"
            style={{
              transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            }}
          >
            {mediaStatus === "loading" && (
              <div className="cv-state-box" role="status" aria-live="polite">
                <span className="cv-spinner" aria-hidden="true" />
                <p>Loading credential preview…</p>
              </div>
            )}

            {mediaStatus === "error" ? (
              <div className="cv-state-box cv-state-box--error" role="alert">
                <p className="cv-state-heading">Certificate preview could not be loaded.</p>
                <p className="cv-state-sub">
                  All verified credential metadata remains available below
                  {current.credentialUrl
                    ? ", or you can open the official issuer record directly."
                    : "."}
                </p>
              </div>
            ) : activeAsset && request.simulatedMediaState !== "loading" ? (
              activeAsset.devSpecimen ? (
                // eslint-disable-next-line @next/next/no-img-element -- Development specimen SVG preview
                <img
                  key={current.id}
                  src={activeAsset.src}
                  alt={activeAsset.alt}
                  width={activeAsset.width}
                  height={activeAsset.height}
                  draggable={false}
                  className="cv-image"
                  onLoad={() => setMediaStatus("loaded")}
                  onError={() => setMediaStatus("error")}
                />
              ) : (
                <Image
                  key={current.id}
                  src={activeAsset.src}
                  alt={activeAsset.alt}
                  width={activeAsset.width}
                  height={activeAsset.height}
                  sizes="92vw"
                  quality={92}
                  draggable={false}
                  className="cv-image"
                  onLoad={() => setMediaStatus("loaded")}
                  onError={() => setMediaStatus("error")}
                />
              )
            ) : !activeAsset ? (
              <div className="cv-text-equivalent">
                <p className="cv-text-eq-label">Text Credential Record</p>
                <p className="cv-text-eq-title">{current.title}</p>
                <p className="cv-text-eq-issuer">Issued by {current.issuer.name}</p>
                <p className="cv-text-eq-meta">
                  Issued {current.validity.issueLabel} · {current.validity.label}
                </p>
                {current.description && <p className="cv-text-eq-desc">{current.description}</p>}
              </div>
            ) : null}
          </div>
        </div>

        <footer className="cv-footer">
          <div className="cv-meta-block">
            <div className="cv-meta-chips">
              <span>Issued {current.validity.issueLabel}</span>
              <span data-validity={current.validity.state}>{current.validity.label}</span>
              <span>{current.verificationLabel}</span>
              {activeAsset?.redactedPreview && <span>Redacted preview</span>}
            </div>

            {current.credentialId && (
              <div className="cv-id-row">
                <span className="cv-id-label">Credential ID:</span>
                <code className="cv-id-code">{current.credentialId}</code>
                <button
                  type="button"
                  className="cv-copy-btn"
                  onClick={handleCopyId}
                  aria-label={copiedId ? "Credential ID copied" : "Copy credential ID"}
                >
                  {copiedId ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                  <span>{copiedId ? "Copied" : "Copy"}</span>
                </button>
              </div>
            )}

            {current.description && <p className="cv-desc">{current.description}</p>}
          </div>

          <div className="cv-controls-bar">
            {activeAsset && mediaStatus !== "error" && (
              <div className="cv-control-group" role="group" aria-label="Certificate zoom controls">
                <button
                  type="button"
                  className="cv-icon-btn"
                  aria-label="Zoom out"
                  disabled={isAtMinZoom}
                  onClick={() => stepZoom(-1)}
                >
                  <ZoomOut size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                </button>
                <span className="cv-zoom-readout" aria-live="polite">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  className="cv-icon-btn"
                  aria-label="Zoom in"
                  disabled={isAtMaxZoom}
                  onClick={() => stepZoom(1)}
                >
                  <ZoomIn size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="cv-icon-btn"
                  aria-label="Reset zoom and position"
                  disabled={isAtMinZoom && pan.x === 0 && pan.y === 0}
                  onClick={resetTransform}
                >
                  <RotateCcw size={16} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                </button>
              </div>
            )}

            {hasMultiple && (
              <div className="cv-control-group" role="group" aria-label="Credential navigation">
                <button
                  type="button"
                  className="cv-icon-btn"
                  aria-label="Previous credential"
                  disabled={activeIndex === 0}
                  onClick={() => navigateTo(activeIndex - 1)}
                >
                  <ArrowLeft size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="cv-icon-btn"
                  aria-label="Next credential"
                  disabled={activeIndex >= total - 1}
                  onClick={() => navigateTo(activeIndex + 1)}
                >
                  <ArrowRight size={18} strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                </button>
              </div>
            )}

            <div className="cv-action-links">
              {current.credentialUrl && (
                <a
                  href={current.credentialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cv-pill-link cv-pill-link--primary"
                >
                  Verify credential
                  <ArrowUpRight size={15} aria-hidden="true" />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {current.documentAsset && (
                <a href={current.documentAsset.href} download className="cv-pill-link">
                  <Download size={14} aria-hidden="true" />
                  {current.documentAsset.label ?? `Download ${current.documentAsset.format}`}
                </a>
              )}
            </div>
          </div>
        </footer>
      </div>
    </dialog>
  );
}

/**
 * Accessible Fullscreen Credential Viewer (Prompt 24 Sections 43–59).
 * Mounts an isolated keyed session only while open so zero hidden focusable elements
 * exist when closed and React 19 renders stay cascade-free.
 */
export function CredentialViewer({
  request,
  onCloseComplete,
  fallbackFocusRef,
  disableMotion = false,
}: CredentialViewerProps) {
  if (!request || request.items.length === 0) return null;
  return (
    <CredentialViewerSession
      key={request.requestId}
      request={request}
      onCloseComplete={onCloseComplete}
      fallbackFocusRef={fallbackFocusRef}
      disableMotion={disableMotion}
    />
  );
}
