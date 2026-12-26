import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { MagneticButton, type MagneticButtonProps } from "@/components/interactions/MagneticButton";
import { Loader2 } from "./Icons";
import { cn } from "@/lib/utils";

export { MagneticButton, type MagneticButtonProps };

export type ButtonVariant = "charcoal" | "blue" | "white" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

interface ButtonBaseProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  external?: boolean;
  className?: string;
}

export type ButtonProps = ButtonBaseProps &
  (
    | ({ href?: undefined } & Omit<
        ButtonHTMLAttributes<HTMLButtonElement>,
        "children" | "disabled"
      >)
    | ({ href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "href">)
  );

const variantStyles: Record<ButtonVariant, { base: string; fill: string; hoverText: string }> = {
  charcoal: {
    base: "bg-[var(--color-charcoal)] text-white border border-transparent",
    fill: "bg-[var(--color-electric-blue)]",
    hoverText: "text-white group-hover/btn:text-white group-focus-visible/btn:text-white",
  },
  blue: {
    base: "bg-[var(--color-electric-blue)] text-white border border-transparent",
    fill: "bg-[var(--color-electric-blue-hover)]",
    hoverText: "text-white group-hover/btn:text-white group-focus-visible/btn:text-white",
  },
  white: {
    base: "bg-[var(--color-white)] text-[var(--color-charcoal)] border border-transparent",
    fill: "bg-[var(--color-electric-blue)]",
    hoverText: "group-hover/btn:text-white group-focus-visible/btn:text-white",
  },
  outline: {
    base: "bg-transparent text-[var(--color-text-primary)] border border-[var(--color-border)] hover:border-[var(--color-electric-blue)] focus-visible:border-[var(--color-electric-blue)]",
    fill: "bg-[var(--color-electric-blue)]",
    hoverText: "group-hover/btn:text-white group-focus-visible/btn:text-white",
  },
  ghost: {
    base: "bg-transparent text-[var(--color-text-primary)] border border-transparent hover:text-[var(--color-electric-blue)]",
    fill: "bg-transparent",
    hoverText: "",
  },
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-11 px-5 py-2.5 text-sm",
  md: "min-h-[3.5rem] px-7 py-3.5 type-button",
  lg: "min-h-[4.25rem] px-9 py-4 type-button",
};

export function Button(props: ButtonProps) {
  const {
    children,
    variant = "charcoal",
    size = "md",
    loading = false,
    disabled = false,
    external = false,
    className,
  } = props;

  const isDisabled = disabled || loading;
  const styles = variantStyles[variant];
  const composedClasses = cn(
    "group/btn ds-fill-trigger inline-flex items-center justify-center rounded-[var(--radius-full)] transition-editorial select-none",
    sizeStyles[size],
    styles.base,
    isDisabled ? "cursor-not-allowed opacity-45" : "cursor-pointer active:scale-[0.98]",
    className
  );

  const innerContent = (
    <>
      {variant !== "ghost" ? (
        <span aria-hidden="true" data-button-fill className={cn("ds-fill-layer", styles.fill)} />
      ) : null}
      <span
        data-button-label
        data-magnetic-inner
        className={cn(
          "transition-editorial relative z-10 inline-flex items-center justify-center gap-2",
          styles.hoverText
        )}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {children}
      </span>
    </>
  );

  if ("href" in props && typeof props.href === "string") {
    const {
      href,
      children: _c,
      variant: _v,
      size: _s,
      loading: _l,
      disabled: _d,
      external: _e,
      className: _cl,
      ...anchorRest
    } = props;
    void [_c, _v, _s, _l, _d, _e, _cl];

    if (isDisabled) {
      return (
        <span aria-disabled="true" data-magnetic-target className={composedClasses}>
          {innerContent}
        </span>
      );
    }

    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          data-magnetic-target
          className={composedClasses}
          {...anchorRest}
        >
          {innerContent}
        </a>
      );
    }

    return (
      <Link href={href} data-magnetic-target className={composedClasses} {...anchorRest}>
        {innerContent}
      </Link>
    );
  }

  const {
    type = "button",
    children: _c,
    variant: _v,
    size: _s,
    loading: _l,
    disabled: _d,
    external: _e,
    className: _cl,
    ...buttonRest
  } = props;
  void [_c, _v, _s, _l, _d, _e, _cl];

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-magnetic-target
      className={composedClasses}
      {...buttonRest}
    >
      {innerContent}
    </button>
  );
}

/**
 * Editorial outlined pill button variant (e.g., "More work", email/social pills).
 */
export function OutlineButton(props: Omit<ButtonProps, "variant">) {
  return <Button {...(props as ButtonProps)} variant="outline" />;
}

export interface FilterButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children"
> {
  label: string;
  count?: number;
  active?: boolean;
}

/**
 * Accessible category filter control for /work with superscript item count.
 */
export function FilterButton({
  label,
  count,
  active = false,
  disabled = false,
  className,
  type = "button",
  ...rest
}: FilterButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      disabled={disabled}
      data-magnetic-target
      className={cn(
        "group/btn ds-fill-trigger type-button transition-editorial inline-flex min-h-12 items-center justify-center rounded-[var(--radius-full)] border px-6 py-3 select-none",
        active
          ? "border-[var(--color-charcoal)] bg-[var(--color-charcoal)] text-[var(--color-white)]"
          : "border-[var(--color-border)] bg-transparent text-[var(--color-text-primary)] hover:border-[var(--color-electric-blue)]",
        disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer active:scale-[0.98]",
        className
      )}
      {...rest}
    >
      {!active ? (
        <span
          aria-hidden="true"
          data-button-fill
          className="ds-fill-layer bg-[var(--color-electric-blue)]"
        />
      ) : null}
      <span
        data-button-label
        data-magnetic-inner
        className={cn(
          "transition-editorial relative z-10 inline-flex items-baseline gap-1",
          !active
            ? "group-hover/btn:text-[var(--color-white)] group-focus-visible/btn:text-[var(--color-white)]"
            : undefined
        )}
      >
        <span>{label}</span>
        {typeof count === "number" ? (
          <sup className="text-[0.7em] tabular-nums opacity-70">{count}</sup>
        ) : null}
      </span>
    </button>
  );
}
