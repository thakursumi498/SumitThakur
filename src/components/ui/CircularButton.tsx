import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode, Ref } from "react";
import { Magnetic } from "@/components/interactions/Magnetic";
import type { MagneticPresetName } from "@/types/interactions";
import { Loader2 } from "./Icons";
import { cn } from "@/lib/utils";

export type CircularButtonSize = "sm" | "md" | "lg" | "xl" | "cta";
export type CircularButtonVariant = "charcoal" | "blue" | "white" | "outline";

interface CircularButtonBaseProps {
  children: ReactNode;
  size?: CircularButtonSize;
  variant?: CircularButtonVariant;
  icon?: ReactNode;
  iconPosition?: "start" | "end";
  /** Opt-in self-contained GSAP magnetic physics (pass true or preset name). */
  magnetic?: boolean | MagneticPresetName;
  loading?: boolean;
  disabled?: boolean;
  external?: boolean;
  className?: string;
}

export type CircularButtonProps = CircularButtonBaseProps &
  (
    | ({
        href?: undefined;
        ref?: Ref<HTMLButtonElement>;
      } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "disabled">)
    | ({
        href: string;
        ref?: Ref<HTMLAnchorElement>;
      } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "href">)
  );

/**
 * Responsive circular button scale aligned with Dennis Snellenberg proportions:
 * - sm: 64px to 80px
 * - md: 100px to 120px
 * - lg: 140px to 180px
 * - xl / cta: up to 200px for flagship hero or contact actions
 */
const sizeClasses: Record<CircularButtonSize, string> = {
  sm: "h-16 w-16 md:h-20 md:w-20 text-xs",
  md: "h-[6.25rem] w-[6.25rem] md:h-[7.5rem] md:w-[7.5rem] text-sm",
  lg: "h-[8.75rem] w-[8.75rem] md:h-[10.5rem] md:w-[10.5rem] lg:h-[11.25rem] lg:w-[11.25rem] type-button",
  xl: "h-[9rem] w-[9rem] md:h-[11rem] md:w-[11rem] lg:h-[12.5rem] lg:w-[12.5rem] type-button",
  cta: "h-[9rem] w-[9rem] md:h-[11rem] md:w-[11rem] lg:h-[12.5rem] lg:w-[12.5rem] type-button",
};

const variantClasses: Record<
  CircularButtonVariant,
  { base: string; fill: string; hoverText: string }
> = {
  charcoal: {
    base: "bg-[var(--color-charcoal)] text-[var(--color-white)] border border-transparent",
    fill: "bg-[var(--color-electric-blue)]",
    hoverText:
      "group-hover/circle:text-[var(--color-white)] group-focus-visible/circle:text-[var(--color-white)]",
  },
  blue: {
    base: "bg-[var(--color-electric-blue)] text-[var(--color-white)] border border-transparent",
    fill: "bg-[var(--color-electric-blue-hover)]",
    hoverText:
      "group-hover/circle:text-[var(--color-white)] group-focus-visible/circle:text-[var(--color-white)]",
  },
  white: {
    base: "bg-[var(--color-white)] text-[var(--color-charcoal)] border border-transparent",
    fill: "bg-[var(--color-electric-blue)]",
    hoverText:
      "group-hover/circle:text-[var(--color-white)] group-focus-visible/circle:text-[var(--color-white)]",
  },
  outline: {
    base: "bg-transparent text-[var(--color-text-primary)] border border-[var(--color-border)] hover:border-[var(--color-electric-blue)] focus-visible:border-[var(--color-electric-blue)]",
    fill: "bg-[var(--color-electric-blue)]",
    hoverText:
      "group-hover/circle:text-[var(--color-white)] group-focus-visible/circle:text-[var(--color-white)]",
  },
};

export function CircularButton(props: CircularButtonProps) {
  const {
    children,
    size = "lg",
    variant = "blue",
    icon,
    iconPosition = "end",
    magnetic = false,
    loading = false,
    disabled = false,
    external = false,
    className,
  } = props;

  const isDisabled = disabled || loading;
  const styles = variantClasses[variant];
  const resolvedMagneticPreset: MagneticPresetName =
    typeof magnetic === "string"
      ? magnetic
      : size === "sm" || size === "md"
        ? "standard"
        : "strong";

  const wrapMagnetic = (node: ReactNode) =>
    magnetic && !isDisabled ? <Magnetic preset={resolvedMagneticPreset}>{node}</Magnetic> : node;

  const composedClasses = cn(
    "group/circle ds-fill-trigger inline-flex shrink-0 items-center justify-center rounded-[var(--radius-full)] text-center transition-editorial select-none",
    sizeClasses[size],
    styles.base,
    isDisabled ? "cursor-not-allowed opacity-45" : "cursor-pointer active:scale-[0.97]",
    className
  );

  const innerContent = (
    <>
      <span aria-hidden="true" data-circle-fill className={cn("ds-fill-layer", styles.fill)} />
      <span
        data-magnetic-inner
        className={cn(
          "transition-editorial relative z-10 inline-flex items-center justify-center gap-1.5 px-3",
          styles.hoverText
        )}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {!loading && icon && iconPosition === "start" ? icon : null}
        <span>{children}</span>
        {!loading && icon && iconPosition === "end" ? icon : null}
      </span>
    </>
  );

  if ("href" in props && typeof props.href === "string") {
    const {
      href,
      ref,
      children: _c,
      size: _s,
      variant: _v,
      icon: _i,
      iconPosition: _ip,
      magnetic: _m,
      loading: _l,
      disabled: _d,
      external: _e,
      className: _cl,
      ...anchorRest
    } = props;
    void [_c, _s, _v, _i, _ip, _m, _l, _d, _e, _cl];

    if (isDisabled) {
      return (
        <span aria-disabled="true" data-magnetic-target className={composedClasses}>
          {innerContent}
        </span>
      );
    }

    if (external) {
      return wrapMagnetic(
        <a
          ref={ref}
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

    return wrapMagnetic(
      <Link ref={ref} href={href} data-magnetic-target className={composedClasses} {...anchorRest}>
        {innerContent}
      </Link>
    );
  }

  const {
    type = "button",
    ref,
    children: _c,
    size: _s,
    variant: _v,
    icon: _i,
    iconPosition: _ip,
    magnetic: _m,
    loading: _l,
    disabled: _d,
    external: _e,
    className: _cl,
    ...buttonRest
  } = props;
  void [_c, _s, _v, _i, _ip, _m, _l, _d, _e, _cl];

  return wrapMagnetic(
    <button
      ref={ref}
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
 * Primary circular contact CTA preset ("Get in touch" / "Send message").
 */
export function ContactButton({ size = "xl", variant = "blue", ...rest }: CircularButtonProps) {
  return <CircularButton {...(rest as CircularButtonProps)} size={size} variant={variant} />;
}
