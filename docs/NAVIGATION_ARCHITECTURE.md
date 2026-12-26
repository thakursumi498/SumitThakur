# Global Navigation Architecture (Prompt 10)

This document defines the production global navigation architecture for **Sumit Thakur's** personal portfolio, inspired by the restrained editorial navigation rhythm of `https://dennissnellenberg.com/` and built cleanly on Next.js App Router, GSAP 3.15, Lenis 1.3.30, and our Prompt 09 pointer interaction system.

---

## 1. Unified Three-Surface Architecture

All navigation surfaces share **one centralized configuration** (`src/config/navigation.ts`), **one state machine** (`NavigationProvider`), and **one persistent root shell** (`GlobalNavigation` mounted in `src/app/layout.tsx`):

1. **Minimal Editorial Desktop Header (`DesktopHeader`, `>= 768px`)**
   - Transparent top bar (`position: absolute`, zero SaaS card borders, zero glassmorphism blur).
   - Left: `BrandSignature` (`© Code by Sumit` -> masked hover transition to `© Sumit Thakur` via `TransitionLink` with subtle magnetic pull).
   - Right: strictly three editorial links — `Work`, `About`, `Contact` — using `NavigationLink` (`Magnetic preset="subtle"` + centered circular `ActiveRouteIndicator` + `aria-current="page"`).
   - Contextual surface contrast via `ROUTE_NAVIGATION_APPEARANCE` (`"dark" | "light" | "grey-hero"`) and `useNavigationAppearance()`.

2. **Minimal Mobile Header (`MobileHeader`, `< 768px`)**
   - Left: `© Code by Sumit` (hover swap disabled on touch).
   - Right: circular `48px` dark hamburger trigger (`data-mobile-menu-trigger=""`) aligned inside top section padding.

3. **Floating Circular Magnetic Menu & Full-Height Curved Drawer (`FloatingMenuButton` + `NavigationOverlay`)**
   - Fixed top-right circular trigger (`#1C1D20` resting with hairline border, `#455CE9` hover fill & open state, `#FFFFFF` 2-line `HamburgerIcon` morphing cleanly into `×`).
   - Responsive sizing: `56px` mobile -> `68px` tablet (`md`) -> `82px` desktop (`lg`) -> `92px` widescreen (`2xl`).
   - Appears via GSAP (`scale: 0.6 -> 1`, `autoAlpha: 0 -> 1`, `y: -10 -> 0`) once scroll crosses `140px`, hides cleanly below `95px` (45px hysteresis band prevents flickering).
   - Removed cleanly from keyboard focus and accessibility tree when hidden (`buttonRef.current.blur()` before `anchor.inert = true`, preventing Chrome `aria-hidden` focus warnings).
   - Stays anchored above the open drawer (`z-index: 72` over `.nav-overlay-shell` `z-index: 70`) to morph smoothly into the close control.

---

## 2. Deterministic 6-State Lifecycle Machine (`NavigationProvider`)

```
closed -> opening -> open -> closing -> closed
                  \-> interrupted -> closing -> closed
           open -> navigating -> (TransitionProvider + route commit) -> closed
```

- **Scroll Lock Ownership**: Acquires transient token `"navigation-menu"` (`persistAcrossRouteChange: false`) on open, releases cleanly on close, unmount, route change, or `popstate`.
- **Page Transition Handoff**: Clicking a new route inside `NavigationPanel` enters `"navigating"`, triggers `TransitionProvider.navigate(href)` (acquiring `"page-transition"`), and releases `"navigation-menu"` so overlapping locks never stick. Clicking the already-active route simply closes the drawer cleanly without a redundant route reload.
- **Browser Back/Forward (`popstate`) Resilience**: Both `NavigationProvider` and `SmoothScrollProvider` listen directly to `window.popstate` so transient overlay scroll locks (`html { overflow: hidden }`) and `[data-nav-page-content].inert` clear synchronously before Next.js commits the destination route, preserving pixel-accurate Back/Forward scroll restoration even when navigating history while the drawer is open.
- **Bounded Fail-Safes**: Opening (`1500ms`) and closing (`1200ms`) timers guarantee the overlay and scroll lock can never stall on interrupted animations or slow navigations.

---

## 3. Curved SVG Panel & GSAP Timeline (`navigationTimeline.ts`)

