"use client";

import { type RefObject, useCallback, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { useCursorContext } from "@/components/interactions/CursorProvider";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ExternalLink, ICON_STROKE_WIDTH, X } from "@/components/ui/Icons";
import { skillsMotionConfig } from "@/config/skills";
import { ensureGsapRegistered, gsap, lockScroll, unlockScroll } from "@/lib/animations";
import type { PublishedTechnology } from "@/types/technology";
import { TechnologyIcon } from "./TechnologyIcon";

const LOCK_TOKEN = "technology-details";

export interface TechnologyDetailsDrawerProps {
  technology: PublishedTechnology | null;
  triggerElement: HTMLElement | null;
  /** Optional fallback element ref focused if the originating card was filtered out before close */
  fallbackFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
  onSelectPeerTechnology?: (technologyId: string) => void;
  disableMotion?: boolean;
  disableTransition?: boolean;
}

function TechnologyDetailsSession({
  technology,
  triggerElement,
  fallbackFocusRef,
  onClose,
  onSelectPeerTechnology,
  disableMotion = false,
  disableTransition = false,
}: Omit<TechnologyDetailsDrawerProps, "technology"> & { technology: PublishedTechnology }) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closingRef = useRef(false);
  const cleanupClosingRef = useRef(false);
  const pathname = usePathname();
  const initialPathnameRef = useRef(pathname);

  const { isReducedMotion, motionProfile } = useAnimationContext();
  const { hideCursor, showCursor } = useCursorContext();
  const reduced = disableMotion || isReducedMotion || motionProfile === "reduced";
  const reducedRef = useRef(reduced);

  useEffect(() => {
    reducedRef.current = reduced;
  }, [reduced]);

  const finishClose = useCallback(
    (restoreFocus: boolean) => {
      const dialog = dialogRef.current;
      if (dialog?.open) {
        cleanupClosingRef.current = true;
        dialog.close();
      }
      unlockScroll(LOCK_TOKEN);
      showCursor();
      closingRef.current = false;
      onClose();

      if (restoreFocus) {
        const fallbackEl = fallbackFocusRef?.current ?? null;
        const target =
          triggerElement && triggerElement.isConnected
            ? triggerElement
            : fallbackEl && fallbackEl.isConnected
              ? fallbackEl
              : null;
        if (target) {
          window.requestAnimationFrame(() => target.focus({ preventScroll: true }));
        }
      }
    },
    [onClose, showCursor, triggerElement, fallbackFocusRef]
  );

  const requestClose = useCallback(
    (options?: { immediate?: boolean; restoreFocus?: boolean }) => {
      if (closingRef.current) return;
      closingRef.current = true;
      const restore = options?.restoreFocus ?? true;
      const panel = panelRef.current;

      if (options?.immediate || reducedRef.current || !panel) {
        finishClose(restore);
        return;
      }

      ensureGsapRegistered();
      gsap.to(panel, {
        xPercent: 100,
        duration: skillsMotionConfig.detailsExitDuration,
        ease: "power3.inOut",
        overwrite: "auto",
        onComplete: () => finishClose(restore),
      });
    },
    [finishClose]
  );

  // Mount native <dialog>.showModal() + scoped scroll lock + cursor hide + slide-in
  useEffect(() => {
    const dialog = dialogRef.current;
    const panel = panelRef.current;
    if (!dialog) return;

    cleanupClosingRef.current = false;
    if (!dialog.open) {
      dialog.showModal();
    }
    lockScroll(LOCK_TOKEN, { persistAcrossRouteChange: false });
    hideCursor();

    if (panel && !reducedRef.current) {
      ensureGsapRegistered();
      gsap.fromTo(
        panel,
        { xPercent: 100 },
        {
          xPercent: 0,
          duration: skillsMotionConfig.detailsEnterDuration,
          ease: "power3.inOut",
          clearProps: "transform",
        }
      );
    }

    return () => {
      if (panel) gsap.killTweensOf(panel);
      if (dialog.open) {
        cleanupClosingRef.current = true;
        dialog.close();
      }
      unlockScroll(LOCK_TOKEN);
      showCursor();
    };
  }, [hideCursor, showCursor]);

  // Close cleanly if external navigation changes route
  useEffect(() => {
    if (pathname !== initialPathnameRef.current) {
      requestClose({ immediate: true, restoreFocus: false });
    }
  }, [pathname, requestClose]);

  const titleId = `tech-drawer-title-${technology.id}`;

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-labelledby={titleId}
      data-technology-details-dialog=""
      className="sk-drawer-dialog"
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          requestClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClose={() => {
        if (dialogRef.current?.open || cleanupClosingRef.current) {
          cleanupClosingRef.current = false;
          return;
        }
        if (!closingRef.current) {
          finishClose(true);
        }
      }}
    >
      <div ref={panelRef} className="sk-drawer-panel" data-lenis-prevent="">
        <div className="sk-drawer-header">
          <div className="sk-drawer-identity">
            <TechnologyIcon
              icon={technology.icon}
              brandColor={technology.brandColor}
              colorMode="brand"
              size="lg"
              surface="light"
            />
            <div>
              <p className="sk-eyebrow">{technology.primaryCategoryTitle}</p>
              <h2 id={titleId} className="sk-drawer-title">
                {technology.name}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="sk-drawer-close"
            aria-label={`Close ${technology.name} details`}
            autoFocus
            onClick={() => requestClose()}
          >
            <X className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          </button>
        </div>

        <div className="sk-drawer-body">
          <div className="sk-drawer-badges">
            {technology.usageLabel ? (
              <span className="sk-drawer-badge sk-drawer-badge--accent">
                {technology.usageLabel}
              </span>
            ) : null}
            {technology.categoryTitles.map((catTitle) => (
              <span key={catTitle} className="sk-drawer-badge">
                {catTitle}
              </span>
            ))}
          </div>

          <p className="sk-drawer-desc">{technology.description}</p>

          {technology.experienceContext ? (
            <div className="sk-drawer-section">
              <p className="sk-eyebrow">Usage context</p>
              <p className="sk-drawer-context">{technology.experienceContext}</p>
            </div>
          ) : null}

          {technology.relatedProjects.length > 0 ? (
            <div className="sk-drawer-section">
              <p className="sk-eyebrow">Used in projects ({technology.relatedProjects.length})</p>
              <ul role="list" className="sk-drawer-project-list">
                {technology.relatedProjects.map((project) => (
                  <li key={project.id} className="sk-drawer-project-item">
                    <TransitionLink
                      href={project.href}
                      transitionTitle={project.title}
                      disableTransition={disableTransition}
                      onClick={() => {
                        unlockScroll(LOCK_TOKEN);
                        showCursor();
                        onClose();
                      }}
                      className="sk-drawer-project-link"
                    >
                      <span className="sk-drawer-project-head">
                        <span className="sk-drawer-project-title">{project.title}</span>
                        <ArrowUpRight
                          className="h-4 w-4 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      </span>
                      <span className="sk-drawer-project-cat">{project.category}</span>
                      {project.usageSummary ? (
                        <span className="sk-drawer-project-usage">{project.usageSummary}</span>
                      ) : null}
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {technology.relatedExperiences.length > 0 ? (
            <div className="sk-drawer-section">
              <p className="sk-eyebrow">Professional experience</p>
              <ul role="list" className="sk-drawer-meta-list">
                {technology.relatedExperiences.map((exp) => (
                  <li key={exp.id}>
                    <TransitionLink
                      href={exp.href}
                      transitionTitle="Experience"
                      disableTransition={disableTransition}
                      onClick={() => {
                        unlockScroll(LOCK_TOKEN);
                        showCursor();
                        onClose();
                      }}
                      className="ds-link-underline sk-drawer-inline-link"
                    >
                      <span>
                        {exp.roleTitle} — {exp.companyName} ({exp.periodDisplay})
                      </span>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </TransitionLink>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {technology.relatedCredentials.length > 0 ? (
            <div className="sk-drawer-section">
              <p className="sk-eyebrow">Relevant credentials</p>
              <ul role="list" className="sk-drawer-meta-list">
                {technology.relatedCredentials.map((cred) => (
                  <li key={cred.id} className="sk-drawer-cred-item">
                    {cred.verificationUrl ? (
                      <a
                        href={cred.verificationUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ds-link-underline sk-drawer-inline-link"
                      >
                        <span>
                          {cred.title} · {cred.issuerName}
                        </span>
                        <ExternalLink
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="sk-drawer-cred-text">
                        {cred.title} · {cred.issuerName}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {technology.relatedTechnologies.length > 0 ? (
            <div className="sk-drawer-section">
              <p className="sk-eyebrow">Related technologies</p>
              <div className="sk-drawer-peers">
                {technology.relatedTechnologies.map((peer) =>
                  onSelectPeerTechnology ? (
                    <button
                      key={peer.id}
                      type="button"
                      className="sk-drawer-peer-btn"
                      onClick={() => onSelectPeerTechnology(peer.id)}
                    >
                      {peer.name}
                    </button>
                  ) : (
                    <span key={peer.id} className="sk-drawer-badge">
                      {peer.name}
                    </span>
                  )
                )}
              </div>
            </div>
          ) : null}

          {technology.officialUrl || technology.documentationUrl ? (
            <div className="sk-drawer-footer">
              {technology.officialUrl ? (
                <a
                  href={technology.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-link-underline sk-drawer-ext-link"
                >
                  <span>Official website</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
              {technology.documentationUrl ? (
                <a
                  href={technology.documentationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ds-link-underline sk-drawer-ext-link"
                >
                  <span>Documentation</span>
                  <ArrowUpRight
                    className="h-4 w-4 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}

/**
 * Accessible Native `<dialog>` Technology Details Drawer (Prompt 26 Sections 42–45).
 * Keyed per open session for clean React 19 StrictMode lifecycle safety.
 */
export function TechnologyDetailsDrawer(props: TechnologyDetailsDrawerProps) {
  if (!props.technology) return null;
  return (
    <TechnologyDetailsSession key={props.technology.id} {...props} technology={props.technology} />
  );
}
