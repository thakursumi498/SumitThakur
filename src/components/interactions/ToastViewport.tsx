"use client";

import { useSyncExternalStore } from "react";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH, X } from "@/components/ui/Icons";
import {
  dismissToast,
  getToastsSnapshot,
  pauseToastTimer,
  resumeToastTimer,
  subscribeToasts,
  type ToastItem,
} from "@/lib/interactions/toast-store";

const EMPTY_TOASTS: readonly ToastItem[] = [];

function formatAnnouncement(toast: ToastItem | undefined): string {
  if (!toast) return "";
  return toast.description ? `${toast.title}. ${toast.description}` : toast.title;
}

/**
 * Minimal, high-contrast editorial notification viewport (Phase 8.4 Section 13, Phase 9.4 Section 36).
 *
 * - Keeps polite and assertive live regions permanently mounted in the DOM so screen readers
 *   never miss the first notification and never double-announce nested roles.
 * - Pauses auto-dismissal on pointer hover or keyboard focus and supports Escape dismissal.
 * - Error notifications stay persistent until dismissed by the user.
 */
export function ToastViewport() {
  const toasts = useSyncExternalStore(subscribeToasts, getToastsSnapshot, () => EMPTY_TOASTS);

  const latestPolite = [...toasts].reverse().find((toast) => toast.kind !== "error");
  const latestAlert = [...toasts].reverse().find((toast) => toast.kind === "error");

  return (
    <div
      role="region"
      aria-label="Notifications"
      data-toast-viewport=""
      className="mi-toast-viewport"
    >
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {formatAnnouncement(latestPolite)}
      </div>
      <div role="alert" aria-atomic="true" className="sr-only">
        {formatAnnouncement(latestAlert)}
      </div>

      {toasts.map((toast) => (
        <div
          key={toast.id}
          data-toast-item=""
          data-toast-kind={toast.kind}
          onMouseEnter={() => pauseToastTimer(toast.id)}
          onMouseLeave={() => resumeToastTimer(toast.id)}
          onFocus={() => pauseToastTimer(toast.id)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
              resumeToastTimer(toast.id);
            }
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.stopPropagation();
              dismissToast(toast.id);
            }
          }}
          className="mi-toast"
        >
          <span aria-hidden="true" className="mi-toast-rail" />
          <div className="mi-toast-body">
            <p className="mi-toast-title">{toast.title}</p>
            {toast.description ? <p className="mi-toast-desc">{toast.description}</p> : null}
            {toast.actionLabel && toast.actionHref ? (
              <TransitionLink
                href={toast.actionHref}
                onNavigateStart={() => dismissToast(toast.id)}
                className="mi-toast-action"
              >
                <span>{toast.actionLabel}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label={`Dismiss notification: ${toast.title}`}
            className="mi-toast-dismiss"
          >
            <X className="h-3.5 w-3.5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
