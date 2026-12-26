import type {
  CollaborationTypeId,
  ContactBudgetOption,
  ContactChoiceOption,
  ContactServiceOption,
  EmploymentTypeId,
  InquiryTypeDefinition,
  ProjectTimelineId,
  WorkArrangementId,
} from "@/types/contact";

/**
 * Centralized Contact Page & Dynamic Inquiry System configuration (Phases 7.1–7.2).
 *
 * Single source of truth for inquiry workflows, provisional budget/timeline ranges,
 * hiring options, collaboration categories, character limits, privacy copy, and motion timing.
 */
export const contactConfig = {
  route: "/contact",
  limits: {
    nameMin: 2,
    nameMax: 120,
    organizationMax: 140,
    roleTitleMax: 120,
    subjectMax: 160,
    urlMax: 500,
    messageMin: 10,
    messageMax: 2000,
    messageNearLimitRatio: 0.9,
  },
  hero: {
    eyebrow: "Contact",
    headlineLines: ["Let's build", "something great."] as const,
    headline: "Let's build something great.",
    supportingCopy:
      "Have a project in mind, an exciting opportunity, or something you'd like to explore? Let's talk.",
  },
  inquiryTypes: [
    {
      id: "project",
      number: "01",
      label: "New Project",
      shortDescription: "Websites, full-stack products, SaaS, or AI automation.",
    },
    {
      id: "job",
      number: "02",
      label: "Job Opportunity",
      shortDescription: "Engineering roles, internships, or contract positions.",
    },
    {
      id: "collaboration",
      number: "03",
      label: "Collaboration",
      shortDescription: "Startup, agency, technical, or open-source partnerships.",
    },
    {
      id: "general",
      number: "04",
      label: "General Inquiry",
      shortDescription: "Questions, speaking, feedback, or a quick hello.",
    },
  ] as readonly InquiryTypeDefinition[],
  form: {
    heading: "Start your inquiry",
    inquiryTypeLabel: "What brings you here?",
    submitLabel: "Send inquiry",
    submittingLabel: "Sending...",
    successButtonLabel: "Message sent",
    retryButtonLabel: "Try again",
    requiredNote: "Fields marked with * are required.",
    privacyNote:
      "When delivery is available, the form sends your inquiry to the portfolio inbox for a response. Temporary rate-limit and deduplication records expire automatically. See the",
    deliveryUnavailableNote:
      "Email delivery is currently unavailable. You can prepare and copy an inquiry instead.",
    fields: {
      name: {
        label: "What's your name?",
        jobLabel: "Recruiter or hiring manager name",
        placeholder: "Your full name",
        jobPlaceholder: "Your full name *",
        required: true,
        autoComplete: "name",
      },
      email: {
        label: "What's your email?",
        jobLabel: "Work email",
        placeholder: "hello@domain.com *",
        jobPlaceholder: "name@company.com *",
        required: true,
        autoComplete: "email",
      },
      organization: {
        label: "Company or organization",
        placeholder: "Company or studio (optional)",
        required: false,
        autoComplete: "organization",
      },
      services: {
        label: "Required services",
        helperText: "Select one or more capabilities relevant to your project.",
        required: false,
      },
      budget: {
        label: "Estimated budget",
        helperText:
          "Provisional inquiry range only — not fixed service pricing. International inquiries welcome.",
        required: false,
      },
      timeline: {
        label: "Preferred timeline",
        helperText: "Optional target timeframe to help align initial scope and scheduling.",
        required: false,
      },
      websiteUrl: {
        label: "Existing website",
        placeholder: "https://example.com (optional)",
        helperText: "Optional — share a current site, staging link, or product page (http/https).",
        required: false,
      },
      company: {
        label: "Company name",
        placeholder: "Organization or team name *",
        required: true,
        autoComplete: "organization",
      },
      roleTitle: {
        label: "Position or job title",
        placeholder: "e.g., Full-Stack Software Engineer *",
        required: true,
      },
      employmentType: {
        label: "Employment type",
        helperText: "Select the role engagement structure.",
        required: false,
      },
      workArrangement: {
        label: "Work arrangement",
        helperText: "Select the expected working location model.",
        required: false,
      },
      jobUrl: {
        label: "Job description URL",
        placeholder: "https://company.com/careers/role (optional)",
        helperText: "Optional link to the role description or careers page (http/https).",
        required: false,
      },
      collaborationType: {
        label: "Collaboration type",
        helperText: "Select the kind of partnership or technical collaboration you have in mind.",
        required: false,
      },
      portfolioUrl: {
        label: "Relevant website or portfolio",
        placeholder: "https://yourstudio.com (optional)",
        helperText: "Optional link to your company, studio, GitHub, or project (http/https).",
        required: false,
      },
      subject: {
        label: "Subject",
        placeholder: "What is this regarding? (optional)",
        required: false,
      },
      message: {
        projectLabel: "Project description",
        projectPlaceholder:
          "Tell me a little about your project, goals, key features, or constraints... *",
        jobLabel: "Additional message",
        jobPlaceholder:
          "Share role expectations, team context, tech stack, or interview steps... *",
        collaborationLabel: "Collaboration description",
        collaborationPlaceholder:
          "Tell me about the idea, how we might collaborate, and what you're building... *",
        generalLabel: "Message",
        generalPlaceholder: "How can I help? Share a few details... *",
        required: true,
        rows: 5,
      },
    },
    success: {
      headline: "Thanks for reaching out.",
      description: "Your inquiry has been received.",
      sendAnotherLabel: "Send another inquiry",
      homeLabel: "Return to homepage",
    },
    boundaryNotice: {
      title: "Direct email delivery is not configured yet.",
      description:
        "Your inquiry details have been validated and preserved safely above — nothing was discarded. Email delivery activates automatically once Resend environment credentials are configured on the server.",
      copyActionLabel: "Copy inquiry summary",
      copiedLabel: "Inquiry copied",
    },
  },
  /**
   * Verified portfolio project service options used when zero commercial records in `serviceRegistry`
   * are published yet. Strictly aligned with Sumit Thakur's actual portfolio capabilities.
   */
  defaultServiceOptions: [
    {
      id: "website-development",
      slug: "website-development",
      label: "Website Development",
      source: "portfolio-discipline",
    },
    {
      id: "full-stack-development",
      slug: "full-stack-development",
      label: "Full-Stack Development",
      source: "portfolio-discipline",
    },
    {
      id: "ai-automation",
      slug: "ai-automation",
      label: "AI & Automation",
      source: "portfolio-discipline",
    },
    {
      id: "saas-development",
      slug: "saas-development",
      label: "SaaS & Digital Products",
      source: "portfolio-discipline",
    },
    {
      id: "custom-software",
      slug: "custom-software",
      label: "Custom Software",
      source: "portfolio-discipline",
    },
  ] as readonly ContactServiceOption[],
  /** Project-level "Other" option appended cleanly after active services */
  projectFallbackOption: {
    id: "other",
    slug: "other",
    label: "Other",
    source: "inquiry-category",
  } as ContactServiceOption,
  /** Legacy universal list retained for backward compatibility */
  universalInquiryOptions: [
    {
      id: "job-opportunity",
      slug: "job-opportunity",
      label: "Job Opportunity",
      isJobOpportunity: true,
      source: "inquiry-category",
    },
    {
      id: "other",
      slug: "other",
      label: "Other",
      source: "inquiry-category",
    },
  ] as readonly ContactServiceOption[],
  /**
   * Editable provisional project budget ranges (inquiry ranges, NOT fixed pricing).
   * Change currency or options here to customize globally.
   */
  budget: {
    enabled: true,
    currency: "INR",
    options: [
      { id: "under-25k", label: "Under ₹25,000" },
      { id: "25k-50k", label: "₹25,000–₹50,000" },
      { id: "50k-100k", label: "₹50,000–₹1,00,000" },
      { id: "100k-plus", label: "₹1,00,000+" },
      { id: "lets-discuss", label: "Let's discuss" },
    ] as readonly ContactBudgetOption[],
  },
  timeline: {
    enabled: true,
    options: [
      { id: "asap", label: "As soon as possible" },
      { id: "2-4-weeks", label: "Within 2–4 weeks" },
      { id: "1-3-months", label: "Within 1–3 months" },
      { id: "3-plus-months", label: "More than 3 months" },
      { id: "flexible", label: "Flexible" },
    ] as readonly ContactChoiceOption<ProjectTimelineId>[],
  },
  employmentTypes: [
    { id: "full-time", label: "Full-time" },
    { id: "part-time", label: "Part-time" },
    { id: "contract", label: "Contract" },
    { id: "internship", label: "Internship" },
    { id: "other", label: "Other" },
  ] as readonly ContactChoiceOption<EmploymentTypeId>[],
  workArrangements: [
    { id: "remote", label: "Remote" },
    { id: "hybrid", label: "Hybrid" },
    { id: "on-site", label: "On-site" },
    { id: "flexible", label: "Flexible" },
  ] as readonly ContactChoiceOption<WorkArrangementId>[],
  collaborationTypes: [
    { id: "startup-partnership", label: "Startup partnership" },
    { id: "agency-partnership", label: "Agency partnership" },
    { id: "technical-collaboration", label: "Technical collaboration" },
    { id: "open-source", label: "Open-source collaboration" },
    { id: "other", label: "Other" },
  ] as readonly ContactChoiceOption<CollaborationTypeId>[],
  detailsPanel: {
    contactHeading: "Contact Details",
    locationHeading: "Location & Time",
    socialsHeading: "Socials",
    unconfiguredNotice:
      "Verified direct email and public social links will appear here once finalized in portfolio configuration.",
  },
  footerStrip: {
    exploreHeading: "Continue Exploring",
    links: [
      { label: "Selected Work", href: "/work", transitionTitle: "Work" },
      { label: "About Sumit", href: "/about", transitionTitle: "About" },
      { label: "Resume & CV", href: "/resume", transitionTitle: "Resume" },
      { label: "Skills & Stack", href: "/skills", transitionTitle: "Skills" },
      { label: "Services", href: "/services", transitionTitle: "Services" },
    ] as const,
  },
  seo: {
    title: "Contact",
    description:
      "Get in touch with Sumit Thakur to discuss development projects, collaborations, and professional opportunities.",
    canonicalPath: "/contact",
  },
  motion: {
    headlineDuration: 0.95,
    headlineStagger: 0.09,
    portraitDuration: 0.78,
    supportingDuration: 0.7,
    rowDuration: 0.68,
    rowStagger: 0.055,
    detailsDuration: 0.75,
    dividerDuration: 0.85,
    branchDuration: 0.34,
    branchOffsetY: 10,
    portraitParallaxPx: 22,
  },
} as const;
