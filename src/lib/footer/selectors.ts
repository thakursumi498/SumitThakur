import { FOOTER_NAV_ROUTE_IDS, FOOTER_VARIANTS } from "@/config/footer";
import type { NavigationItem } from "@/types";
import type { FooterNavLink, FooterVariantConfig, FooterVariantId } from "@/types/footer";

/**
 * Resolves the appropriate Global Footer variant from a Next.js App Router pathname
 * (Phase 7.5 Section 17).
 *
 * Strips query strings and trailing slashes cleanly and matches nested `/work/[slug]`
 * case studies distinctly from the `/work` archive.
 */
export function resolveFooterVariantId(pathname: string | null | undefined): FooterVariantId {
  if (!pathname) return "home-full";
  const withoutQuery = pathname.split("?")[0]?.split("#")[0] ?? "/";
  const normalized = withoutQuery.length > 1 ? withoutQuery.replace(/\/+$/, "") : withoutQuery;

  if (normalized === "/") return "home-full";
  if (normalized === "/work") return "work-cta";
  if (normalized.startsWith("/work/")) return "case-study-compact";
  if (normalized === "/about") return "about-compact";
  if (normalized === "/services") return "services-compact";
  if (normalized === "/skills") return "skills-compact";
  if (normalized === "/experience") return "experience-compact";
  if (normalized === "/resume") return "resume-compact";
  if (normalized === "/playground") return "resume-compact";
  if (normalized === "/contact") return "contact-compact";

  return "contact-compact";
}

export function resolveFooterVariant(pathname: string | null | undefined): FooterVariantConfig {
  return FOOTER_VARIANTS[resolveFooterVariantId(pathname)];
}

/**
 * Builds concise footer navigation strictly from verified existing routes in `navigationItems`.
 */
export function buildFooterNavigationLinks(
  items: readonly NavigationItem[],
  options?: { readonly omitContact?: boolean }
): readonly FooterNavLink[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  const result: FooterNavLink[] = [];

  for (const id of FOOTER_NAV_ROUTE_IDS) {
    if (options?.omitContact && id === "contact") continue;
    const item = byId.get(id);
    if (!item) continue;
    result.push({
      id: item.id,
      label: item.label,
      href: item.href,
      transitionTitle: item.label,
    });
  }

  return result;
}

/**
 * Formats the dynamic copyright notice consistently without hardcoded stale years.
 */
export function formatFooterCopyright(year: number, ownerName: string): string {
  const safeYear = Number.isInteger(year) && year >= 2024 ? year : new Date().getFullYear();
  return `© ${safeYear} ${ownerName}`;
}

/**
 * Sanitizes a verified phone number into a safe `tel:` href (`+` and digits only).
 */
export function buildSafeTelHref(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const cleaned = phone.replace(/[^+\d]/g, "");
  if (cleaned.length < 7) return null;
  return `tel:${cleaned}`;
}
