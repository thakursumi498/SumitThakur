import "server-only";

import type {
  EngineeringCapability,
  TechnologyEvidenceRecord,
  TechnologyRecord,
} from "@/types/technology";
import type { TechnologyRelationshipRecord } from "@/types/ecosystem";

/**
 * Canonical Server-Only Owner-Approved Technical Expertise, Evidence & Engineering
 * Capabilities Registry (Prompt 26).
 *
 * STRICT TECHNICAL CREDIBILITY & ZERO-FABRICATION POLICY:
 * - Zero technologies, usage statuses, years of experience, or capability claims are
 *   published on `/skills` or Homepage `HomeSkillsPreview` until explicitly confirmed by
 *   Sumit Thakur (`approvalStatus: "published"` and `published: true`).
 * - A package appearing in this portfolio's `package.json` or a candidate list in
 *   `src/config/technologies.ts` is NOT treated as automatic proof of personal expertise.
 * - All missing confirmations are tracked internally in `docs/TECHNOLOGY_EVIDENCE_INVENTORY.md`.
 * - Non-authentic development fixtures for UI/motion testing live strictly inside the
 *   dev-only `/design-system?section=skills` playground (HTTP 404 in production).
 */

export const ownerApprovedTechnologies: readonly TechnologyRecord[] = [];

export const technologyEvidenceRegistry: readonly TechnologyEvidenceRecord[] = [];

export const engineeringCapabilitiesRecords: readonly EngineeringCapability[] = [];

/**
 * Canonical Owner-Approved Technology Relationships (Prompt 27 Section 10–11).
 *
 * Strictly `[]` until Sumit Thakur confirms personal stack & project relationships.
 * General technical compatibility is never automatically published as personal usage.
 */
export const ownerApprovedRelationships: readonly TechnologyRelationshipRecord[] = [];
