import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

export type DisplayHeadingVariant = "cinematic" | "page" | "statement" | "project" | "marquee";

export interface DisplayHeadingProps {
  ref?: Ref<HTMLHeadingElement>;
  children: ReactNode;
  as?: "h1" | "h2" | "h3" | "p";
  variant?: DisplayHeadingVariant;
  align?: "left" | "center" | "right";
  maxWidth?: "none" | "editorial" | "content";
  id?: string;
  className?: string;
}

const variantClassMap: Record<DisplayHeadingVariant, string> = {
  cinematic: "type-cinematic",
  page: "type-page-title",
  statement: "type-editorial-statement",
  project: "type-project-title",
  marquee: "type-hero-marquee",
};

const alignClassMap = {
  left: "text-left",
  center: "text-center mx-auto",
  right: "text-right ml-auto",
} as const;

const maxWidthClassMap = {
  none: "",
  editorial: "max-w-[var(--editorial-width)]",
  content: "max-w-[var(--content-width)]",
} as const;

export function DisplayHeading({
  ref,
  children,
  as: Tag = "h1",
  variant = "page",
  align = "left",
  maxWidth = "none",
  id,
  className,
}: DisplayHeadingProps) {
  return (
    <Tag
      ref={ref as Ref<HTMLHeadingElement & HTMLParagraphElement>}
      id={id}
      data-display-heading={variant}
      className={cn(
        variantClassMap[variant],
        variant !== "marquee" ? "text-balance" : undefined,
        alignClassMap[align],
        maxWidthClassMap[maxWidth],
        "text-[var(--color-text-primary)]",
        className
      )}
    >
      {children}
    </Tag>
  );
}
