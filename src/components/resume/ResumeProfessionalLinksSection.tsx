"use client";

import { useState } from "react";
import {
  ArrowUpRight,
  Check,
  Copy,
  GithubSocialIcon,
  Globe,
  ICON_STROKE_WIDTH,
  InstagramSocialIcon,
  LinkedinSocialIcon,
  Mail,
  XSocialIcon,
} from "@/components/ui/Icons";
import type { ResumeProfessionalLink } from "@/types/resume";

export interface ResumeProfessionalLinksSectionProps {
  links: readonly ResumeProfessionalLink[];
}

function LinkKindIcon({ kind }: { kind: ResumeProfessionalLink["kind"] }) {
  switch (kind) {
    case "github":
      return <GithubSocialIcon size={16} aria-hidden="true" />;
    case "linkedin":
      return <LinkedinSocialIcon size={16} aria-hidden="true" />;
    case "x":
      return <XSocialIcon size={16} aria-hidden="true" />;
    case "instagram":
      return <InstagramSocialIcon size={16} aria-hidden="true" />;
    case "email":
      return (
        <Mail className="h-4 w-4 shrink-0" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      );
    default:
      return (
        <Globe className="h-4 w-4 shrink-0" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
      );
  }
}

/**
 * Verified Professional Links section (`#links`, Section 13).
 *
 * - Strictly renders only validated portfolio, email, social, and live project links.
 * - Unconfigured profiles are cleanly omitted (never guesses usernames or fake URLs).
 */
export function ResumeProfessionalLinksSection({ links }: ResumeProfessionalLinksSectionProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);

  if (links.length === 0) return null;

  const handleCopyEmail = async (emailValue: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(emailValue);
        setCopiedEmail(true);
        window.setTimeout(() => setCopiedEmail(false), 2600);
      }
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <section
      id="links"
      tabIndex={-1}
      aria-labelledby="resume-links-heading"
      data-resume-section="links"
      className="res-section"
    >
      <div className="res-container">
        <div className="res-section-head">
          <p className="res-eyebrow">Verified Channels</p>
          <h2 id="resume-links-heading" className="res-section-title">
            Professional Links
          </h2>
        </div>

        <ul role="list" className="res-links-grid" data-resume-reveal="">
          {links.map((item) => (
            <li key={item.id} className="res-link-card">
              <a
                href={item.href}
                target={item.isExternal ? "_blank" : undefined}
                rel={item.isExternal ? "noopener noreferrer" : undefined}
                className="res-link-card-anchor"
              >
                <span className="res-link-card-icon">
                  <LinkKindIcon kind={item.kind} />
                </span>
                <span className="res-link-card-copy">
                  <span className="res-link-card-label">{item.label}</span>
                  <span className="res-link-card-value">{item.displayValue}</span>
                </span>
                <ArrowUpRight
                  className="res-link-card-arrow h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </a>

              {item.kind === "email" ? (
                <button
                  type="button"
                  onClick={() => handleCopyEmail(item.displayValue)}
                  aria-label={`Copy ${item.displayValue} to clipboard`}
                  data-resume-no-print=""
                  className="res-link-copy-btn"
                >
                  {copiedEmail ? (
                    <Check
                      className="h-3.5 w-3.5 text-[#36B37E]"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy
                      className="h-3.5 w-3.5"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                  )}
                  <span>{copiedEmail ? "Copied" : "Copy"}</span>
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
