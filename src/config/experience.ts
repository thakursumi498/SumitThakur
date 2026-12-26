export const experienceConfig = {
  hero: {
    eyebrow: "PROFESSIONAL EXPERIENCE",
    headline: "Experience",
  },
  overview: {
    enabled: true,
    showTotalExperience: true,
    showOrganizationCount: true,
  },
  timeline: {
    order: "reverse-chronological",
    trackWidthPx: 2,
    markerSizePx: 14,
    progressColor: "#455CE9",
    scrub: 0.8,
  },
  disclosure: {
    enabled: true,
    allowMultipleExpanded: true,
    durationSec: 0.45,
  },
  aboutPreview: {
    enabled: true,
    eyebrow: "EXPERIENCE",
    heading: "Selected roles.",
    supportingCopy:
      "Verified professional roles and engineering work across software systems and product delivery.",
    actionLabel: "View experience",
    maximumRoles: 3,
  },
  navigationMinimum: 3,
  previewLimit: 3,
  activation: 0.4,
  employmentTypes: {
    "full-time": "Full-time",
    "part-time": "Part-time",
    internship: "Internship",
    contract: "Contract",
    freelance: "Freelance",
    "self-employed": "Self-employed",
    apprenticeship: "Apprenticeship",
    volunteer: "Volunteer",
    other: "Other",
  },
  arrangements: { remote: "Remote", hybrid: "Hybrid", "on-site": "On-site" },
} as const;
