# Device Mockup System (Prompt 18)

Pure CSS frames (`src/styles/device-mockups.css`) scaled with **container query units** (`cqw`) — no Three.js, no logos, no fake OS UI, no gradients. Frames are decorative; the verified screenshot is the content.

| Component             | Anatomy / notes                                                                                                                                                                                                             |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LaptopMockup`        | lid (bezel + decorative camera) → screen → hinge → base with thumb-notch. Colours `silver · space-grey · charcoal · light`. Optional slight `perspective`. Screen ratio derived from the real screenshot (clamped 1.4–1.9). |
| `BrowserMockup`       | decorative dots toolbar (aria-hidden); optional **verified** `domainLabel` only (no fake address/security UI). Light or dark chrome.                                                                                        |
| `PhoneMockup`         | thin bezel, 14cqw radius, neutral island, genuine portrait screenshot.                                                                                                                                                      |
| `PhoneShowcase`       | `single · pair · trio · asymmetric`; desktop horizontal with restrained offsets (≤2.5rem); mobile → native horizontal scroll-snap row (`role=group`, `tabindex=0`). Max 3 distinct screens.                                 |
| `TabletMockup`        | portrait / landscape; only when a genuine tablet capture exists.                                                                                                                                                            |
| `MultiDeviceShowcase` | `laptop-phone · browser-phone · tablet-phone · laptop-tablet-phone · dual-desktop`; companions overlap the lower edge on wide containers and **stack in flow below 42rem** (`@container`).                                  |

Entrance uses the global `Reveal` (slide-up 48–64px, 0.95s, phone stagger 0.12s) — one-shot, no continuous rotation or bounce. Validation rejects desktop captures (`w/h > 0.9`) in phone frames and duplicated phone screens.
