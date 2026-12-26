import { AboutResumeAction } from "@/components/about/AboutResumeAction";
import type { BiographyConclusionConfig } from "@/types/biography";
import { cn } from "@/lib/utils";

export interface BiographyConclusionProps {
  conclusion: BiographyConclusionConfig | null;
  disableMotion?: boolean;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Editorial biography conclusion band transitioning calmly toward the Work archive
 * or verified Experience section (Prompt 22 Section 43).
 */
export function BiographyConclusion({
  conclusion,
  disableMotion = false,
  disableTransition = false,
  className,
}: BiographyConclusionProps) {
  if (!conclusion) {
    return null;
  }

  return (
    <div data-bio-conclusion="" className={cn("bio-conclusion", className)}>
      <div className="bio-container">
        <div className="bio-conclusion-inner">
          <p className="bio-eyebrow">{conclusion.eyebrow}</p>
          <p className="bio-conclusion-heading">{conclusion.heading}</p>
          {conclusion.paragraph ? <p className="bio-paragraph">{conclusion.paragraph}</p> : null}
          {conclusion.futureDirection ? (
            <p className="bio-paragraph">{conclusion.futureDirection}</p>
          ) : null}

          <AboutResumeAction
            actionOverride={{
              label: conclusion.actionLabel,
              href: conclusion.actionHref,
              ariaLabel: conclusion.actionAriaLabel,
              transitionTitle: conclusion.actionTransitionTitle,
            }}
            disableMotion={disableMotion}
            disableTransition={disableTransition}
            className="mt-2"
          />
        </div>
      </div>
    </div>
  );
}
