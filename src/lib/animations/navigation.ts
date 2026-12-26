import {
  NAVIGATION_CONFIG,
  navigationItems,
  ROUTE_NAVIGATION_APPEARANCE,
} from "@/config/navigation";
import type { NavigationAppearance, NavigationRouteId } from "@/types/navigation";

/**
 * Normalizes any pathname, href, or URL into a clean leading-slash route path
 * without trailing slash (except "/"), query string, or `#hash` fragment.
 */
export function normalizeRoutePath(input: string): string {
  const withoutHash = input.split("#")[0] ?? "";
  const withoutQuery = withoutHash.split("?")[0] ?? "";
  const trimmed = withoutQuery.trim();
  if (!trimmed || trimmed === "/") {
    return "/";
  }
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/, "") || "/";
}

/**
 * Centralized active route resolver handling dynamic `/work/[slug]` routes,
 * trailing slashes, query parameters, and hash fragments.
 */
export function resolveActiveRouteId(pathname: string): NavigationRouteId {
  const normalized = normalizeRoutePath(pathname);
  if (normalized === "/") return "home";
  if (normalized === "/work" || normalized.startsWith("/work/")) return "work";
  if (normalized === "/about" || normalized.startsWith("/about/")) return "about";
  if (normalized === "/experience" || normalized.startsWith("/experience/")) return "experience";
  if (normalized === "/skills" || normalized.startsWith("/skills/")) return "skills";
  if (normalized === "/services" || normalized.startsWith("/services/")) return "services";
  if (normalized === "/contact" || normalized.startsWith("/contact/")) return "contact";
  if (normalized === "/resume" || normalized.startsWith("/resume/")) return "resume";
  if (normalized === "/playground" || normalized.startsWith("/playground/")) return "playground";
  if (normalized === "/design-system" || normalized.startsWith("/design-system/")) {
    return "design-system";
  }
  return "unknown";
}

export function isRouteHrefActive(currentPathname: string, itemHref: string): boolean {
  const current = normalizeRoutePath(currentPathname);
  const target = normalizeRoutePath(itemHref);
  if (target === "/") {
    return current === "/";
  }
  return current === target || current.startsWith(`${target}/`);
}

export function isSameRouteDestination(currentPathname: string, targetHref: string): boolean {
  return normalizeRoutePath(currentPathname) === normalizeRoutePath(targetHref);
}

export function resolveRouteNavigationAppearance(pathname: string): NavigationAppearance {
  const normalized = normalizeRoutePath(pathname);
  if (normalized in ROUTE_NAVIGATION_APPEARANCE) {
    return ROUTE_NAVIGATION_APPEARANCE[normalized] ?? "dark";
  }
  if (normalized.startsWith("/work/")) {
    return "light";
  }
  return "dark";
}

/**
 * Resolves the canonical destination title displayed inside the global curved SVG
 * page transition curtain (e.g. "/about" -> "About", "/work" -> "Work", "/" -> "Home").
 */
export function resolveRouteTransitionTitle(href: string): string | undefined {
  const normalized = normalizeRoutePath(href);
  const matched = navigationItems.find((item) => normalizeRoutePath(item.href) === normalized);
  return matched?.label;
}

/**
 * Generates a normalized left-edge curved SVG path attached seamlessly to the
 * right-hand navigation drawer (`x = viewBoxWidth` is flush with the panel edge;
 * `depth > 0` bows smoothly outward to the left).
 *
 * Uses a fixed `M L Q Z` topology so GSAP numeric-proxy updates never produce
 * command mismatches or edge seams at any viewport size or zoom ratio.
 */
export function buildNavigationSideCurvePath(
  depth: number,
  width = NAVIGATION_CONFIG.curve.viewBoxWidth,
  height = NAVIGATION_CONFIG.curve.viewBoxHeight
): string {
  const clamped = Math.max(0, Math.min(width, depth));
  const controlX = Number((width - clamped).toFixed(3));
  const midY = height / 2;
  return `M ${width} 0 L ${width} ${height} Q ${controlX} ${midY} ${width} 0 Z`;
}
