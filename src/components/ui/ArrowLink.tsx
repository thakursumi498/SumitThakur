import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode, Ref } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, ICON_STROKE_WIDTH } from "./Icons";
import { cn } from "@/lib/utils";

export type ArrowDirection = "right" | "up-right" | "down-right" | "left";

export interface ArrowLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  ref?: Ref<HTMLAnchorElement>;
  href: string;
  children: ReactNode;
  direction?: ArrowDirection;
  external?: boolean;
  underline?: boolean;
}

const arrowConfig: Record<ArrowDirection, { icon: ReactNode; motion: string }> = {
  right: {
    icon: (
      <ArrowRight className="h-4 w-4 shrink-0" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
    ),
    motion: "group-hover/arrow:translate-x-1",
  },
  "up-right": {
    icon: (
      <ArrowUpRight
        className="h-4 w-4 shrink-0"
        strokeWidth={ICON_STROKE_WIDTH}
        aria-hidden="true"
      />
    ),
    motion: "group-hover/arrow:translate-x-0.5 group-hover/arrow:-translate-y-0.5",
  },
  "down-right": {
    icon: (
      <ArrowDownRight
        className="h-4 w-4 shrink-0"
        strokeWidth={ICON_STROKE_WIDTH}
        aria-hidden="true"
      />
    ),
    motion: "group-hover/arrow:translate-x-0.5 group-hover/arrow:translate-y-0.5",
  },
  left: {
    icon: (
      <ArrowLeft className="h-4 w-4 shrink-0" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
    ),
    motion: "group-hover/arrow:-translate-x-1",
  },
};

export function ArrowLink({
  ref,
  href,
  children,
  direction = "right",
  external = false,
  underline = true,
  className,
  ...rest
}: ArrowLinkProps) {
  const arrow = arrowConfig[direction];
  const isLeading = direction === "left";

  const composedClasses = cn(
    "group/arrow type-nav transition-editorial inline-flex items-center gap-2 text-[var(--color-text-primary)] hover:text-[var(--color-accent-text)]",
    underline ? "ds-link-underline pb-0.5" : undefined,
    className
  );

  const content = (
    <>
      {isLeading ? (
        <span className={cn("transition-editorial inline-flex", arrow.motion)}>{arrow.icon}</span>
      ) : null}
      <span data-magnetic-inner>{children}</span>
      {!isLeading ? (
        <span className={cn("transition-editorial inline-flex", arrow.motion)}>{arrow.icon}</span>
      ) : null}
    </>
  );

  if (external) {
    return (
      <a
        ref={ref}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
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
    <Link ref={ref} href={href} data-magnetic-target className={composedClasses} {...rest}>
      {content}
    </Link>
  );
}
