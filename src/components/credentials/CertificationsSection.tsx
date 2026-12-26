import { Container } from "@/components/layout/Container";
import { credentialsConfig } from "@/config/credentials";
import type { CredentialCategoryId, PublishedCredential } from "@/types/credential";
import { CertificationGalleryClient } from "./CertificationGalleryClient";

export interface CertificationsSectionProps {
  credentials: readonly PublishedCredential[];
  sectionId?: string;
  headingAs?: "h2" | "h3";
  reduced?: boolean;
  initialCategory?: "all" | CredentialCategoryId;
  enableDevViewerStateButtons?: boolean;
}

/**
 * Editorial Certifications & Credentials Section (Prompt 24 Sections 30–42).
 * Cleanly returns null when 0 verified credentials exist so no empty gallery appears publicly.
 */
export function CertificationsSection({
  credentials,
  sectionId = "certifications",
  headingAs = "h2",
  reduced = false,
  initialCategory = "all",
  enableDevViewerStateButtons = false,
}: CertificationsSectionProps) {
  if (!credentialsConfig.credentials.enabled || credentials.length === 0) return null;
  const Heading = headingAs;

  return (
    <section
      id={sectionId}
      data-certifications-section=""
      className="cert-section"
      aria-labelledby={`${sectionId}-heading`}
    >
      <Container>
        <div className="cred-section-header">
          <div className="cred-section-header-copy">
            <p className="cred-eyebrow">
              {credentialsConfig.credentials.eyebrow}
              {credentials.length > 1 ? ` · ${credentials.length}` : ""}
            </p>
            <Heading id={`${sectionId}-heading`} className="cred-section-heading">
              {credentialsConfig.credentials.headline}
            </Heading>
          </div>
          <p className="cred-section-supporting">
            {credentialsConfig.credentials.supportingStatement}
          </p>
        </div>

        <CertificationGalleryClient
          credentials={credentials}
          reduced={reduced}
          initialCategory={initialCategory}
          enableDevViewerStateButtons={enableDevViewerStateButtons}
        />
      </Container>
    </section>
  );
}
