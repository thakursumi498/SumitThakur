import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type IconButtonVariant = "charcoal" | "blue" | "white" | "outline";
export type IconButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "aria-label"
> {
  /** Mandatory accessible label for icon-only controls. */
  "aria-label": string;
  children: ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  pressed?: boolean;
}

const sizeMap: Record<IconButtonSize, string> = {
  sm: "h-11 w-11",
  md: "h-14 w-14",
  lg: "h-16 w-16 md:h-20 md:w-20",
};

const variantMap: Record<
  IconButtonVariant,
  { base: string; active: string; fill: string; hoverIcon: string }
> = {
  charcoal: {
    base: "bg-[var(--color-charcoal)] text-[var(--color-white)] border border-transparent",
    active: "bg-[var(--color-electric-blue)] text-[var(--color-white)] border-transparent",
    fill: "bg-[var(--color-electric-blue)]",
    hoverIcon: "group-hover/icon:text-[var(--color-white)]",
  },
  blue: {
    base: "bg-[var(--color-electric-blue)] text-[var(--color-white)] border border-transparent",
    active: "bg-[var(--color-electric-blue-hover)] text-[var(--color-white)] border-transparent",
    fill: "bg-[var(--color-electric-blue-hover)]",
    hoverIcon: "group-hover/icon:text-[var(--color-white)]",
  },
  white: {
    base: "bg-[var(--color-white)] text-[var(--color-charcoal)] border border-transparent",
    active: "bg-[var(--color-electric-blue)] text-[var(--color-white)] border-transparent",
    fill: "bg-[var(--color-electric-blue)]",
    hoverIcon:
      "group-hover/icon:text-[var(--color-white)] group-focus-visible/icon:text-[var(--color-white)]",
  },
  outline: {
    base: "bg-transparent text-[var(--color-text-primary)] border border-[var(--color-border)] hover:border-[var(--color-electric-blue)] focus-visible:border-[var(--color-electric-blue)]",
    active: "bg-[var(--color-charcoal)] text-[var(--color-white)] border-[var(--color-charcoal)]",
    fill: "bg-[var(--color-electric-blue)]",
    hoverIcon:
      "group-hover/icon:text-[var(--color-white)] group-focus-visible/icon:text-[var(--color-white)]",
  },
};

export function IconButton({
  children,
  variant = "outline",
  size = "md",
  pressed,
  disabled = false,
  type = "button",
  className,
  ...rest
}: IconButtonProps) {
  const styles = variantMap[variant];
  const isPressed = pressed === true;

  return (
    <button
      type={type}
      disabled={disabled}
      aria-pressed={pressed}
      data-magnetic-target
      className={cn(
        "group/icon ds-fill-trigger transition-editorial inline-flex shrink-0 items-center justify-center rounded-[var(--radius-full)] select-none",
        sizeMap[size],
        isPressed ? styles.active : styles.base,
        disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer active:scale-[0.96]",
        className
      )}
      {...rest}
    >
      {!isPressed ? (
        <span aria-hidden="true" data-button-fill className={cn("ds-fill-layer", styles.fill)} />
      ) : null}
      <span
        data-magnetic-inner
        className={cn(
          "transition-editorial relative z-10 inline-flex items-center justify-center",
          !isPressed ? styles.hoverIcon : undefined
        )}
      >
        {children}
      </span>
    </button>
  );
}
