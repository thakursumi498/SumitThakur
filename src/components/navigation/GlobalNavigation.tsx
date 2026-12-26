"use client";

import { DesktopHeader } from "./DesktopHeader";
import { FloatingMenuButton } from "./FloatingMenuButton";
import { MobileHeader } from "./MobileHeader";
import { NavigationOverlay } from "./NavigationOverlay";

/**
 * Persistent global navigation shell composed across all Next.js App Router pages.
 * Coordinates three unified navigation surfaces backed by one NavigationProvider state machine:
 * 1. Minimal editorial DesktopHeader (`>= 768px`)
 * 2. Minimal MobileHeader (`< 768px`)
 * 3. Floating circular magnetic FloatingMenuButton + Curved SVG NavigationOverlay
 */
export function GlobalNavigation() {
  return (
    <>
      <DesktopHeader />
      <MobileHeader />
      <FloatingMenuButton />
      <NavigationOverlay />
    </>
  );
}
