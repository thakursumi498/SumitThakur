# Next Project experience

The end of a case study continues into a charcoal editorial section. The reader sees the next project's name, category and position in the published sequence. An oversized DM Sans heading and a circular diagonal arrow identify the primary link. The divider marks the end of the current story, with Previous project and All work underneath.

## Composition and interaction

| Element           | Behavior                                                                                                                                                                                                                  |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Heading           | One real heading inside the primary anchor. Fluid sizing, a bounded line length and natural wrapping keep long names readable. The heading uses the existing GSAP masked line reveal at 0.9 s in the full-motion profile. |
| Sequence marker   | The visible `02 / 06` format describes the destination. Assistive technology receives the direction and a plain-language position alongside the link text.                                                                |
| Primary action    | Title, category, diagonal arrow and optional preview share one native link. The arrow uses the common Magnetic primitive with a 16 px maximum pointer offset. Keyboard users get a visible outline around the action.     |
| Divider and hover | The divider draws once from the left. Fine-pointer hover lifts the title, moves the diagonal arrow, changes the divider color and slightly scales the image. The shared cursor displays `Next`.                           |
| Secondary actions | Previous project shows the verified title. All work restores the last archive category, view and scroll for this browsing path when available.                                                                            |

## Preview selection and motion

`getNextProjectMedia()` reads the next published project's registered thumbnail, then its cover. It checks the source, positive intrinsic dimensions and alt text. Asset approval remains part of the registry content process. The image uses the shared media frame and Next Image with a responsive `sizes` hint. The preview is lazy loaded and its caption, when supplied, sits below the link.

The 16:10 outer stage reserves space in flow and stays within the editorial container, up to 84 rem. An inner wrapper expands from 0.62 to 1 on fine pointers at widths of 1024 px and above. ScrollTrigger measures the stable stage from `top 98%` to `top 32%` and scrubs with 0.8 s smoothing. The media frame clips the reveal depth and the small hover zoom. The existing frame can apply up to 35 px of parallax to a centered, cover-fit image. Inline focal positions and contain-fit images retain their authored framing.

Mobile and touch layouts show a stable preview at full scale. Reduced motion shows the complete text and image immediately and skips pointer treatments and the route curtain. With no registered preview the section keeps the title, category, divider and actions, with no reserved image space. With a single published case study, All work remains available.

The six public endings currently use the text-led layout. The development-only [navigation fixture](../src/app/design-system/ProjectNavigationPlayground.tsx) exercises the media, static, long-title and single-project layouts with an explicitly labeled abstract image. See the [media inventory](./PROJECT_MEDIA_SYSTEM.md) and [verification report](./PHASE_04_COMPLETION_REPORT.md).
