import type { ReactNode } from "react";
import { EditorialGrid } from "./EditorialGrid";
import { GridColumn } from "./GridColumn";
import { cn } from "@/lib/utils";

export type SplitRatio = "7-5" | "6-6" | "5-7" | "8-4";

export interface SplitSectionProps {
  primary: ReactNode;
  secondary: ReactNode;
  ratio?: SplitRatio;
  reverseOnDesktop?: boolean;
  align?: "start" | "center" | "end" | "stretch";
  className?: string;
}

const ratioColumnMap: Record<
  SplitRatio,
  { primaryLg: 5 | 6 | 7 | 8; secondaryLg: 4 | 5 | 6 | 7; primaryMd: 4 | 5; secondaryMd: 3 | 4 }
> = {
  "7-5": { primaryLg: 7, secondaryLg: 5, primaryMd: 5, secondaryMd: 3 },
  "6-6": { primaryLg: 6, secondaryLg: 6, primaryMd: 4, secondaryMd: 4 },
  "5-7": { primaryLg: 5, secondaryLg: 7, primaryMd: 4, secondaryMd: 4 },
  "8-4": { primaryLg: 8, secondaryLg: 4, primaryMd: 5, secondaryMd: 3 },
};

export function SplitSection({
  primary,
  secondary,
  ratio = "7-5",
  reverseOnDesktop = false,
  align = "start",
  className,
}: SplitSectionProps) {
  const cols = ratioColumnMap[ratio];

  return (
    <EditorialGrid align={align} className={cn(className)}>
      <GridColumn
        span={4}
        mdSpan={cols.primaryMd}
        lgSpan={cols.primaryLg}
        className={reverseOnDesktop ? "lg:order-2" : undefined}
      >
        {primary}
      </GridColumn>
      <GridColumn
        span={4}
        mdSpan={cols.secondaryMd}
        lgSpan={cols.secondaryLg}
        className={reverseOnDesktop ? "lg:order-1" : undefined}
      >
        {secondary}
      </GridColumn>
    </EditorialGrid>
  );
}
