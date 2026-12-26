import "server-only";
import type { ExperienceOrganization, ProfessionalExperience } from "@/types/experience";

// Author only publication-safe material here. Keep documents and evidence outside the app.
// See docs/PROFESSIONAL_CONTENT_INVENTORY.md for outstanding approvals.
export const organizations: readonly ExperienceOrganization[] = [];
export const experiences: readonly ProfessionalExperience[] = [];

// The owner must also confirm completeness before a duration can represent a career.
export const professionalHistoryComplete = false;
