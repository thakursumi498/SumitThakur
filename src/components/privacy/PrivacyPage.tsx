import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { analyticsConfig } from "@/config/analytics";
import { siteConfig } from "@/config/site";
import { AnalyticsPreferenceControl } from "./AnalyticsPreferenceControl";

const POLICY_LAST_UPDATED = "December 20, 2026";

export interface PrivacyPageProps {
  verifiedEmail: string | null;
}

/**
 * Editorial Privacy Policy Page (`/privacy`, Phase 10.1 Section 34).
 *
 * Truthfully reflects actual implemented processing, storage keys, third-party processors,
 * and telemetry configuration without making unsupported legal compliance certifications.
 */
export function PrivacyPage({ verifiedEmail }: PrivacyPageProps) {
  return (
    <article data-surface="light" data-privacy-page="" className="priv-page">
      <section className="priv-hero" aria-labelledby="privacy-heading">
        <div className="priv-container">
          <p className="priv-eyebrow">Privacy & Data Transparency</p>
          <h1 id="privacy-heading" className="priv-heading">
            Privacy Policy.
          </h1>
          <p className="priv-lead">
            A plain-language overview of what information this personal portfolio handles, why it is
            processed, and how your browser storage is used.
          </p>
          <p className="priv-meta">Last updated: {POLICY_LAST_UPDATED}</p>
          <div className="priv-rule" aria-hidden="true" />
        </div>
      </section>

      <div className="priv-container priv-body">
        <section className="priv-section" aria-labelledby="priv-owner">
          <h2 id="priv-owner" className="priv-section-title">
            1. Website Owner
          </h2>
          <p className="priv-copy">
            This personal portfolio is operated by <strong>{siteConfig.name}</strong> (
            {siteConfig.primaryRole}, based in {siteConfig.location.display}). It is a static and
            server-rendered informational website with no user accounts, login system, or
            advertising trackers.
          </p>
        </section>

        <section className="priv-section" aria-labelledby="priv-contact">
          <h2 id="priv-contact" className="priv-section-title">
            2. Contact Inquiry Information & Purpose
          </h2>
          <p className="priv-copy">
            When you voluntarily submit the form on the{" "}
            <TransitionLink href="/contact" className="priv-link">
              Contact page
            </TransitionLink>
            , only the fields you enter — such as your name, email address, inquiry category,
            optional organization or role details, optional links, and message — are sent to{" "}
            <code>POST /api/contact</code>.
          </p>
          <p className="priv-copy">
            This information is used solely to evaluate and respond to your professional inquiry.
            You are never automatically subscribed to newsletters or marketing communications, and
            submitted details are never sold or shared with advertisers.
          </p>
        </section>

        <section className="priv-section" aria-labelledby="priv-processors">
          <h2 id="priv-processors" className="priv-section-title">
            3. Transactional Email & Abuse Prevention Services
          </h2>
          <ul className="priv-list">
            <li>
              <strong>Transactional Email (Resend):</strong> When live email delivery is configured
              on production, validated inquiry messages are dispatched via Resend to the website
              owner&apos;s inbox. Email delivery is disabled by default on preview deployments.
            </li>
            <li>
              <strong>Rate Limiting & Deduplication (Upstash Redis, optional):</strong> To prevent
              spam and automated abuse, the server derives a short, one-way HMAC-SHA256 hash of the
              request&apos;s network identifier using a server-only salt. Raw IP addresses are never
              stored in rate-limit keys or application logs, and counters expire automatically
              (1-minute and 1-hour rate-limit windows; 15-minute idempotency keys and 45-second
              in-progress locks).
            </li>
            <li>
              <strong>Bot Verification (Cloudflare Turnstile, optional):</strong> Inactive by
              default. If enabled in production, Turnstile verifies human interaction before form
              acceptance.
            </li>
          </ul>
        </section>

        <section className="priv-section" aria-labelledby="priv-analytics">
          <h2 id="priv-analytics" className="priv-section-title">
            4. Analytics, Performance Telemetry & Error Monitoring
          </h2>
          <ul className="priv-list">
            <li>
              <strong>Aggregate Web Analytics (Vercel Web Analytics):</strong> Currently{" "}
              <strong>{analyticsConfig.analyticsEnabled ? "enabled" : "disabled"}</strong> on this
              deployment. When enabled in production, only cookieless aggregate page views and
              sanitized interaction metadata (such as project slug or inquiry category) are
              collected — never names, email addresses, message bodies, or query parameters.
            </li>
            <li>
              <strong>Performance Telemetry (Vercel Speed Insights):</strong> Currently{" "}
              <strong>{analyticsConfig.speedInsightsEnabled ? "enabled" : "disabled"}</strong> on
              this deployment. When enabled, measures real-user Core Web Vitals (LCP, INP, CLS).
            </li>
            <li>
              <strong>Error Monitoring & Operational Logs:</strong> No third-party session replay or
              keystroke recording SDK is active. Server logs for contact submissions record only
              sanitized operational metadata (request ID, inquiry category, status code, duration)
              and never record visitor email addresses or message contents.
            </li>
          </ul>

          <AnalyticsPreferenceControl
            anyTelemetryEnabled={
              analyticsConfig.analyticsEnabled || analyticsConfig.speedInsightsEnabled
            }
          />
        </section>

        <section className="priv-section" aria-labelledby="priv-storage">
          <h2 id="priv-storage" className="priv-section-title">
            5. Browser Storage & Cookies
          </h2>
          <p className="priv-copy">
            This portfolio sets <strong>zero first-party tracking or advertising cookies</strong>.
            It uses strictly functional browser storage keys locally on your device:
          </p>
          <div className="priv-table-wrap">
            <table className="priv-table">
              <thead>
                <tr>
                  <th scope="col">Key</th>
                  <th scope="col">Storage</th>
                  <th scope="col">Category</th>
                  <th scope="col">Purpose</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>sumit-portfolio:preloader:v1</code>
                  </td>
                  <td>sessionStorage</td>
                  <td>Essential UI</td>
                  <td>Prevents replaying the intro preloader during the same browser session.</td>
                </tr>
                <tr>
                  <td>
                    <code>st-motion-preference</code>
                  </td>
                  <td>localStorage</td>
                  <td>Accessibility</td>
                  <td>Remembers if you manually enabled reduced motion.</td>
                </tr>
                <tr>
                  <td>
                    <code>st-work-view-preference</code>
                  </td>
                  <td>localStorage</td>
                  <td>UI Preference</td>
                  <td>Remembers List vs. Grid layout selection on the Work archive.</td>
                </tr>
                <tr>
                  <td>
                    <code>st-analytics-opt-out</code>
                  </td>
                  <td>localStorage</td>
                  <td>Privacy Choice</td>
                  <td>Saved only if you opt out of optional aggregate analytics above.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="priv-section" aria-labelledby="priv-external">
          <h2 id="priv-external" className="priv-section-title">
            6. External Links & Data Retention
          </h2>
          <p className="priv-copy">
            Pages may link to external profiles or project websites (such as GitHub or LinkedIn once
            published). External destinations operate under their own privacy policies and security
            practices.
          </p>
          <p className="priv-copy">
            Contact inquiries delivered by email are retained only as long as reasonably necessary
            to communicate regarding your request or maintain professional correspondence.
            Third-party infrastructure providers (hosting, email delivery, optional Redis) process
            operational data according to their respective service terms and retention schedules.
          </p>
        </section>

        <section className="priv-section" aria-labelledby="priv-contact-method">
          <h2 id="priv-contact-method" className="priv-section-title">
            7. Privacy Questions & Deletion Requests
          </h2>
          <p className="priv-copy">
            If you submitted a contact inquiry and would like it updated or removed from
            correspondence records, or if you have questions about this policy, please reach out
            through the{" "}
            <TransitionLink href="/contact" className="priv-link">
              Contact page
            </TransitionLink>
            {verifiedEmail ? (
              <>
                {" "}
                or email{" "}
                <a href={`mailto:${verifiedEmail}`} className="priv-link">
                  {verifiedEmail}
                </a>
              </>
            ) : null}
            .
          </p>
          <p className="priv-notice">
            Note: This policy documents the technical behavior of this portfolio accurately as
            built. Jurisdiction-specific legal language (such as GDPR, India DPDP Act, or CCPA
            disclosures) should be reviewed by the website owner prior to public launch.
          </p>
          <div className="priv-back-row">
            <TransitionLink href="/contact" className="priv-cta-link">
              <span>Go to Contact</span>
              <ArrowUpRight
                className="h-4 w-4"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </TransitionLink>
          </div>
        </section>
      </div>
    </article>
  );
}
