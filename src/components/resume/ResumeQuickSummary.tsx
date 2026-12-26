import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type { ResumeQuickSummaryItem } from "@/types/resume";

export interface ResumeQuickSummaryProps {
  items: readonly ResumeQuickSummaryItem[];
}

/**
 * Compact recruiter glance summary (`#overview`, Section 05).
 * Displays strictly verified facts — never invents years of experience,
 * availability, work arrangement, or residential addresses.
 */
export function ResumeQuickSummary({ items }: ResumeQuickSummaryProps) {
  if (items.length === 0) return null;

  return (
    <section
      id="overview"
      tabIndex={-1}
      aria-labelledby="resume-overview-heading"
      data-resume-section="overview"
      className="res-section res-section--overview"
    >
      <div className="res-container">
        <div className="res-section-head">
          <p className="res-eyebrow">Quick Summary</p>
          <h2 id="resume-overview-heading" className="res-section-title">
            At a Glance
          </h2>
        </div>

        <dl className="res-summary-grid" data-resume-reveal="">
          {items.map((item) => (
            <div key={item.id} className="res-summary-item">
              <dt className="res-summary-label">{item.label}</dt>
              <dd className="res-summary-value">
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.isExternal ? "_blank" : undefined}
                    rel={item.isExternal ? "noopener noreferrer" : undefined}
                    className="res-inline-link"
                  >
                    <span>{item.value}</span>
                    {item.isExternal ? (
                      <ArrowUpRight
                        className="h-3.5 w-3.5 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    ) : null}
                  </a>
                ) : (
                  item.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
