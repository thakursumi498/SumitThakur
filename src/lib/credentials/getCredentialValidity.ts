import { parseEmploymentDate } from "@/lib/experience/dates";
import type { ComputedCredentialValidity, ProfessionalCredential } from "@/types/credential";

/**
 * Computes deterministic credential validity against an explicit YYYY-MM reference month.
 * Never assumes unknown validity is lifetime, and never hides expired credentials.
 */
export function getCredentialValidity(
  credential: Pick<ProfessionalCredential, "issueDate" | "expirationDate" | "validityType">,
  referenceMonth: string
): ComputedCredentialValidity {
  const parsedIssue = parseEmploymentDate(credential.issueDate);
  const issueLabel = parsedIssue?.label ?? credential.issueDate;

  if (credential.validityType === "no-expiration") {
    return {
      state: "no-expiration",
      label: "No expiration",
      issueLabel,
    };
  }

  if (credential.validityType === "unknown" || !credential.expirationDate) {
    return {
      state: "unknown",
      label: "Validity unspecified",
      issueLabel,
    };
  }

  const parsedExp = parseEmploymentDate(credential.expirationDate);
  if (!parsedExp) {
    return {
      state: "unknown",
      label: "Validity unspecified",
      issueLabel,
    };
  }

  const refComparable = parsedExp.month ? referenceMonth : referenceMonth.slice(0, 4);
  const isExpired = credential.expirationDate < refComparable;

  return {
    state: isExpired ? "expired" : "active",
    label: isExpired ? `Expired ${parsedExp.label}` : `Valid through ${parsedExp.label}`,
    issueLabel,
    expirationLabel: parsedExp.label,
  };
}
