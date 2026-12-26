import { siteConfig } from "@/config/site";
import type { AvailabilityState } from "@/types";

export interface ChannelAvailability {
  readonly enabled: boolean;
  readonly status: "verified" | "draft";
  readonly note?: string;
}

export interface AvailabilityConfig {
  /** Authoritative availability state derived from `siteConfig.contact.availabilityState` */
  readonly state: AvailabilityState;
  readonly status: "verified" | "draft";
  /** Controls whether public badges render on Home, About, Contact, Resume, and Footer */
  readonly showStatus: boolean;
  /** Owner-approved public availability copy (null while unconfigured/draft) */
  readonly publicMessage: string | null;
  /** Owner-approved expected response timeframe (null while unconfigured/draft) */
  readonly responseWindow: string | null;
  /** Per-engagement channel toggles (all false until explicitly verified by Sumit Thakur) */
  readonly channels: {
    readonly freelance: ChannelAvailability;
    readonly employment: ChannelAvailability;
    readonly collaboration: ChannelAvailability;
  };
}

const isStateVerified =
  siteConfig.contact.availabilityState.status === "verified" &&
  siteConfig.contact.availabilityState.value !== "unconfigured";

const verifiedPublicMessage =
  siteConfig.contact.availability.status === "verified" && siteConfig.contact.availability.value
    ? siteConfig.contact.availability.value
    : null;

const verifiedResponseWindow =
  siteConfig.contact.responseTime.status === "verified" && siteConfig.contact.responseTime.value
    ? siteConfig.contact.responseTime.value
    : null;

/**
 * Single authoritative Availability configuration (Phase 9.5 Section 25).
 *
 * Derives directly from `siteConfig.contact` so Home, About, Contact, Resume, and Footer
 * always display identical status and never fabricate availability claims before owner review.
 */
export const availabilityConfig: AvailabilityConfig = {
  state: siteConfig.contact.availabilityState.value,
  status: isStateVerified ? "verified" : "draft",
  showStatus: isStateVerified && Boolean(verifiedPublicMessage),
  publicMessage: verifiedPublicMessage,
  responseWindow: verifiedResponseWindow,
  channels: {
    freelance: {
      enabled: false,
      status: "draft",
      note: "Confirm freelance availability before enabling.",
    },
    employment: {
      enabled: false,
      status: "draft",
      note: "Confirm full-time / internship availability before enabling.",
    },
    collaboration: {
      enabled: false,
      status: "draft",
      note: "Confirm technical collaboration openness before enabling.",
    },
  },
};
