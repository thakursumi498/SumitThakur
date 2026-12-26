export type ContentStatus = "verified" | "draft";

export interface DraftableField<T> {
  value: T;
  status: ContentStatus;
  note?: string;
}

export interface LocationConfig {
  city: string;
  region: string;
  country: string;
  /** Full configured professional location (e.g. "Delhi NCR, India") */
  display: string;
  /** Concise editorial location label for hero badge composition (e.g. "India") */
  shortDisplay: string;
  timezone: string;
  status: ContentStatus;
}

export interface SocialProfile {
  id: "github" | "linkedin" | "x" | "instagram" | "email";
  label: string;
  href: string | null;
  handle: string | null;
  status: ContentStatus;
  note?: string;
}

export interface EducationSummary {
  degree: string;
  field: string;
  institution: string;
  graduationBatch: string;
  status: ContentStatus;
}

export type AvailabilityState =
  "available-work" | "selected-projects" | "open-collaboration" | "unavailable" | "unconfigured";

export interface ContactConfig {
  email: DraftableField<string | null>;
  phone: DraftableField<string | null>;
  availabilityState: DraftableField<AvailabilityState>;
  availability: DraftableField<string>;
  responseTime: DraftableField<string>;
}

export interface SeoConfig {
  siteUrl: string;
  titleTemplate: string;
  defaultTitle: string;
  defaultDescription: string;
  locale: string;
  keywords: readonly string[];
  ogImageAlt: string;
}

export interface SiteConfig {
  name: string;
  firstName: string;
  lastName: string;
  brandMark: string;
  brandSignature: string;
  primaryRole: string;
  secondaryRoles: readonly string[];
  targetAudience: readonly string[];
  location: LocationConfig;
  education: EducationSummary;
  contact: ContactConfig;
  socials: readonly SocialProfile[];
  seo: SeoConfig;
  resume: {
    pdfPath: DraftableField<string | null>;
    lastUpdated: DraftableField<string | null>;
  };
}

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  description: string;
  showInHeader: boolean;
  showInMenu: boolean;
  showInFooter: boolean;
}
