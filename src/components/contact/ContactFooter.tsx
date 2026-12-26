import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { contactConfig } from "@/config/contact";
import { siteConfig } from "@/config/site";
import { ContactLocalTime } from "./ContactLocalTime";

export interface ContactFooterProps {
  timeZone: string;
  locationDisplay: string | null;
}

/**
 * Editorial dark closing strip inside `/contact` (Phase 7.1 Section 03).
 * Uses `<section>` + `<nav>` (never a second `<footer>` landmark, keeping `role="contentinfo"`
 * unique alongside `RootLayout`'s site footer).
 */
export function ContactFooter({ timeZone, locationDisplay }: ContactFooterProps) {
  return (
    <section
      aria-label="Contact edition metadata and navigation"
      data-contact-footer=""
      className="ct-footer-strip"
    >
      <div className="ct-container">
        <div className="ct-footer-grid">
          <div className="ct-footer-meta">
            <div className="inline-flex flex-col gap-1">
              <span className="ct-meta-label">Edition</span>
              <span className="ct-detail-value text-sm sm:text-base">© {siteConfig.name}</span>
            </div>

            {locationDisplay ? (
              <div className="inline-flex flex-col gap-1">
                <span className="ct-meta-label">Based In</span>
                <span className="ct-detail-value text-sm sm:text-base">{locationDisplay}</span>
              </div>
            ) : null}

            <ContactLocalTime timeZone={timeZone} />
          </div>

          <nav aria-label="Explore portfolio routes">
            <p className="ct-meta-label mb-2.5">{contactConfig.footerStrip.exploreHeading}</p>
            <ul role="list" className="ct-footer-links">
              {contactConfig.footerStrip.links.map((item) => (
                <li key={item.href}>
                  <TransitionLink
                    href={item.href}
                    transitionTitle={item.transitionTitle}
                    className="ct-footer-link ds-link-underline"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </TransitionLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
