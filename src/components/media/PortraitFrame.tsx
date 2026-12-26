import type { Ref } from "react";
import { MediaFrame } from "./MediaFrame";
import { cn } from "@/lib/utils";

export type PortraitVariant = "hero" | "editorial" | "avatar";

export interface PortraitFrameProps {
  ref?: Ref<HTMLElement>;
  src: string | null;
  alt: string;
  variant?: PortraitVariant;
  priority?: boolean;
  caption?: string;
  className?: string;
}

const variantPreset: Record<
  PortraitVariant,
  {
    aspectRatio: "1:1" | "4:5";
    radius: "none" | "full";
    sizes: string;
    label: string;
    containerClass: string;
  }
> = {
  hero: {
    aspectRatio: "4:5",
    radius: "none",
    sizes: "(max-width: 768px) 100vw, 55vw",
    label: "Hero Portrait",
    containerClass: "w-full",
  },
  editorial: {
    aspectRatio: "4:5",
    radius: "none",
    sizes: "(max-width: 768px) 100vw, 45vw",
    label: "Editorial Portrait",
    containerClass: "w-full",
  },
  avatar: {
    aspectRatio: "1:1",
    radius: "full",
    sizes: "104px",
    label: "Avatar",
    containerClass: "w-20 md:w-24",
  },
};

export function PortraitFrame({
  ref,
  src,
  alt,
  variant = "editorial",
  priority = false,
  caption,
  className,
}: PortraitFrameProps) {
  const preset = variantPreset[variant];

  if (variant === "avatar" && !src) {
    return (
      <figure
        ref={ref}
        data-media-frame
        className={cn("m-0 shrink-0", preset.containerClass, className)}
      >
        <div
          role="img"
          aria-label={alt}
          className="flex aspect-square w-full items-center justify-center rounded-[var(--radius-full)] border border-[var(--color-border)] bg-[var(--color-surface)]"
        >
          <span aria-hidden="true" className="type-meta text-[var(--color-text-secondary)]">
            ST
          </span>
        </div>
        {caption ? (
          <figcaption className="type-caption mt-2 text-center text-[var(--color-text-secondary)]">
            {caption}
          </figcaption>
        ) : null}
      </figure>
    );
  }

  return (
    <MediaFrame
      ref={ref}
      src={src}
      alt={alt}
      aspectRatio={preset.aspectRatio}
      radius={preset.radius}
      sizes={preset.sizes}
      objectPosition="50% 18%"
      priority={priority}
      parallax={variant !== "avatar"}
      reveal={variant === "editorial"}
      placeholderLabel={preset.label}
      placeholderMeta={variant === "avatar" ? undefined : "Pending Photography"}
      caption={caption}
      className={cn(preset.containerClass, className)}
    />
  );
}
