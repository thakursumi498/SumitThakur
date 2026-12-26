"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CursorTarget } from "@/components/interactions/CursorTarget";
import { ArrowUpRight } from "@/components/ui/Icons";
import { credentialsConfig } from "@/config/credentials";
import { gsap, refreshScrollTrigger } from "@/lib/animations";
import { ensureFlipRegistered, Flip } from "@/lib/animations/flip";
import {
  getCredentialCategoryCounts,
  getCredentialsByCategory,
} from "@/lib/credentials/getCredentials";
import type { CredentialCategoryId, PublishedCredential } from "@/types/credential";
import { CredentialViewer, type CredentialViewerOpenOptions } from "./CredentialViewer";

export interface CertificationGalleryClientProps {
  credentials: readonly PublishedCredential[];
  reduced?: boolean;
  /** Optional initial category override strictly for playground testing */
  initialCategory?: "all" | CredentialCategoryId;
  /** Optional playground trigger controls for viewer loading/error state verification */
  enableDevViewerStateButtons?: boolean;
}

export function CertificationGalleryClient({
  credentials,
  reduced = false,
  initialCategory = "all",
  enableDevViewerStateButtons = false,
}: CertificationGalleryClientProps) {
  const gridRef = useRef<HTMLUListElement | null>(null);
  const firstFilterRef = useRef<HTMLButtonElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const flipAnimRef = useRef<gsap.core.Timeline | null>(null);

  const { isReducedMotion } = useAnimationContext();
  const simple = reduced || isReducedMotion;

  const requestSeqRef = useRef(0);
  const [selectedCategory, setSelectedCategory] = useState<"all" | CredentialCategoryId>(
    initialCategory
  );
  const [showAll, setShowAll] = useState(false);
  const [viewerRequest, setViewerRequest] = useState<CredentialViewerOpenOptions | null>(null);

  const categories = useMemo(() => getCredentialCategoryCounts(credentials), [credentials]);

  const showFilters =
    credentialsConfig.credentials.filters.enabled &&
    credentials.length >= credentialsConfig.credentials.filters.minimumRecords &&
    categories.length - 1 >= credentialsConfig.credentials.filters.minimumCategories;

  const filteredCredentials = useMemo(
    () => getCredentialsByCategory(credentials, selectedCategory),
    [credentials, selectedCategory]
  );

  const visibleLimit = credentialsConfig.credentials.initialVisibleCount;
  const visibleCredentials = showAll
    ? filteredCredentials
    : filteredCredentials.slice(0, visibleLimit);
  const hiddenCount = Math.max(0, filteredCredentials.length - visibleCredentials.length);

  const handleSelectCategory = useCallback(
    (nextCat: "all" | CredentialCategoryId) => {
      if (nextCat === selectedCategory) return;
      if (!simple && gridRef.current) {
        ensureFlipRegistered();
        flipAnimRef.current?.kill();
        const cards = gridRef.current.querySelectorAll<HTMLElement>("[data-cred-flip]");
        if (cards.length > 0) {
          flipStateRef.current = Flip.getState(cards);
        }
      }
      setSelectedCategory(nextCat);
      setShowAll(false);
    },
    [selectedCategory, simple]
  );

  // Execute GSAP Flip layout transition cleanly after filtered DOM updates
  useLayoutEffect(() => {
    const state = flipStateRef.current;
    flipStateRef.current = null;
    const grid = gridRef.current;
    if (!state || !grid || simple) {
      refreshScrollTrigger();
      return;
    }

    ensureFlipRegistered();
    flipAnimRef.current?.kill();
    const cards = grid.querySelectorAll<HTMLElement>("[data-cred-flip]");
    if (cards.length === 0) {
      refreshScrollTrigger();
      return;
    }

    flipAnimRef.current = Flip.from(state, {
      targets: cards,
      duration: credentialsConfig.animation.filterDuration,
      ease: "power3.inOut",
      stagger: 0.03,
      scale: false,
      simple: true,
      onEnter: (elements) =>
        gsap.fromTo(
          elements,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.42, ease: "power3.out", clearProps: "opacity,transform" }
        ),
      onComplete: () => {
        refreshScrollTrigger();
      },
    });

    return () => {
      flipAnimRef.current?.kill();
    };
  }, [selectedCategory, showAll, simple]);

  const openCredential = (
    index: number,
    triggerEl: HTMLElement | null,
    simulatedMediaState?: "loading" | "error"
  ) => {
    const frame = triggerEl?.querySelector<HTMLElement>(".cert-preview-frame");
    const sourceRect = frame
      ? frame.getBoundingClientRect()
      : (triggerEl?.getBoundingClientRect() ?? null);
    requestSeqRef.current += 1;
    setViewerRequest({
      requestId: requestSeqRef.current,
      items: visibleCredentials,
      index,
      trigger: triggerEl,
      sourceRect,
      simulatedMediaState,
    });
  };

  return (
    <div className="cert-gallery-shell">
      {/* Category Filters — only shown when >= 5 credentials & >= 2 categories */}
      {showFilters && (
        <div className="cert-filters" role="group" aria-label="Filter credentials by category">
          {categories.map((cat, idx) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                ref={idx === 0 ? firstFilterRef : undefined}
                type="button"
                aria-pressed={active}
                data-active={active ? "true" : "false"}
                className="cert-filter-pill"
                onClick={() => handleSelectCategory(cat.id)}
              >
                <span>{cat.label}</span>{" "}
                <span className="cert-filter-count" aria-hidden="true">
                  {cat.count}
                </span>
                <span className="sr-only">
                  {` (${cat.count} ${cat.count === 1 ? "credential" : "credentials"})`}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Optional dev-only buttons to verify viewer loading & error states in Section 100 playground */}
      {enableDevViewerStateButtons && visibleCredentials.length > 0 && (
        <div className="cert-dev-viewer-bar">
          <span className="cred-eyebrow">Viewer states (Dev only):</span>
          <button
            type="button"
            className="cert-dev-btn"
            onClick={(e) => openCredential(0, e.currentTarget, "loading")}
          >
            Preview loading state
          </button>
          <button
            type="button"
            className="cert-dev-btn"
            onClick={(e) => openCredential(0, e.currentTarget, "error")}
          >
            Preview error state
          </button>
        </div>
      )}

      {/* Gallery Grid or Empty Filter State */}
      {visibleCredentials.length === 0 ? (
        <div className="cert-empty-state" role="status">
          <p>No credentials in this category yet.</p>
          <button
            type="button"
            className="cert-reset-btn"
            onClick={() => handleSelectCategory("all")}
          >
            Reset filters
          </button>
        </div>
      ) : (
        <ul ref={gridRef} role="list" className="cert-grid">
          {visibleCredentials.map((cred, index) => {
            const preview = cred.thumbnail ?? cred.previewAsset;
            const orientation = preview?.orientation ?? "landscape";
            const viewerTriggerLabel = `Inspect ${cred.title} issued by ${cred.issuer.name}`;

            return (
              <li key={cred.id} data-cred-flip={cred.id} className="cert-card">
                {/* Primary interactive preview button — never wraps sibling links */}
                <CursorTarget mode="project" label="View" disabled={simple}>
                  <button
                    type="button"
                    className="cert-card-trigger"
                    aria-label={preview ? viewerTriggerLabel : undefined}
                    aria-haspopup="dialog"
                    onClick={(event) => openCredential(index, event.currentTarget)}
                  >
                    <div className={`cert-preview-frame cert-preview-frame--${orientation}`}>
                      {preview ? (
                        preview.devSpecimen ? (
                          // eslint-disable-next-line @next/next/no-img-element -- Development specimen SVG
                          <img
                            src={preview.src}
                            alt={preview.alt}
                            width={preview.width}
                            height={preview.height}
                            className="cert-preview-img"
                          />
                        ) : (
                          <Image
                            src={preview.src}
                            alt={preview.alt}
                            width={preview.width}
                            height={preview.height}
                            sizes="(max-width: 767px) 92vw, (max-width: 1199px) 46vw, 30vw"
                            className="cert-preview-img"
                          />
                        )
                      ) : (
                        <div className="cert-text-fallback">
                          <span className="cert-text-fallback-type">
                            {cred.credentialTypeLabel}
                          </span>{" "}
                          <span className="cert-text-fallback-title">{cred.title}</span>{" "}
                          <span className="cert-text-fallback-issuer">{cred.issuer.name}</span>
                          <span className="sr-only"> — View credential details</span>
                        </div>
                      )}
                    </div>
                  </button>
                </CursorTarget>

                {/* Non-nested structured metadata & independent actions */}
                <div className="cert-card-body">
                  <div className="cert-card-meta-top">
                    <span className="cert-issuer-name">{cred.issuer.name}</span>
                    <span className="cert-type-label">{cred.credentialTypeLabel}</span>
                  </div>

                  <h3 className="cert-card-title">{cred.title}</h3>

                  <div className="cert-card-meta-bottom">
                    <span className="cert-date">
                      Issued <time dateTime={cred.issueDate}>{cred.validity.issueLabel}</time>
                    </span>
                    <span className="cert-validity" data-validity={cred.validity.state}>
                      {cred.validity.label}
                    </span>
                  </div>

                  <p className="cert-verification-line" data-verification={cred.verificationStatus}>
                    {cred.verificationLabel}
                  </p>

                  <div className="cert-card-actions">
                    <button
                      type="button"
                      className="cert-action-btn"
                      aria-haspopup="dialog"
                      onClick={(event) => openCredential(index, event.currentTarget)}
                    >
                      View credential
                    </button>

                    {cred.credentialUrl && (
                      <a
                        href={cred.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-verify-link ds-link-underline"
                      >
                        Verify credential
                        <ArrowUpRight size={14} aria-hidden="true" />
                        <span className="sr-only"> for {cred.title} (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Progressive disclosure for collections > 6 */}
      {hiddenCount > 0 && (
        <div className="cert-expand-row">
          <button type="button" className="cert-expand-btn" onClick={() => setShowAll(true)}>
            View all credentials ({filteredCredentials.length})
          </button>
        </div>
      )}

      {/* Single Reusable Accessible Fullscreen Credential Viewer */}
      <CredentialViewer
        request={viewerRequest}
        onCloseComplete={() => setViewerRequest(null)}
        fallbackFocusRef={firstFilterRef}
        disableMotion={simple}
      />
    </div>
  );
}
