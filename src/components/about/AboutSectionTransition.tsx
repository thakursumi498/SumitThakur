import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { aboutConfig } from "@/config/about";
import { cn } from "@/lib/utils";

export interface AboutSectionTransitionProps {
  eyebrow?: string;
  note?: string;
  actionLabel?: string;
  actionHref?: string;
  actionTransitionTitle?: string;
  disableTransition?: boolean;
  className?: string;
}

/**
 * Calm editorial closing boundary at the end of Sections 01–06 (Prompt 21 Sections 43–44).
 * Keeps the About page visually complete today while providing a crisp architectural seam
 * where Prompts 22–25 (Biography, Experience, Education, Philosophy) will extend seamlessly.
 */
export function AboutSectionTransition({
  eyebrow = aboutConfig.closing.eyebrow,
  note = aboutConfig.closing.note,
  actionLabel = aboutConfig.closing.actionLabel,
  actionHref = aboutConfig.closing.actionHref,
  actionTransitionTitle = aboutConfig.closing.actionTransitionTitle,
  disableTransition = false,
  className,
}: AboutSectionTransitionProps) {
  return (
    <div data-about-section-transition="" className={cn("about-section-transition", className)}>
      <div className="about-container">
        <div className="about-section-transition-inner">
          <div>
            <p className="type-eyebrow text-[var(--color-muted-dark-text)]">{eyebrow}</p>
            <p className="type-heading-md mt-2 max-w-[38ch] text-[var(--color-charcoal)]">{note}</p>
          </div>

          <TransitionLink
            href={actionHref}
            transitionTitle={actionTransitionTitle}
            disableTransition={disableTransition}
            className="ds-link-underline type-body-lg inline-flex shrink-0 items-center gap-2 font-medium whitespace-nowrap text-[var(--color-charcoal)] transition-colors hover:text-[var(--color-electric-blue)]"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="h-5 w-5" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
          </TransitionLink>
        </div>
      </div>
    </div>
  );
}
