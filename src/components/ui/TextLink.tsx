import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "./Icons";
import { cn } from "@/lib/utils";

export interface TextLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href: string;
  children: ReactNode;
  variant?: "underline" | "directional" | "dot" | "plain";
  active?: boolean;
  external?: boolean;
  showExternalIcon?: boolean;
}

export function TextLink({
  href,
  children,
  variant = "underline",
  active = false,
  external = false,
  showExternalIcon = false,
  className,
  ...rest
}: TextLinkProps) {
  const composedClasses = cn(
    "group/link relative inline-flex items-center gap-1.5 type-nav text-[var(--color-text-primary)] transition-editorial hover:text-[var(--color-accent-text)]",
    variant === "underline" ? "ds-link-underline pb-0.5" : undefined,
    variant === "directional" ? "ds-link-underline-directional pb-0.5" : undefined,
    active ? "text-[var(--color-text-primary)]" : undefined,
    className
  );

  const content = (
    <>
      <span data-magnetic-inner>{children}</span>
      {external && showExternalIcon ? (
        <ArrowUpRight
          className="transition-editorial h-3.5 w-3.5 shrink-0 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
          strokeWidth={ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
      ) : null}
      {variant === "dot" ? (
        <span
          aria-hidden="true"
          className={cn(
            "transition-editorial absolute -bottom-2.5 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-[var(--radius-full)] bg-current",
            active
              ? "scale-100 opacity-100"
              : "scale-0 opacity-0 group-hover/link:scale-100 group-hover/link:opacity-100 group-focus-visible/link:scale-100 group-focus-visible/link:opacity-100"
          )}
        />
      ) : null}
    </>
  );

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        data-active={active || undefined}
        data-cursor="external"
        data-magnetic-target
        className={composedClasses}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      href={href}
      data-active={active || undefined}
      data-magnetic-target
      aria-current={active ? "page" : undefined}
      className={composedClasses}
      {...rest}
    >
      {content}
    </Link>
  );
}
