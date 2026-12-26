import type { ExperiencePeriod, ProfessionalExperience } from "@/types/experience";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function parseEmploymentDate(value?: string) {
  const match = typeof value === "string" && /^([1-9]\d{3})(?:-(0[1-9]|1[0-2]))?$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = match[2] ? Number(match[2]) : null;
  return { year, month, label: month ? `${months[month - 1]} ${year}` : String(year) };
}

export function validatePeriod(period: ExperiencePeriod, referenceMonth: string): string | null {
  const reference = parseEmploymentDate(referenceMonth);
  if (!reference?.month) return "Reference month must use YYYY-MM";
  const start = parseEmploymentDate(period?.startDate);
  if (!start) return "Missing or invalid start date";
  if ((start.month ? "month" : "year") !== period.datePrecision) return "Incorrect date precision";
  if (period.startDate > referenceMonth) return "Future start date";
  if (period.isCurrent === true)
    return period.endDate === undefined ? null : "Current roles cannot have an end date";
  if (period.isCurrent !== false) return "Confirm whether the role is current";
  const end = parseEmploymentDate(period.endDate);
  if (!end) return "Historical roles require a valid end date";
  if (Boolean(end.month) !== Boolean(start.month)) return "Inconsistent end date precision";
  // ISO dates with matching precision compare lexically without timezone conversion.
  if (period.endDate < period.startDate) return "End date precedes start date";
  if (period.endDate > referenceMonth) return "Future end date";
  return null;
}

export function formatExperiencePeriod(period: ExperiencePeriod, referenceMonth: string) {
  if (validatePeriod(period, referenceMonth)) return null;
  const start = parseEmploymentDate(period.startDate)!.label;
  const end = period.isCurrent ? "Present" : parseEmploymentDate(period.endDate)!.label;
  return { start, end: end === start ? null : end };
}

function monthRange(period: ExperiencePeriod, referenceMonth: string) {
  if (validatePeriod(period, referenceMonth) || period.datePrecision !== "month") return null;
  const index = (value: string) => Number(value.slice(0, 4)) * 12 + Number(value.slice(5)) - 1;
  return { from: index(period.startDate), to: index(period.endDate ?? referenceMonth) };
}

export function formatDuration(count: number): string | null {
  if (!Number.isSafeInteger(count) || count < 1) return null;
  const years = Math.floor(count / 12);
  const remainder = count % 12;
  return [
    years && `${years} year${years === 1 ? "" : "s"}`,
    remainder && `${remainder} month${remainder === 1 ? "" : "s"}`,
  ]
    .filter(Boolean)
    .join(" ");
}

// Inclusive calendar months. A month counts at most once, even across concurrent roles.
export function getExperienceDuration(period: ExperiencePeriod, referenceMonth: string) {
  const range = monthRange(period, referenceMonth);
  return range && formatDuration(range.to - range.from + 1);
}

export function getTotalExperience(
  roles: readonly ProfessionalExperience[],
  referenceMonth: string,
  historyComplete: boolean
): string | null {
  if (!historyComplete || !roles.length) return null;
  const ranges = [];
  for (const role of roles) {
    if (
      role.contentStatus !== "verified" ||
      !role.published ||
      (role.publicationState !== undefined && role.publicationState !== "published") ||
      !role.employmentType ||
      role.employmentType === "other"
    )
      return null;
    if (role.employmentType === "volunteer") continue;
    const range = monthRange(role.period, referenceMonth);
    if (!range) return null;
    ranges.push(range);
  }
  let total = 0;
  let coveredThrough = -1;
  for (const { from, to } of ranges.sort((a, b) => a.from - b.from)) {
    total += Math.max(0, to - Math.max(from, coveredThrough + 1) + 1);
    coveredThrough = Math.max(coveredThrough, to);
  }
  return formatDuration(total);
}
