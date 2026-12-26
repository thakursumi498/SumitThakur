import type {
  AcademicQualificationType,
  AcademicStatus,
  AwardCategory,
  CompetitionPlacement,
  CredentialCategoryId,
  CredentialType,
  CredentialVerificationStatus,
  LearningStatus,
} from "@/types";

/**
 * Centralized Education, Credentials, Awards & Milestones Configuration (Prompt 24 Section 93).
 */
export const credentialsConfig = {
  education: {
    enabled: true,
    eyebrow: "EDUCATION",
    headline: "Academic foundation.",
    supportingStatement:
      "Structured engineering study alongside continuous self-directed building.",
    order: "reverse-chronological",
    timeline: {
      enabled: true,
      minimumRecords: 2,
      scrub: 0.8,
      activation: 0.42,
    },
  },
  credentials: {
    enabled: true,
    eyebrow: "CERTIFICATIONS & CREDENTIALS",
    headline: "Knowledge, put into practice.",
    supportingStatement: "Verified technical certifications, assessments, and completed programs.",
    initialVisibleCount: 6,
    filters: {
      enabled: true,
      minimumRecords: 5,
      minimumCategories: 2,
    },
    gallery: {
      desktopColumns: 3,
      tabletColumns: 2,
      mobileColumns: 1,
    },
    viewer: {
      enabled: true,
      scrollLockToken: "credential-viewer",
      sharedElementTransition: true,
      keyboardNavigation: true,
      wrapNavigation: false,
      zoomLevels: [1, 1.5, 2, 2.5, 3] as const,
      backdropColour: "#1C1D20",
    },
  },
  awards: {
    enabled: true,
    eyebrow: "RECOGNITION",
    headline: "Milestones worth remembering.",
    supportingStatement: "Verified recognitions, competition outcomes, and academic honors.",
    layout: "editorial-list",
  },
  milestones: {
    enabled: true,
    eyebrow: "MILESTONES",
    headline: "Key moments.",
    order: "reverse-chronological",
  },
  learning: {
    enabled: true,
    eyebrow: "CONTINUOUS LEARNING",
    headline: "Always a work in progress.",
    supportingStatement:
      "Areas currently being studied and explored — clearly distinct from certified expertise.",
  },
  animation: {
    sectionHeadingDuration: 0.9,
    timelineScrub: 0.8,
    cardRevealDuration: 0.75,
    cardStagger: 0.09,
    filterDuration: 0.55,
    viewerOpenDuration: 0.52,
    viewerCloseDuration: 0.36,
    viewerSwitchDuration: 0.34,
  },
} as const;

export const QUALIFICATION_TYPE_LABELS: Record<AcademicQualificationType, string> = {
  school: "School Qualification",
  diploma: "Diploma",
  bachelors: "Bachelor's Degree",
  masters: "Master's Degree",
  doctoral: "Doctoral Degree",
  professional: "Professional Qualification",
  other: "Academic Qualification",
};

export const ACADEMIC_STATUS_LABELS: Record<AcademicStatus, string | null> = {
  completed: null,
  "in-progress": "Currently pursuing",
  paused: "Paused",
  withdrawn: null,
  unknown: null,
};

export const CREDENTIAL_TYPE_LABELS: Record<CredentialType, string> = {
  "professional-certification": "Professional Certification",
  "course-completion": "Course Completion",
  "training-certificate": "Training Certificate",
  "digital-badge": "Digital Badge",
  "participation-certificate": "Participation Certificate",
  "assessment-credential": "Assessment Credential",
  "professional-license": "Professional License",
  other: "Verified Credential",
};

export const CREDENTIAL_CATEGORY_LABELS: Record<CredentialCategoryId, string> = {
  "software-engineering": "Software Engineering",
  "web-development": "Web Development",
  "artificial-intelligence": "AI & Automation",
  "cloud-computing": "Cloud Computing",
  cybersecurity: "Cybersecurity",
  "data-science": "Data Science",
  devops: "DevOps",
  programming: "Programming",
  "professional-development": "Professional Development",
};

export const CREDENTIAL_VERIFICATION_LABELS: Record<CredentialVerificationStatus, string> = {
  verified: "Verified with issuer",
  "verification-link-available": "Issuer link available",
  "document-reviewed": "Document reviewed",
  unverified: "Pending independent check",
  "verification-unavailable": "No online registry",
};

export const AWARD_CATEGORY_LABELS: Record<AwardCategory, string> = {
  "professional-award": "Professional Award",
  "academic-award": "Academic Award",
  "hackathon-award": "Hackathon Award",
  "competition-placement": "Competition Placement",
  scholarship: "Scholarship",
  recognition: "Recognition",
  "project-milestone": "Project Milestone",
  participation: "Participation",
};

export const COMPETITION_PLACEMENT_LABELS: Record<CompetitionPlacement, string> = {
  winner: "Winner",
  "runner-up": "Runner-Up",
  finalist: "Finalist",
  participant: "Participant",
  other: "Recognized",
};

export const LEARNING_STATUS_LABELS: Record<LearningStatus, string> = {
  "currently-learning": "Currently learning",
  "completed-learning": "Completed study",
  exploring: "Exploring",
};
