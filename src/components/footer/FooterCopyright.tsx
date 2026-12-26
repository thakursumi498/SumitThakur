import { TransitionLink } from "@/components/transitions";
import { formatFooterCopyright } from "@/lib/footer/selectors";

export interface FooterCopyrightProps {
  year: number;
  ownerName: string;
  creditText?: string;
}

/**
 * Dynamic, hydration-safe copyright, factual authorship credit, and subtle Privacy Policy link
 * (Phase 7.5 Section 14, Phase 10.1 Section 38).
 */
export function FooterCopyright({ year, ownerName, creditText }: FooterCopyrightProps) {
  return (
    <div data-footer-copyright="" className="gf-copyright">
      <p className="gf-copyright-line">{formatFooterCopyright(year, ownerName)}</p>
      {creditText ? <p className="gf-copyright-credit">{creditText}</p> : null}
      <TransitionLink
        href="/privacy"
        transitionTitle="Privacy Policy"
        className="gf-privacy-link ds-link-underline"
      >
        Privacy
      </TransitionLink>
    </div>
  );
}
