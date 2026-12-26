export type NavigationState =
  "closed" | "opening" | "open" | "closing" | "navigating" | "interrupted";

export type NavigationAppearance = "dark" | "light" | "grey-hero";

export type NavigationRouteId =
  | "home"
  | "work"
  | "about"
  | "experience"
  | "skills"
  | "services"
  | "contact"
  | "resume"
  | "playground"
  | "design-system"
  | "unknown";

export interface NavigationContextValue {
  /** Predictable navigation overlay state machine */
  state: NavigationState;
  /** True when overlay is opening, open, or actively transitioning out to a route */
  isOpen: boolean;
  /** True while an open/close/navigate animation is running */
  isBusy: boolean;
  /** Normalized active route identifier (e.g. "/work/staffsphere" -> "work") */
  activeRouteId: NavigationRouteId;
  /** Destination href when navigating from the overlay */
  pendingHref: string | null;
  /** Contextual header appearance for current route/section */
  appearance: NavigationAppearance;
  /** True when floating circular desktop menu trigger should be shown */
  isFloatingVisible: boolean;
  /** DOM id of the accessible navigation dialog */
  controlsId: string;
  /** Open the navigation overlay */
  openMenu: (triggerEl?: HTMLElement | null) => void;
  /** Close the navigation overlay */
  closeMenu: (options?: { restoreFocus?: boolean; immediate?: boolean }) => void;
  /** Toggle open/close safely (handles mid-animation interruptions) */
  toggleMenu: (triggerEl?: HTMLElement | null) => void;
  /** Navigate to an internal destination from the overlay with transition & lock handoff */
  navigateTo: (href: string) => void;
  /** Explicit page/section appearance override (cleaned up on unmount) */
  setAppearanceOverride: (appearance: NavigationAppearance | null) => void;
  /** Force floating menu visible in dev playgrounds */
  forceFloatingVisible: boolean;
  setForceFloatingVisible: (force: boolean) => void;
}
