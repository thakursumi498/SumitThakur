/**
 * Resilient client-side clipboard helper (Phase 8.4 Section 12).
 *
 * - Never fakes success: resolves `true` ONLY after Clipboard API or `execCommand("copy")` succeeds.
 * - Handles unsupported APIs and denied permissions gracefully without throwing.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (!text || typeof window === "undefined") return false;

  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy selection fallback
    }
  }

  try {
    const textarea = window.document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.opacity = "0";
    window.document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = window.document.execCommand("copy");
    window.document.body.removeChild(textarea);
    return Boolean(ok);
  } catch {
    return false;
  }
}
