"use client";

import { usePathname } from "next/navigation";
import { isRouteHrefActive, resolveActiveRouteId } from "@/lib/animations";

/**
 * Centralized active route hook supporting dynamic `/work/[slug]` matching,
 * trailing slashes, query parameters, and hash fragments.
 */
export function useActiveRoute() {
  const pathname = usePathname();
  const activeRouteId = resolveActiveRouteId(pathname);

  return {
    pathname,
    activeRouteId,
    isRouteActive: (href: string) => isRouteHrefActive(pathname, href),
  };
}
