import "server-only";
import type { ProfessionalCredential } from "@/types/credential";

/**
 * Server-only Canonical Professional Credentials Registry (Prompt 24 Sections 24–29).
 *
 * Zero fabricated certifications or courses. Populate strictly with owner-approved,
 * privacy-reviewed credentials via docs/CREDENTIAL_CONTENT_QUESTIONNAIRE.md.
 */
export const professionalCredentials: readonly ProfessionalCredential[] = [];
