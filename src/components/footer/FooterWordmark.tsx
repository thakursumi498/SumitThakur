import { cn } from "@/lib/utils";

export interface FooterWordmarkProps {
  text: string;
  className?: string;
}

/**
 * Restrained oversized editorial baseline wordmark (`SUMIT THAKUR`, Section 15).
 * Rendered as a strictly decorative inline SVG (`aria-hidden="true"`, `role="presentation"`)
 * so fluid viewport scaling never clips or triggers text-contrast flags on ornamental ink.
 */
export function FooterWordmark({ text, className }: FooterWordmarkProps) {
  return (
    <div data-footer-wordmark="" aria-hidden="true" className={cn("gf-wordmark-wrap", className)}>
      <div className="gf-container">
        <svg
          viewBox="0 0 1200 138"
          role="presentation"
          aria-hidden="true"
          focusable="false"
          className="gf-wordmark-svg"
        >
          <text
            x="600"
            y="118"
            textAnchor="middle"
            fill="currentColor"
            className="gf-wordmark-svg-text"
          >
            {text}
          </text>
        </svg>
      </div>
    </div>
  );
}
