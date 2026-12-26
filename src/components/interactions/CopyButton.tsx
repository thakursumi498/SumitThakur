"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { copyTextToClipboard } from "@/lib/interactions/clipboard";
import { showToast } from "@/lib/interactions/toast-store";
import { cn } from "@/lib/utils";

export interface CopyButtonProps {
  /** Exact text to write to clipboard strictly on user click */
  value: string;
  /** Human-readable name shown in feedback (e.g. "Email address", "Resume link") */
  subjectLabel: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel?: string;
  /** Emit a centralized toast notification in addition to inline confirmation */
  notify?: boolean;
  onCopied?: (success: boolean) => void;
  className?: string;
}

/**
 * Reusable accessible clipboard action with accurate confirmation and graceful error handling
 * (Phase 8.4 Section 12). Never reports success until clipboard write actually resolves `true`.
 */
export function CopyButton({
  value,
  subjectLabel,
  label = "Copy",
  copiedLabel = "Copied",
  ariaLabel,
  notify = true,
  onCopied,
  className,
}: CopyButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    const ok = await copyTextToClipboard(value);
    if (ok) {
      setStatus("copied");
      if (notify) {
        showToast({
          kind: "success",
          title: `${subjectLabel} copied`,
          description: value.length <= 48 ? value : undefined,
        });
      }
      onCopied?.(true);
    } else {
      setStatus("error");
      if (notify) {
        showToast({
          kind: "error",
          title: `Could not copy ${subjectLabel.toLowerCase()}`,
          description: "Clipboard permission was unavailable. Please copy manually.",
        });
      }
      onCopied?.(false);
    }

    timerRef.current = window.setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, 3000);
  }, [value, subjectLabel, notify, onCopied]);

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      data-copy-button=""
      data-copy-status={status}
      aria-label={ariaLabel ?? `Copy ${subjectLabel}`}
      className={cn("mi-copy-btn", className)}
    >
      {status === "copied" ? (
        <Check
          className="h-3.5 w-3.5 shrink-0"
          strokeWidth={ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
      ) : (
        <Copy className="h-3.5 w-3.5 shrink-0" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      )}
      <span>{status === "copied" ? copiedLabel : label}</span>
    </button>
  );
}
