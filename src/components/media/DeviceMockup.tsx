import type { ReactNode, Ref } from "react";
import { MediaFrame } from "./MediaFrame";
import { cn } from "@/lib/utils";

export type DeviceType = "desktop" | "laptop" | "tablet" | "mobile";

export interface DeviceMockupProps {
  ref?: Ref<HTMLDivElement>;
  device: DeviceType;
  src: string | null;
  alt: string;
  label?: string;
  caption?: string;
  priority?: boolean;
  /** Optional custom media slot (e.g., VideoFrame) instead of image src. */
  children?: ReactNode;
  className?: string;
}

const deviceSpecs: Record<
  DeviceType,
  {
    aspect: "16:9" | "3:2" | "4:3" | "4:5";
    wrapperClass: string;
    frameClass: string;
    showBrowserBar?: boolean;
    showMobileNotch?: boolean;
  }
> = {
  desktop: {
    aspect: "16:9",
    wrapperClass: "w-full",
    frameClass: "border border-[var(--color-border)] bg-[var(--color-deep-black)] p-1.5 md:p-2",
    showBrowserBar: true,
  },
  laptop: {
    aspect: "16:9",
    wrapperClass: "w-full max-w-4xl mx-auto",
    frameClass: "border border-[var(--color-border)] bg-[var(--color-deep-black)] p-2 md:p-2.5",
    showBrowserBar: true,
  },
  tablet: {
    aspect: "4:3",
    wrapperClass: "w-full max-w-2xl mx-auto",
    frameClass:
      "rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-deep-black)] p-2.5 md:p-3",
  },
  mobile: {
    aspect: "4:5",
    wrapperClass: "w-full max-w-[19rem] mx-auto",
    frameClass:
      "rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-deep-black)] p-2",
    showMobileNotch: true,
  },
};

/**
 * Minimal architectural device frame prioritizing actual product visibility.
 * Avoids heavy glossy shadows or oversized decorative bezels.
 */
export function DeviceMockup({
  ref,
  device,
  src,
  alt,
  label,
  caption,
  priority = false,
  children,
  className,
}: DeviceMockupProps) {
  const spec = deviceSpecs[device];

  return (
    <div
      ref={ref}
      data-device-mockup={device}
      className={cn("flex flex-col", spec.wrapperClass, className)}
    >
      <div className={cn("overflow-hidden", spec.frameClass)}>
        {spec.showBrowserBar ? (
          <div
            aria-hidden="true"
            className="flex items-center justify-between border-b border-[var(--color-border-dark-raw)] px-3 py-2 text-[var(--color-muted-light-text)]"
          >
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-[var(--radius-full)] bg-[var(--color-border-dark-raw)]" />
              <span className="h-2 w-2 rounded-[var(--radius-full)] bg-[var(--color-border-dark-raw)]" />
              <span className="h-2 w-2 rounded-[var(--radius-full)] bg-[var(--color-border-dark-raw)]" />
            </div>
            {label ? <span className="type-caption text-[11px]">{label}</span> : null}
          </div>
        ) : null}

        {spec.showMobileNotch ? (
          <div aria-hidden="true" className="flex justify-center py-1.5">
            <span className="h-1 w-12 rounded-[var(--radius-full)] bg-[var(--color-border-dark-raw)]" />
          </div>
        ) : null}

        <div
          className={cn(device === "mobile" ? "overflow-hidden rounded-[var(--radius-md)]" : "")}
        >
          {children ?? (
            <MediaFrame
              src={src}
              alt={alt}
              aspectRatio={spec.aspect}
              priority={priority}
              radius="none"
              placeholderLabel={label ?? `${device} capture`}
              placeholderMeta={device}
              className="[&>div]:border-0"
            />
          )}
        </div>
      </div>

      {device === "laptop" ? (
        <div
          aria-hidden="true"
          className="mx-auto h-1.5 w-[104%] max-w-full bg-[var(--color-border)]"
        />
      ) : null}

      {caption ? (
        <p className="type-caption mt-3 text-[var(--color-text-secondary)]">{caption}</p>
      ) : null}
    </div>
  );
}
