# Work experience audit

11 December 2026. Production checks used a local `next build` and `next start` on Next.js 16.5.1. Image, video and editorial examples used the gated development playground. The [completion report](./PHASE_04_COMPLETION_REPORT.md) records the release gate and performance measurements.

## Homepage and archive

The homepage shows StaffSphere, Relay, Property25 and AI Voice Calling Agent in its selected order. Each destination, category and available purpose copy matches the registry. Desktop pointer testing exercised the shared floating matte and View cursor. A touch journey opened StaffSphere, moved to Relay and returned to Work under reduced motion. The previous regression run also exercised the preloader, hero, portrait/parallax, marquee pause and resume, globe, introduction and the global navigation drawer.

The archive retains its large left-aligned heading, white surface, grouped pill filters and hairline list. The grid uses two columns on desktop and a single column on narrow viewports. Current cards use registry-sourced color and copy in their matte frames. Desktop view buttons have clearance from the floating menu. [Archive baseline](./verification/prompt-20/baseline-work-desktop.png), [desktop list](./verification/prompt-20/archive-desktop.png), [filtered grid](./verification/prompt-20/archive-grid-desktop.png), [mobile archive](./verification/prompt-20/archive-mobile.png)

| Archive scenario     | Result                                                                                                                                                                                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Category counts      | All 6, Full-Stack 3, AI & Automation 2, Web Development 3, Digital Products 4. Keyboard category activation matched visible rows and destinations. Categories overlap and one category is selected at a time.                           |
| List and grid        | Button state and URL synchronized. Category changes push a history entry. View switches replace the current URL. Browser Back and Forward rehydrate the matching controls.                                                              |
| Direct/invalid query | `?category=ai-automation&view=grid` renders the two matching cases. Unrecognized category and view values fall back to All and the default or saved view.                                                                               |
| Case study return    | Relay opened from the filtered grid. Next went to Property25, Previous returned to Relay, and All work restored the original category, grid and scroll position in Chrome. Browser history restored the archive position independently. |
| Empty state          | Public categories all have matches. The development example exposes the empty message and reset control, returning to the six rows.                                                                                                     |
| Rendering            | Ten viewport widths from 320 to 2560 px had no horizontal document overflow. The mobile layout keeps the single-column results and allows normal touch browsing.                                                                        |

## Published case studies

Each route has one project-named H1, an identity-based overview, the appropriate category and a text-led cover with its configured portfolio tint. The six long and short titles wrap in both the hero and the ending. The new ending shares typography and spacing across cases, while the tint and label derive from the registry. Approved external actions, screenshots, videos and full story sections are pending. [Project readiness matrix](./PROJECT_READINESS_MATRIX.md)

| Case                   | Editorial and routing check                                 | Text SEO and schema                                                   |
| ---------------------- | ----------------------------------------------------------- | --------------------------------------------------------------------- |
| StaffSphere            | Enterprise SaaS, text-led overview, next Relay              | Unique title, matching descriptions, canonical, `WebApplication`      |
| Relay                  | AI & Automation, text-led overview, next Property25         | Unique title, matching descriptions, canonical, `WebApplication`      |
| Property25             | Marketplace, text-led overview, long next title wraps       | Unique title, matching descriptions, canonical, `WebApplication`      |
| AI Voice Calling Agent | Conversational AI, long hero, next Portmic                  | Unique title, matching descriptions, canonical, `SoftwareApplication` |
| Portmic                | Service Platform, text-led overview, next Oops We Did It    | Unique title, matching descriptions, canonical, `WebApplication`      |
| Oops We Did It         | Digital Brand, text-led overview, wraps next to StaffSphere | Unique title, matching descriptions, canonical, `CreativeWork`        |

The sitemap contains all six routes. Unknown and development-only project slugs, and the production design-system route, return HTTP 404 with `noindex`. The robots policy disallows the playground and API. Project JSON-LD identifies the approved title and purpose and omits unverified attribution and ratings. Project-specific social imagery is pending, and the deployment hostname still needs to be set for production canonicals and sitemap URLs.

## Assets, motion and accessibility

All six project asset folders contain only placeholders for version control. Registry thumbnail, preview, cover, screenshots and videos are empty. Product alt text, captions, raster dimensions, mobile screenshot authenticity, video posters and disclosure approval remain pending. Text-led public pages avoid broken asset requests. A development-only abstract SVG exercises independent expansion, clipped reveal, bounded parallax and hover transforms. The older media and storytelling specimens supply device frames, gallery, viewer, video, feature tabs, technology, diagrams, workflow, timelines and results for regression checks. [Project media system](./PROJECT_MEDIA_SYSTEM.md), [Prompt 19 storytelling report](./PROMPT_19_REPORT.md)

The homepage and archive use the established View cursor, GSAP Flip and magnetic primitives. The ending uses a Next label on the same cursor, with separate transforms for the heading, arrow, stage and image. One GSAP curtain covers the route and one Lenis instance coordinates scroll. The media reveal now defers trigger disposal until its timeline finishes. This corrects the deep-link initialization failure found when the development page starts below multiple one-time media triggers.

Manual and browser-driven checks covered semantic headings and links, visible focus, keyboard filters and view controls, gallery and viewer focus, feature tabs, the diagram text view, native disclosures, reduced motion, touch navigation and native link activation. Axe targeted the public case study at desktop and mobile widths, the development preview and Work's `main` landmark. The regression fixture's decorative mobile diagram contrast was marked for manual review by axe in the storytelling scan. Native assistive technology and all-device certification remain open.

## Journey evidence

| Visitor path                                              | Evidence                                                                                                                 |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Homepage → Selected Work → next project → All work        | Production desktop hover and end-to-end navigation.                                                                      |
| Filtered Work → project → previous project → Work         | Production acceptance and archive position checks.                                                                       |
| Direct case entry → media and editorial depth → next case | Direct published routes and separate development media/technical paths. Public case-study content remains partial.       |
| Touch homepage → case → next → All work                   | 390 px Chromium touch emulation with reduced motion. Gallery and viewer exercised in the development media fixture.      |
| Keyboard → Work → case → history                          | Keyboard activation and heading focus, browser Back/Forward, plus disclosures and diagrams in the storytelling specimen. |
| Reduced motion → archive → case → next                    | Direct route dispatch, stable static media and controls, plus live preference change during a curtain.                   |

[Navigation edge cases, browser coverage and cleanup](./PHASE_04_COMPLETION_REPORT.md)
