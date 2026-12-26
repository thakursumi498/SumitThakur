import type { ElementType, ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

export type EditorialTextSize = "statement" | "lg" | "regular" | "sm" | "caption";
export type EditorialTextTone = "primary" | "secondary" | "muted";
export type EditorialTextMeasure = "editorial" | "reading" | "wide" | "none";

export interface EditorialTextProps {
  ref?: Ref<HTMLElement>;
  children: ReactNode;
  as?: ElementType;
  size?: EditorialTextSize;
  tone?: EditorialTextTone;
  measure?: EditorialTextMeasure;
  align?: "left" | "center" | "right";
  className?: string;
}

const sizeClassMap: Record<EditorialTextSize, string> = {
  statement: "type-editorial-statement",
  lg: "type-body-lg",
  regular: "type-body",
  sm: "type-body-sm",
  caption: "type-caption",
};

const toneClassMap: Record<EditorialTextTone, string> = {
  primary: "text-[var(--color-text-primary)]",
  secondary: "text-[var(--color-text-secondary)]",
  muted: "text-[var(--color-text-muted)]",
};

const measureClassMap: Record<EditorialTextMeasure, string> = {
  editorial: "max-w-[var(--editorial-width)]",
  reading: "max-w-[40rem]",
  wide: "max-w-[var(--content-width)]",
  none: "",
};

const alignClassMap = {
  left: "text-left",
  center: "text-center mx-auto",
  right: "text-right ml-auto",
} as const;

export function EditorialText({
  ref,
  children,
  as: Component = "p",
  size = "regular",
  tone = "secondary",
  measure = "reading",
  align = "left",
  className,
}: EditorialTextProps) {
  return (
    <Component
      ref={ref}
      className={cn(
        sizeClassMap[size],
        toneClassMap[tone],
        measureClassMap[measure],
        alignClassMap[align],
        "text-pretty",
        className
      )}
    >
      {children}
    </Component>
  );
}
