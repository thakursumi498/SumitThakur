import "server-only";

import type {
  FutureDirection,
  PersonalIdentityNarrative,
  PersonalInterest,
  PersonalPhilosophy,
  PersonalPhotography,
  PersonalStatement,
  PersonalValue,
  WorkingPrinciple,
} from "@/types/personal";

/**
 * Canonical Server-Only Personal Identity, Philosophy, Values, Beyond Coding,
 * Lifestyle Photography & Future Direction Registry (Prompt 25).
 *
 * STRICT AUTHENTICITY & ZERO-FABRICATION POLICY:
 * - Zero AI-written personal beliefs, values, working principles, hobbies,
 *   lifestyle photographs, ambitions, or signature phrases are published until
 *   explicitly reviewed and approved by Sumit Thakur (`approvalStatus: "published"`
 *   and `published: true`).
 * - All owner confirmation questions are tracked internally inside
 *   `docs/PERSONAL_CONTENT_QUESTIONNAIRE.md` (never exposed publicly).
 * - Development visual/interaction fixtures live exclusively inside the dev-only
 *   `/design-system?section=personal` playground and return HTTP 404 in production.
 */

export const personalPhilosophyRecord: PersonalPhilosophy | null = null;

export const personalValuesRecords: readonly PersonalValue[] = [];

export const workingPrincipleRecords: readonly WorkingPrinciple[] = [];

export const beyondCodingNarrativeRecord: PersonalIdentityNarrative | null = null;

export const personalInterestRecords: readonly PersonalInterest[] = [];

export const personalPhotographyRecords: readonly PersonalPhotography[] = [];

export const futureDirectionRecord: FutureDirection | null = null;

export const signatureStatementRecord: PersonalStatement | null = null;
