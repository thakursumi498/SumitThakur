import type { ReactNode } from "react";
import { Container, SectionSurface } from "@/components/shared";
import type { SurfaceTone } from "@/types";

interface RouteScaffoldProps {
  eyebrow: string;
  title: string;
  description: string;
  surface?: SurfaceTone;
  children?: ReactNode;
}

/**
 * Prompt 01 structural scaffold used across routes before their final
 * visual compositions are crafted in subsequent prompts.
 */
export function RouteScaffold({
  eyebrow,
  title,
  description,
  surface = "dark",
  children,
}: RouteScaffoldProps) {
  return (
    <SectionSurface surface={surface} className="py-[var(--section-padding-y)]">
      <Container>
        <div className="max-w-4xl">
          <p className="type-eyebrow text-[var(--surface-fg-muted)]">{eyebrow}</p>
          <h1 className="type-display-lg mt-5 text-[var(--surface-fg)]">{title}</h1>
          <p className="type-body-lg mt-6 max-w-2xl text-[var(--surface-fg-muted)]">
            {description}
          </p>
        </div>

        {children ? <div className="mt-14">{children}</div> : null}
      </Container>
    </SectionSurface>
  );
}
