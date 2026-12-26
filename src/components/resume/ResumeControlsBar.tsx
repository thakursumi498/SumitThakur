"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Copy, Download, ICON_STROKE_WIDTH, Printer, Share2 } from "@/components/ui/Icons";
import { copyTextToClipboard, showToast } from "@/lib/interactions";
import { buildResumeModeHref } from "@/lib/resume/selectors";
import { trackPortfolioEvent } from "@/lib/analytics/client";
import type { ResolvedResumeDocument, ResumeViewMode } from "@/types/resume";
import { cn } from "@/lib/utils";

export interface ResumeControlsBarProps {
  mode: ResumeViewMode;
  enableRecruiterMode: boolean;
  document: ResolvedResumeDocument;
  onModeChange: (nextMode: ResumeViewMode) => void;
  className?: string;
}

/**
 * Sticky-capable utility & viewing-mode control bar for `/resume` (Sections 06, 17, 21).
 *
 * - Keyboard-accessible Portfolio Mode / Recruiter Mode switch (`role="radiogroup"` + arrow keys).
 * - Browser A4 print trigger (`window.print()`).
 * - Shareable resume link copy (current view + direct Recruiter Mode URL) & progressive Web Share API.
 * - Cleanly hidden in `@media print` via `[data-resume-no-print]`.
 */