- **Geometry (`NavigationCurve` + `buildNavigationSideCurvePath`)**: Normalized `0..100` SVG `viewBox` (`preserveAspectRatio="none"`) attached to the left edge of `.nav-panel-frame` with a `1px` overlap (`right: calc(100% - 1px)`) to eliminate fractional-DPR hairline seams.
- **Panel Widths**: `100vw` on mobile (`< 768px`), `min(62vw, 33rem)` on tablet (`768px–1023px`), `min(45vw, 36rem)` on desktop (`>= 1024px`). Short laptop viewports (`min-width: 48rem` and `max-height: 50rem`) automatically tighten vertical padding and drawer typography so all 6 primary routes, `Resume ↗`, and bottom metadata fit above `720px` while retaining internal `[data-lenis-prevent]` scrolling for landscape phones (`844×390`).
- **Single Coordinated Timeline**:
  - `createNavigationOpenTimeline()`: Synchronizes backdrop fade (`0.42s`), panel slide (`0.78s power4.inOut`), curved SVG edge flattening (`96 -> 0` desktop / `48 -> 0` simplified), eyebrow + hairline dividers, staggered oversized links (`0.052s` stagger), and secondary `Resume` + `NavigationSocials`. Supports `fromCurrent: true` so rapid open/close interruptions reverse smoothly without snapping.
  - `createNavigationCloseTimeline()`: Reverses links cleanly (`from: "end"`), re-curves the left boundary outward, slides panel off-screen, and clears backdrop (`0.56s`).
  - **Reduced Motion**: Instantly switches to a crisp `0.16s` opacity fade with flat edge (`depth = 0`) and instant dismissal on close.

---

## 4. Route Matching, Active State & Verified Metadata

- **Centralized Helpers (`src/lib/animations/navigation.ts`)**: `resolveActiveRouteId`, `isRouteHrefActive`, `isSameRouteDestination`, and `resolveRouteNavigationAppearance`.
- **Nested Route Awareness**: `/work/staffsphere` (and all `/work/[slug]` routes) cleanly activate `Work` in both `DesktopHeader` and `NavigationPanel` with `aria-current="page"`.
- **Drawer Hierarchy**:
  - Primary oversized links: `Home`, `Work`, `About`, `Experience`, `Services`, `Contact`.
  - Secondary subordinate link: `Resume ↗`.
  - Bottom metadata (`NavigationSocials`): Reads strictly from `siteConfig.socials` and `siteConfig.contact.email`. Only profiles with `status: "verified"` and a non-null `href` render. While social profiles remain editable drafts, `NavigationSocials` cleanly displays verified `Location` (`Delhi NCR, India`) and `Focus` (`Software Engineer & Creative Developer`) in a left-aligned 2-column grid with zero fabricated handles or dead links.

---

## 5. Accessibility & Modal Containment

- **Dialog Landmark**: `NavigationPanel` exposes `role="dialog"`, `aria-modal="true"`, `aria-label="Site navigation"`, and `id="global-navigation-dialog"` linked from triggers via `aria-controls` + `aria-expanded`.
- **Background Inertness**: While open, `NavigationOverlay` applies native `inert = true` and `aria-hidden="true"` to `[data-nav-page-content]`, `[data-nav-header]`, and `[data-skip-link]`, restoring prior attributes cleanly on unmount.
- **Keyboard & Screen Reader Parity**:
  - Focus moves automatically into the active (or first) drawer link upon opening.
  - `Tab` / `Shift+Tab` traps cleanly across `[FloatingMenuButton, ...panelFocusables]` with wrap-around and zero duplicate close stops.
  - A visually hidden `tabIndex={-1}` `Close navigation` button inside `role="dialog"` ensures VoiceOver/NVDA virtual cursors also find the close action directly inside the `aria-modal="true"` landmark.
  - `Escape` or backdrop click dismisses the drawer and restores focus to the originating trigger element.

---

## 6. Hooks & File Inventory

- **Types & Config**: `src/types/navigation.ts`, `src/config/navigation.ts`
- **Animation & Helpers**: `src/lib/animations/navigation.ts`, `src/lib/animations/navigationTimeline.ts`, `src/styles/navigation.css`
- **Components**: `src/components/navigation/{NavigationProvider,GlobalNavigation,DesktopHeader,MobileHeader,FloatingMenuButton,HamburgerIcon,ActiveRouteIndicator,BrandSignature,NavigationLink,NavigationOverlay,NavigationPanel,NavigationBackdrop,NavigationCurve,NavigationSocials}.tsx`
- **Hooks**: `useNavigation`, `useNavigationVisibility`, `useActiveRoute`, `useNavigationAppearance`
- **Dev Playground**: Section 29 (`src/app/design-system/NavigationPlayground.tsx`, dev-only; `/design-system` returns HTTP `404` in production).
