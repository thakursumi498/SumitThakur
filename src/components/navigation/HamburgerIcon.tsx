import { cn } from "@/lib/utils";

export interface HamburgerIconProps {
  isOpen: boolean;
  className?: string;
}

/**
 * Minimal original 2-line hamburger icon morphing smoothly into a centered close icon
 * via pure 2D rotation and vertical translation (zero 3D transforms, zero bounce).
 */
export function HamburgerIcon({ isOpen, className }: HamburgerIconProps) {
  return (
    <span
      aria-hidden="true"
      data-open={isOpen ? "true" : "false"}
      className={cn("nav-hamburger", className)}
    >
      <span className="nav-hamburger-line nav-hamburger-line-top" />
      <span className="nav-hamburger-line nav-hamburger-line-bottom" />
    </span>
  );
}
