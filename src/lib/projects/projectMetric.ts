import type { ProjectMetricData } from "@/types";

const UNIT_SUFFIX: Readonly<Record<NonNullable<ProjectMetricData["unit"]>, string>> = {
  percent: "%",
  ms: " ms",
  s: " s",
  min: " min",
  hours: " h",
  bytes: " B",
  KB: " KB",
  MB: " MB",
};

export function createProjectMetricFormatter({
  decimals = 0,
  unit,
}: Pick<ProjectMetricData, "decimals" | "unit">) {
  const format = new Intl.NumberFormat("en", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const suffix = unit ? UNIT_SUFFIX[unit] : "";
  return (value: number) => `${format.format(value)}${suffix}`;
}

export function isMetricUnit(unit: string): boolean {
  return Object.hasOwn(UNIT_SUFFIX, unit);
}
