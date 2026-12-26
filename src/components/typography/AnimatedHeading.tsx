import type { ReactNode, Ref } from "react";
import { cn } from "@/lib/utils";

export type HeadingRevealMode = "lines" | "words" | "chars" | "mask";

export interface AnimatedHeadingProps {
  ref?: Ref<HTMLHeadingElement>;
  children: ReactNode;
  as?: "h1" | "h2" | "h3" | "h4";
  size?: "cinematic" | "page" | "section" | "statement" | "project";
  revealMode?: HeadingRevealMode;
  trigger?: "scroll" | "mount";
  delay?: number;
  align?: "left" | "center" | "right";
  id?: string;
  className?: string;
}

const sizeMap = {
  cinematic: "type-cinematic",
  page: "type-page-title",
  section: "type-section-heading",
  statement: "type-editorial-statement",
  project: "type-project-title",
} as const;

const alignMap = {
  left: "text-left",
  center: "text-center mx-auto",
  right: "text-right ml-auto",
} as const;

/**
 * Animation-ready semantic heading primitive.
 * Preserves clean SSR HTML and single-node screen-reader semantics while
 * exposing stable data attributes for Prompt 05+ GSAP SplitText pipelines.
 */
export function AnimatedHeading({
  ref,
  children,
  as: HeadingTag = "h2",
  size = "section",
  revealMode = "lines",
  trigger = "scroll",
  delay = 0,
  align = "left",
  id,
  className,
}: AnimatedHeadingProps) {
  return (
    <HeadingTag
      ref={ref}
      id={id}
      data-animate-heading="ready"
      data-reveal-mode={revealMode}
      data-reveal-trigger={trigger}
      data-reveal-delay={delay}
      className={cn(
        sizeMap[size],
        alignMap[align],
        "text-balance text-[var(--color-text-primary)]",
        className
      )}
    >
      {children}
    </HeadingTag>
  );
}
