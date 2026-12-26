import { getGlobalFooterData } from "@/lib/footer/server";
import { GlobalFooterClient } from "./GlobalFooterClient";

/**
 * Server Component root wrapper for the reusable Global Footer (Phase 7.5 Section 03).
 *
 * Resolves verified personal details, socials, portrait metadata, and on-disk PDF
 * status purely on the server, passing a minimal serializable payload to the
 * route-aware `GlobalFooterClient`.
 */
export function GlobalFooter() {
  const data = getGlobalFooterData();
  return <GlobalFooterClient data={data} />;
}
