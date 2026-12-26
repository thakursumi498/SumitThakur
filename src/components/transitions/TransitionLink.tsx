"use client";

import Link from "next/link";
import { useRef, type AnchorHTMLAttributes, type ReactNode, type Ref } from "react";
import type { LinkProps } from "next/link";
import { usePathname } from "next/navigation";
import { usePageTransition } from "@/components/providers/TransitionProvider";
import { isSameRouteDestination } from "@/lib/animations/navigation";

export interface TransitionLinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  ref?: Ref<HTMLAnchorElement>;
  href: string;
  children: ReactNode;
  onNavigateStart?: () => void;
  disableTransition?: boolean;
  prefetch?: LinkProps["prefetch"];
  transitionTitle?: string;
  restoreArchive?: boolean;
}

/** Next's onNavigate only runs for eligible SPA navigation, preserving native anchor actions. */
export function TransitionLink({
  ref,
  href,
  children,
  onClick,
  onNavigateStart,
  disableTransition = false,
  target,
  prefetch,
  transitionTitle,
  restoreArchive,
  ...rest
}: TransitionLinkProps) {
  const pathname = usePathname();
  const { navigate } = usePageTransition();
  const keyboardActivation = useRef(false);
  const isExternal = /^(https?:|mailto:|tel:|\/\/)/.test(href);

  if (isExternal) {
    return (
      <a
        ref={ref}
        href={href}
        target={target ?? "_blank"}
        rel="noopener noreferrer"
        onClick={onClick}
        {...rest}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      ref={ref}
      href={href}
      target={target}
      prefetch={prefetch}
      onClick={(event) => {
        const nativeClick = event.nativeEvent;
        keyboardActivation.current =
          event.detail === 0 || ("pointerType" in nativeClick && nativeClick.pointerType === "");
        onClick?.(event);
      }}
      onNavigate={(event) => {
        if (disableTransition || !href.startsWith("/")) return;
        if (isSameRouteDestination(pathname, href)) {
          if (!href.includes("#") && !href.includes("?")) event.preventDefault();
          return;
        }

        event.preventDefault();
        onNavigateStart?.();
        navigate(href, {
          title: transitionTitle,
          focusOnArrival: keyboardActivation.current,
          restoreArchive,
        });
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
