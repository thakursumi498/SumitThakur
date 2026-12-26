import { ExternalLink, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import type { CertificationEntry } from "@/types/resume";

export interface ResumeCertificationsSectionProps {
  certifications: readonly CertificationEntry[];
}

/**
 * Professional Certifications section (`#certifications`, Section 12).
 *
 * - Consumes strictly verified records from `getPublishedCredentials`.
 * - Cleanly returns `null` when zero verified certifications exist (never fabricates credentials).
 */
export function ResumeCertificationsSection({ certifications }: ResumeCertificationsSectionProps) {
  if (certifications.length === 0) return null;

  return (
    <section
      id="certifications"
      tabIndex={-1}
      aria-labelledby="resume-certifications-heading"
      data-resume-section="certifications"
      className="res-section"
    >
      <div className="res-container">
        <div className="res-section-head">
          <p className="res-eyebrow">Credentials</p>
          <h2 id="resume-certifications-heading" className="res-section-title">
            Certifications
          </h2>
        </div>

        <ol role="list" className="res-cert-list">
          {certifications.map((cert) => (
            <li key={cert.id} data-resume-reveal="" className="res-cert-row">
              <div className="res-cert-dates">
                {cert.validity.issueLabel ? (
                  <p className="res-cert-date">Issued {cert.validity.issueLabel}</p>
                ) : null}
                {cert.validity.expirationLabel ? (
                  <p className="res-cert-expiry">Expires {cert.validity.expirationLabel}</p>
                ) : null}
                <span className="res-tag">{cert.validity.label}</span>
              </div>

              <div className="res-cert-body">
                <h3 className="res-cert-title">{cert.title}</h3>
                <p className="res-cert-issuer">
                  {cert.issuer.name}
                  {cert.verificationLabel ? ` · ${cert.verificationLabel}` : ""}
                </p>
                {cert.description ? <p className="res-cert-summary">{cert.description}</p> : null}

                {cert.credentialUrl ? (
                  <a
                    href={cert.credentialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Verify ${cert.title} credential issued by ${cert.issuer.name}`}
                    className="res-project-action mt-3 inline-flex"
                  >
                    <span>Verify credential</span>
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  </a>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
