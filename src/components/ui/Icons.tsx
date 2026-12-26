import type { SVGProps } from "react";
import {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Search,
  Share2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface EditorialSvgProps extends SVGProps<SVGSVGElement> {
  size?: number;
  label?: string;
}

function getIconA11yProps(label?: string) {
  if (label) {
    return { role: "img" as const, "aria-label": label };
  }
  return { "aria-hidden": true as const };
}

/**
 * Original minimalist two-line editorial menu icon (inspired by primary reference).
 */
export function TwoLineMenuIcon({ size = 22, label, className, ...props }: EditorialSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
      {...getIconA11yProps(label)}
      {...props}
    >
      <line x1="3" y1="9" x2="21" y2="9" stroke="currentColor" strokeWidth="1.5" />
      <line x1="3" y1="15" x2="21" y2="15" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Original wireframe editorial globe for location hanger & About divider accent.
 */
export function WireframeGlobeIcon({ size = 24, label, className, ...props }: EditorialSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
      {...getIconA11yProps(label)}
      {...props}
    >
      <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.25" />
      <ellipse cx="12" cy="12" rx="4.25" ry="9.25" stroke="currentColor" strokeWidth="1.25" />
      <line x1="2.75" y1="12" x2="21.25" y2="12" stroke="currentColor" strokeWidth="1.25" />
      <path d="M4.5 7.5C7 8.7 17 8.7 19.5 7.5" stroke="currentColor" strokeWidth="1.25" />
      <path d="M4.5 16.5C7 15.3 17 15.3 19.5 16.5" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}

/**
 * Minimal architectural list-view toggle icon for /work controls.
 */
export function ListViewIcon({ size = 18, label, className, ...props }: EditorialSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      className={cn("shrink-0", className)}
      {...getIconA11yProps(label)}
      {...props}
    >
      <line x1="2.5" y1="5" x2="17.5" y2="5" stroke="currentColor" strokeWidth="1.5" />
      <line x1="2.5" y1="10" x2="17.5" y2="10" stroke="currentColor" strokeWidth="1.5" />
      <line x1="2.5" y1="15" x2="17.5" y2="15" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Minimal architectural 2x2 grid-view toggle icon for /work controls.
 */
export function GridViewIcon({ size = 18, label, className, ...props }: EditorialSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      className={cn("shrink-0", className)}
      {...getIconA11yProps(label)}
      {...props}
    >
      <rect x="2.75" y="2.75" width="5.5" height="5.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11.75" y="2.75" width="5.5" height="5.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="2.75" y="11.75" width="5.5" height="5.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="11.75" y="11.75" width="5.5" height="5.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/**
 * Original 1.5px stroke social mark SVGs (lucide-react v1 removed brand icons).
 */
export function GithubSocialIcon({ size = 18, label, className, ...props }: EditorialSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
      {...getIconA11yProps(label)}
      {...props}
    >
      <path
        d="M9 19C4.7 20.4 4.7 16.5 3 16M15 21V17.5C15.1 16.5 14.8 15.5 14 14.8C17.1 14.5 20.5 13.3 20.5 7.8C20.5 6.4 20 5.1 19 4.1C19.4 2.9 19.3 1.6 18.8 0.5C18.8 0.5 17.6 0.2 15 1.9C12.9 1.3 10.6 1.3 8.5 1.9C5.9 0.2 4.7 0.5 4.7 0.5C4.2 1.6 4.1 2.9 4.5 4.1C3.5 5.1 3 6.4 3 7.8C3 13.3 6.4 14.5 9.5 14.8C8.7 15.5 8.4 16.5 8.5 17.5V21"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function LinkedinSocialIcon({ size = 18, label, className, ...props }: EditorialSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
      {...getIconA11yProps(label)}
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="8" y1="11" x2="8" y2="16.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="7.75" r="0.85" fill="currentColor" />
      <path
        d="M12 16.5V11M12 13C12 11.7 13 10.8 14.3 10.8C15.6 10.8 16.5 11.7 16.5 13V16.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function InstagramSocialIcon({ size = 18, label, className, ...props }: EditorialSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
      {...getIconA11yProps(label)}
      {...props}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.25" cy="6.75" r="0.85" fill="currentColor" />
    </svg>
  );
}

export function XSocialIcon({ size = 18, label, className, ...props }: EditorialSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={cn("shrink-0", className)}
      {...getIconA11yProps(label)}
      {...props}
    >
      <path
        d="M4 4L10.9 13.1L4.2 20H6.7L12 14.5L16.3 20H20.5L13.2 10.4L19.4 4H16.9L12.1 9L8.2 4H4Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

export const ICON_STROKE_WIDTH = 1.5;

export {
  ArrowDown,
  ArrowDownLeft,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Check,
  Compass,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Search,
  Share2,
  X,
};