export function ResumeControlsBar({
  mode,
  enableRecruiterMode,
  document: resumeDoc,
  onModeChange,
  className,
}: ResumeControlsBarProps) {
  const [feedback, setFeedback] = useState<{
    kind: "idle" | "copied" | "recruiter" | "error";
    text: string;
  }>({
    kind: "idle",
    text: "",
  });
  const canNativeShare = useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
    () => false
  );
  const timerRef = useRef<number | null>(null);
  const portfolioBtnRef = useRef<HTMLButtonElement | null>(null);
  const recruiterBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const announce = useCallback((kind: "copied" | "recruiter" | "error", text: string) => {
    setFeedback({ kind, text });
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setFeedback({ kind: "idle", text: "" });
    }, 3200);
  }, []);

  const getAbsoluteResumeUrl = useCallback((targetMode: ResumeViewMode) => {
    const relative = buildResumeModeHref(targetMode);
    if (typeof window === "undefined") return relative;
    return `${window.location.origin}${relative}`;
  }, []);

  const handleCopyLink = useCallback(
    async (targetMode: ResumeViewMode, feedbackKind: "copied" | "recruiter") => {
      const url = getAbsoluteResumeUrl(targetMode);
      const ok = await copyTextToClipboard(url);
      if (ok) {
        const message =
          targetMode === "recruiter"
            ? "Recruiter mode link copied to clipboard."
            : "Resume link copied to clipboard.";
        announce(feedbackKind, message);
        showToast({
          kind: "success",
          title: targetMode === "recruiter" ? "Recruiter URL copied" : "Resume link copied",
          description: url,
        });
      } else {
        announce("error", "Unable to copy automatically — copy the URL from your address bar.");
        showToast({
          kind: "error",
          title: "Clipboard unavailable",
          description: "Copy the resume URL directly from your address bar.",
        });
      }
    },
    [announce, getAbsoluteResumeUrl]
  );

  const handleNativeShare = useCallback(async () => {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") return;
    try {
      await navigator.share({
        title: "Sumit Thakur — Resume",
        text: "Structured engineering resume of Sumit Thakur — Software Engineer & Creative Developer.",
        url: getAbsoluteResumeUrl(mode),
      });
      announce("copied", "Resume link shared.");
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      await handleCopyLink(mode, "copied");
    }
  }, [announce, getAbsoluteResumeUrl, handleCopyLink, mode]);

  const handlePrint = useCallback(() => {
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
  }, []);

  const handleModeKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!enableRecruiterMode) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      const next: ResumeViewMode = mode === "portfolio" ? "recruiter" : "portfolio";
      onModeChange(next);
      (next === "recruiter" ? recruiterBtnRef : portfolioBtnRef).current?.focus();
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      const next: ResumeViewMode = mode === "recruiter" ? "portfolio" : "recruiter";
      onModeChange(next);
      (next === "recruiter" ? recruiterBtnRef : portfolioBtnRef).current?.focus();
    }
  };

  return (
    <div
      data-resume-controls=""
      data-resume-no-print=""
      className={cn("res-controls-bar", className)}
    >
      <div className="res-container res-controls-inner">
        {enableRecruiterMode ? (
          <div className="res-mode-group" role="radiogroup" aria-label="Resume viewing mode">
            <button
              ref={portfolioBtnRef}
              type="button"
              role="radio"
              aria-checked={mode === "portfolio"}
              tabIndex={mode === "portfolio" ? 0 : -1}
              data-resume-mode-btn="portfolio"
              onClick={() => {
                if (mode !== "portfolio") {
                  trackPortfolioEvent("resume_mode_changed", { mode: "portfolio" });
                }
                onModeChange("portfolio");
              }}
              onKeyDown={handleModeKeyDown}
              className="res-mode-btn"
            >
              Portfolio Mode
            </button>
            <button
              ref={recruiterBtnRef}
              type="button"
              role="radio"
              aria-checked={mode === "recruiter"}
              tabIndex={mode === "recruiter" ? 0 : -1}
              data-resume-mode-btn="recruiter"
              onClick={() => {
                if (mode !== "recruiter") {
                  trackPortfolioEvent("resume_mode_changed", { mode: "recruiter" });
                }
                onModeChange("recruiter");
              }}
              onKeyDown={handleModeKeyDown}
              className="res-mode-btn"
            >
              Recruiter Mode
            </button>
          </div>
        ) : (
          <div />
        )}

        <div className="res-utility-actions">
          {resumeDoc.available ? (
            <a
              href={resumeDoc.filePath}
              download={resumeDoc.downloadFilename}
              onClick={() =>
                trackPortfolioEvent("resume_download_clicked", {
                  documentStatus: resumeDoc.status === "approved" ? "approved" : "draft",
                  source: "resume-controls",
                })
              }
              aria-label={
                resumeDoc.status === "draft"
                  ? `Draft PDF — Download Sumit Thakur draft resume (${resumeDoc.fileSizeLabel ?? "PDF"})`
                  : `Download PDF — Download Sumit Thakur resume (${resumeDoc.fileSizeLabel ?? "PDF"})`
              }
              className="res-utility-btn res-utility-btn--accent"
            >
              <Download
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>{resumeDoc.status === "draft" ? "Draft PDF" : "Download PDF"}</span>
            </a>
          ) : null}

          <button
            type="button"
            onClick={handlePrint}
            aria-label="Print resume in A4 format"
            className="res-utility-btn"
          >
            <Printer
              className="h-3.5 w-3.5 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>Print resume</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopyLink(mode, "copied")}
            aria-label={
              feedback.kind === "copied"
                ? "Link copied to clipboard"
                : "Copy link — copy current resume URL"
            }
            className="res-utility-btn"
          >
            {feedback.kind === "copied" ? (
              <Check
                className="h-3.5 w-3.5 shrink-0 text-[#36B37E]"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            ) : (
              <Copy
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            )}
            <span>{feedback.kind === "copied" ? "Link copied" : "Copy link"}</span>
          </button>

          {enableRecruiterMode && mode !== "recruiter" ? (
            <button
              type="button"
              onClick={() => handleCopyLink("recruiter", "recruiter")}
              aria-label={
                feedback.kind === "recruiter"
                  ? "Recruiter URL copied to clipboard"
                  : "Recruiter URL — copy direct recruiter mode link"
              }
              className="res-utility-btn"
            >
              {feedback.kind === "recruiter" ? (
                <Check
                  className="h-3.5 w-3.5 shrink-0 text-[#36B37E]"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              ) : (
                <Copy
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              )}
              <span>
                {feedback.kind === "recruiter" ? "Recruiter URL copied" : "Recruiter URL"}
              </span>
            </button>
          ) : null}

          {canNativeShare ? (
            <button
              type="button"
              onClick={handleNativeShare}
              aria-label="Share resume link"
              className="res-utility-btn"
            >
              <Share2
                className="h-3.5 w-3.5 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
              <span>Share</span>
            </button>
          ) : null}
        </div>
      </div>

      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={cn(
          "res-controls-status",
          feedback.text ? "res-controls-status--visible" : "sr-only"
        )}
      >
        {feedback.text}
      </div>
    </div>
  );
}
