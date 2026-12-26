import { getBaseUrl } from "@/lib/utils";
import type { SiteConfig } from "@/types";

export const siteConfig: SiteConfig = {
  name: "Sumit Thakur",
  firstName: "Sumit",
  lastName: "Thakur",
  brandMark: "Sumit Thakur",
  brandSignature: "Code by Sumit",
  primaryRole: "Software Engineer & Creative Developer",
  secondaryRoles: [
    "Full-Stack Developer",
    "AI & Automation Developer",
    "SaaS Product Developer",
    "Technology Entrepreneur",
  ],
  targetAudience: [
    "Recruiters",
    "Technology companies",
    "Startup founders",
    "Freelance clients",
    "Business owners",
    "Potential collaborators",
    "Investors",
  ],
  location: {
    city: "Delhi NCR",
    region: "National Capital Region",
    country: "India",
    display: "Delhi NCR, India",
    shortDisplay: "India",
    timezone: "Asia/Kolkata",
    status: "verified",
  },
  education: {
    degree: "B.Tech",
    field: "Artificial Intelligence and Machine Learning",
    institution: "Guru Gobind Singh Indraprastha University",
    graduationBatch: "Batch of 2027",
    status: "verified",
  },
  contact: {
    email: {
      value: null,
      status: "draft",
      note: "Editable draft: provide Sumit Thakur's verified public contact email.",
    },
    phone: {
      value: null,
      status: "draft",
      note: "Editable draft: optional public phone or inquiry channel.",
    },
    availabilityState: {
      value: "unconfigured",
      status: "draft",
      note: "Do not automatically claim availability; set verified state before launch.",
    },
    availability: {
      value:
        "Editable draft: update current availability for engineering roles and select engagements.",
      status: "draft",
      note: "Replace with verified availability status before launch.",
    },
    responseTime: {
      value: "Editable draft: specify expected response window.",
      status: "draft",
      note: "Replace with verified response window.",
    },
  },
  socials: [
    {
      id: "github",
      label: "GitHub",
      href: null,
      handle: null,
      status: "draft",
      note: "Editable draft: add verified GitHub profile URL.",
    },
    {
      id: "linkedin",
      label: "LinkedIn",
      href: null,
      handle: null,
      status: "draft",
      note: "Editable draft: add verified LinkedIn profile URL.",
    },
    {
      id: "x",
      label: "X",
      href: null,
      handle: null,
      status: "draft",
      note: "Editable draft: add verified X profile URL.",
    },
    {
      id: "instagram",
      label: "Instagram",
      href: null,
      handle: null,
      status: "draft",
      note: "Editable draft: add verified Instagram profile URL if public.",
    },
  ],
  seo: {
    siteUrl: getBaseUrl(),
    titleTemplate: "%s — Sumit Thakur",
    defaultTitle: "Sumit Thakur — Software Engineer & Creative Developer",
    defaultDescription:
      "Personal portfolio of Sumit Thakur — Software Engineer, Full-Stack Developer, AI & Automation Developer, and Technology Entrepreneur based in Delhi NCR, India.",
    locale: "en_IN",
    keywords: [
      "Sumit Thakur",
      "Software Engineer",
      "Creative Developer",
      "Full-Stack Developer",
      "AI & Automation Developer",
      "SaaS Product Developer",
      "Technology Entrepreneur",
      "Delhi NCR",
    ],
    ogImageAlt: "Sumit Thakur — Software Engineer & Creative Developer",
  },
  resume: {
    pdfPath: {
      value: null,
      status: "draft",
      note: "Editable draft: replace public/resume/sumit-thakur-resume.pdf and set status to 'verified' with value '/resume/sumit-thakur-resume.pdf'.",
    },
    lastUpdated: {
      value: null,
      status: "draft",
      note: "Editable draft: add verified resume revision date (YYYY-MM-DD).",
    },
  },
};
