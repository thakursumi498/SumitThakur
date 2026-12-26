import type { ReactNode, Ref } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { cn } from "@/lib/utils";

export interface SectionHeadingProps {
  ref?: Ref<HTMLDivElement>;
  title: ReactNode;
  eyebrow?: string;
  index?: string;
  description?: string;
  as?: "h2" | "h3";
  align?: "left" | "center";
  id?: string;
  className?: string;
}

export function SectionHeading({
  ref,
  title,
  eyebrow,
  index,
  description,
  as: HeadingTag = "h2",
  align = "left",
  id,
  className,
}: SectionHeadingProps) {
  return (
    <div
      ref={ref}
      data-section-heading
      className={cn(
        "flex flex-col gap-4",
        align === "center" ? "mx-auto max-w-3xl items-center text-center" : "items-start",
        className
      )}
    >
      {eyebrow ? <Eyebrow index={index}>{eyebrow}</Eyebrow> : null}
      <HeadingTag
        id={id}
        className="type-section-heading text-balance text-[var(--color-text-primary)]"
      >
        {title}
      </HeadingTag>
      {description ? (
        <p className="type-body-lg max-w-2xl text-pretty text-[var(--color-text-secondary)]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
