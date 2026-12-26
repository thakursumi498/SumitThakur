"use client";

import { useWatch, type Control } from "react-hook-form";
import { contactConfig } from "@/config/contact";
import type { ContactFormValuesState } from "@/types/contact";
import { cn } from "@/lib/utils";

export interface MessageCharacterCounterProps {
  control: Control<ContactFormValuesState>;
  maxLength?: number;
  id?: string;
  className?: string;
}

/**
 * Lightweight targeted-subscription character counter for the inquiry message field
 * (Phase 7.2 Section 18). Uses `useWatch` on `"message"` alone so typing never triggers
 * unnecessary parent form re-renders.
 */
export function MessageCharacterCounter({
  control,
  maxLength = contactConfig.limits.messageMax,
  id = "contact-message-counter",
  className,
}: MessageCharacterCounterProps) {
  const messageValue = useWatch({ control, name: "message" }) ?? "";
  const count = messageValue.length;
  const remaining = Math.max(0, maxLength - count);
  const isNearLimit = count >= Math.floor(maxLength * contactConfig.limits.messageNearLimitRatio);
  const isAtLimit = count >= maxLength;

  return (
    <div
      id={id}
      data-message-counter=""
      data-near-limit={isNearLimit ? "true" : undefined}
      className={cn("ct-char-counter", className)}
    >
      <span aria-hidden="true" className="tabular-nums">
        {count.toLocaleString()} / {maxLength.toLocaleString()}
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {isAtLimit
          ? `Maximum character limit of ${maxLength.toLocaleString()} reached.`
          : isNearLimit
            ? `${remaining.toLocaleString()} characters remaining.`
            : ""}
      </span>
    </div>
  );
}
