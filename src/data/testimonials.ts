import "server-only";

import type { PortfolioAssetId } from "@/types/assets";

export interface TestimonialRecord {
  readonly id: string;
  readonly authorName: string;
  readonly organization: string;
  readonly role: string;
  readonly relationship: string;
  readonly quote: string;
  readonly relatedProjectSlug?: string;
  readonly portraitAssetId?: PortfolioAssetId | null;
  /** Must be `true` strictly when the author has granted written permission to publish */
  readonly publicationPermission: boolean;
  /** Must be `true` strictly after Sumit Thakur reviews and approves publication */
  readonly approvedForPublication: boolean;
  readonly status: "draft" | "published" | "archived";
  readonly displayOrder: number;
}

/**
 * Server-only Canonical Testimonials Registry (Phase 9.5 Section 26).
 *
 * STRICT ZERO-FABRICATION POLICY:
 * - Never invent client testimonials or fictional endorsement quotes.
 * - UI sections remain completely hidden whenever `getApprovedTestimonials()` returns `[]`.
 * - Add an entry strictly after obtaining authentic wording and explicit written publication permission.
 */
export const testimonialsRegistry: readonly TestimonialRecord[] = [];
