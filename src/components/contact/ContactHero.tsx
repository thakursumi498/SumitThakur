import { ArrowDownLeft, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { contactConfig } from "@/config/contact";
import type { ContactPortraitData, VerifiedContactDetails } from "@/types/contact";
import { ContactAvailability } from "./ContactAvailability";
import { ContactPortrait } from "./ContactPortrait";

export interface ContactHeroProps {
  portrait: ContactPortraitData | null;
  details: VerifiedContactDetails;
}

/**
 * Editorial Contact Page Hero (Phase 7.1 Sections 05–06).
 * Oversized balanced two-line headline paired with circular editorial portrait,
 * concise supporting copy, subtle directional arrow, and verified availability indicator.
 */
export function ContactHero({ portrait, details }: ContactHeroProps) {
  return (
    <section aria-labelledby="contact-hero-heading" data-contact-hero="" className="ct-hero">
      <div className="ct-container">
        <div className="ct-hero-grid">
          <div>
            <p data-ct-hero-eyebrow="" className="ct-eyebrow">
              {contactConfig.hero.eyebrow}
            </p>

            <div className="ct-hero-title-cluster">
              {portrait ? (
                <div data-ct-hero-portrait="">
                  <ContactPortrait portrait={portrait} decorative />
                </div>
              ) : null}

              <h1 id="contact-hero-heading" className="ct-hero-heading">
                {contactConfig.hero.headlineLines.map((line) => (
                  <span key={line} className="ct-hero-line-mask">
                    <span data-ct-hero-line="" className="ct-hero-line">
                      {line}
                    </span>
                  </span>
                ))}
              </h1>
            </div>

            <p data-ct-hero-supporting="" className="ct-hero-supporting">
              {contactConfig.hero.supportingCopy}
            </p>
          </div>

          <div data-ct-hero-aside="" className="ct-hero-aside">
            <ContactAvailability
              status={details.availabilityStatus}
              label={details.availabilityLabel}
            />
            <span className="ct-hero-arrow" aria-hidden="true">
              <ArrowDownLeft className="h-6 w-6 sm:h-7 sm:w-7" strokeWidth={ICON_STROKE_WIDTH} />
            </span>
          </div>
        </div>

        <div data-ct-divider="" className="ct-hero-divider" aria-hidden="true" />
      </div>
    </section>
  );
}
