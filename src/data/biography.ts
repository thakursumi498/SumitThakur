import "server-only";
import type { BiographyChapter, BiographyStatement } from "@/types/biography";

/**
 * Server-only Canonical Biography Chapter Registry (Prompt 22 Sections 4–12, 47).
 *
 * STRICT ZERO-FABRICATION & PUBLICATION GATE:
 * - Every proposed chapter below is intentionally `publicationState: "draft"`,
 *   `published: false`, and `approvedForPublication: false` until Sumit Thakur
 *   supplies and approves his authentic narrative via `docs/PERSONAL_CONTENT_QUESTIONNAIRE.md`.
 * - Because this module is `server-only` and `getPublishedBiography()` strips all
 *   draft/unapproved entries on the server, zero unpublished text or internal
 *   verification notes ever leak into production client bundles or public HTML.
 */
export const biographyChapters: readonly BiographyChapter[] = [
  {
    id: "chapter-the-beginning",
    slug: "the-beginning",
    title: "Every journey begins with curiosity.",
    shortTitle: "The Beginning",
    navigationLabel: "The Beginning",
    eyebrow: "ORIGIN",
    order: 1,
    summary: "Pending owner-verified account of early interest in technology and software.",
    layout: "text-led",
    theme: "light",
    publicationState: "draft",
    published: false,
    approvedForPublication: false,
    contentBlocks: [],
    internalVerificationNote:
      "Draft scaffold only. Do not invent childhood stories, first computers, languages, school projects, or dates. Awaiting answers to Questions 1–2 of docs/PERSONAL_CONTENT_QUESTIONNAIRE.md.",
  },
  {
    id: "chapter-learning-through-building",
    slug: "learning-through-building",
    title: "Learning by shipping real systems.",
    shortTitle: "Learning Through Building",
    navigationLabel: "Learning Through Building",
    eyebrow: "PRACTICE",
    order: 2,
    summary:
      "Pending owner-approved narrative connecting practical learning to real software builds.",
    layout: "text-left-image-right",
    theme: "light",
    publicationState: "draft",
    published: false,
    approvedForPublication: false,
    relatedProjectIds: ["staffsphere", "relay", "property25"],
    contentBlocks: [],
    internalVerificationNote:
      "Draft scaffold only. Confirm project sequence and personal lessons before publishing (Questions 3–5).",
  },
  {
    id: "chapter-engineering-and-creativity",
    slug: "engineering-and-creativity",
    title: "Where software structure meets visual restraint.",
    shortTitle: "Engineering & Creativity",
    navigationLabel: "Engineering & Creativity",
    eyebrow: "CRAFT",
    order: 3,
    summary:
      "Pending owner-approved perspective on combining systems architecture with creative UI engineering.",
    layout: "image-left-text-right",
    theme: "light",
    publicationState: "draft",
    published: false,
    approvedForPublication: false,
    contentBlocks: [],
    internalVerificationNote:
      "Draft scaffold only. Awaiting owner confirmation on creative development principles (Questions 6 & 10).",
  },
  {
    id: "chapter-intelligent-digital-products",
    slug: "intelligent-digital-products",
    title: "Building intelligent digital products.",
    shortTitle: "Intelligent Products",
    navigationLabel: "Intelligent Products",
    eyebrow: "SYSTEMS & AI",
    order: 4,
    summary: "Pending owner-approved narrative on full-stack SaaS, AI workflows, and automation.",
    layout: "text-led",
    theme: "light",
    publicationState: "draft",
    published: false,
    approvedForPublication: false,
    relatedProjectIds: ["ai-voice-calling-agent", "relay", "portmic"],
    contentBlocks: [],
    internalVerificationNote:
      "Draft scaffold only. Do not invent deployment scale, customer counts, or business metrics (Questions 7–9).",
  },
  {
    id: "chapter-current-direction",
    slug: "current-direction",
    title: "Always learning. Always building.",
    shortTitle: "Where I Am Now",
    navigationLabel: "Where I Am Now",
    eyebrow: "PRESENT",
    order: 5,
    summary:
      "Pending owner-confirmed current learning priorities, focus areas, and public availability.",
    layout: "text-led",
    theme: "light",
    publicationState: "draft",
    published: false,
    approvedForPublication: false,
    contentBlocks: [],
    internalVerificationNote:
      "Draft scaffold only. Confirm active learning priorities and opportunity availability (Questions 11–13).",
  },
  {
    id: "chapter-looking-ahead",
    slug: "looking-ahead",
    title: "Shaping what comes next.",
    shortTitle: "Looking Ahead",
    navigationLabel: "Looking Ahead",
    eyebrow: "DIRECTION",
    order: 6,
    summary: "Optional future-direction chapter awaiting owner-approved perspective.",
    layout: "text-led",
    theme: "light",
    publicationState: "draft",
    published: false,
    approvedForPublication: false,
    contentBlocks: [],
    internalVerificationNote:
      "Optional chapter. Omit if owner prefers not to publish forward-looking statements (Questions 13–14).",
  },
];

/**
 * Optional standalone dark charcoal statement section between biography chapters.
 * Remains strictly unapproved (`approvedForPublication: false`) until owner confirms copy.
 */
export const biographyDarkStatement: BiographyStatement | null = {
  id: "biography-core-statement",
  eyebrow: "PERSPECTIVE",
  text: "Good digital products require more than working code. They require deliberate decisions about how software behaves, feels, and serves the people relying on it.",
  supportingNote: "Draft editorial statement awaiting owner confirmation.",
  theme: "dark",
  enableScrollEmphasis: true,
  showWordmark: true,
  approvedForPublication: false,
};
