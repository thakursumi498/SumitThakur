import type { ButtonHTMLAttributes, Ref } from "react";
import { ICON_STROKE_WIDTH, TwoLineMenuIcon, X } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export interface MenuTriggerProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  ref?: Ref<HTMLButtonElement>;
  isOpen?: boolean;
  variant?: "floating" | "inline";
  label?: string;
  controlsId?: string;
}

/**
 * Navigation menu trigger prepared for Phase 2 floating circular menu & curved drawer.
 */
export function MenuTrigger({
  ref,
  isOpen = false,
  variant = "floating",
  label = "Menu",
  controlsId,
  type = "button",
  className,
  ...rest
}: MenuTriggerProps) {
  if (variant === "inline") {
    return (
      <button
        ref={ref}
        type={type}
        aria-expanded={isOpen}
        aria-controls={controlsId}
        aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        data-menu-trigger="inline"
        className={cn(
          "type-nav transition-editorial inline-flex min-h-11 cursor-pointer items-center gap-2 text-[var(--color-text-primary)] hover:text-[var(--color-accent-text)]",
          className
        )}
        {...rest}
      >
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[var(--radius-full)] bg-current" />
        <span>{isOpen ? "Close" : label}</span>
      </button>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      aria-expanded={isOpen}
      aria-controls={controlsId}
      aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
      data-menu-trigger="floating"
      data-magnetic-target
      className={cn(
        "group/trigger ds-fill-trigger transition-editorial inline-flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border-dark-raw)] bg-[var(--color-charcoal)] text-[var(--color-white)] active:scale-[0.96] md:h-20 md:w-20",
        isOpen ? "border-transparent bg-[var(--color-electric-blue)]" : undefined,
        className
      )}
      {...rest}
    >
      <span
        aria-hidden="true"
        data-button-fill
        className="ds-fill-layer bg-[var(--color-electric-blue)]"
      />
      <span data-magnetic-inner className="relative z-10 inline-flex items-center justify-center">
        {isOpen ? (
          <X className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
        ) : (
          <TwoLineMenuIcon size={22} />
        )}
      </span>
    </button>
  );
}
