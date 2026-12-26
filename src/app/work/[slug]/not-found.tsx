import { TransitionLink } from "@/components/transitions";
import { ArrowLeft, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import "@/styles/case-study.css";

/**
 * Branded case study 404 experience (Prompt 17 Section 17).
 *
 * - Preserves global navigation (Pure White ground paired with Charcoal header ink).
 * - Provides direct functional navigation back to `/work` and `/`.
 * - Never leaks unpublished project metadata or silently redirects to the homepage.
 */
export default function ProjectNotFound() {
  return (
    <section
      data-surface="light"
      data-case-study-not-found=""
      aria-labelledby="project-not-found-heading"
      className="cs-not-found"
    >
      <div className="cs-container">
        <p className="cs-eyebrow">404 — Case Study Unavailable</p>

        <h1 id="project-not-found-heading" className="cs-title mt-5">
          Project not found.
        </h1>

        <p className="cs-body mt-8">
          The requested project route does not exist or is not currently published. Browse the full
          work archive to explore available software engineering, SaaS, and AI automation projects.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <TransitionLink
            href="/work"
            className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[var(--color-charcoal)] px-7 py-3 text-sm font-medium text-[var(--color-white)] transition-colors hover:bg-[var(--color-electric-blue)]"
          >
            <ArrowLeft
              className="h-4 w-4 shrink-0"
              strokeWidth={ICON_STROKE_WIDTH}
              aria-hidden="true"
            />
            <span>Back to all work</span>
          </TransitionLink>

          <TransitionLink
            href="/"
            className="ds-link-underline type-body-sm font-medium text-[var(--color-charcoal)] transition-colors hover:text-[var(--color-electric-blue)]"
          >
            Return to Home
          </TransitionLink>
        </div>
      </div>
    </section>
  );
}
