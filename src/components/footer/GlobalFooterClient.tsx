"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { CommandPaletteTrigger, MotionPreference } from "@/components/interactions";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { footerConfig } from "@/config/footer";
import { ensureGsapRegistered, gsap, MOTION_TOKENS, useGSAP } from "@/lib/animations";
import { resolveFooterVariant } from "@/lib/footer/selectors";
import type { GlobalFooterData } from "@/types/footer";
import { BackToTopButton } from "./BackToTopButton";
import { FooterContactCTA } from "./FooterContactCTA";
import { FooterContactLinks } from "./FooterContactLinks";
import { FooterCopyright } from "./FooterCopyright";
import { FooterLocalTime } from "./FooterLocalTime";
import { FooterNavigation } from "./FooterNavigation";
import { FooterSocialLinks } from "./FooterSocialLinks";
import { FooterWordmark } from "./FooterWordmark";

export interface GlobalFooterClientProps {
  data: GlobalFooterData;
}

/**
 * Route-aware Global Footer client orchestrator (Phase 7.5).
 *
 * - Resolves the active route variant cleanly from `usePathname()` so pages never display
 *   redundant full-screen CTAs beneath their own closing sections or contact form.
 * - Runs restrained GSAP ScrollTrigger entrance choreography for cinematic footer variants,
 *   cleaning up automatically on route change (`revertOnUpdate: true`) and skipping entirely
 *   under `prefers-reduced-motion`.
 */
export function GlobalFooterClient({ data }: GlobalFooterClientProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const pathname = usePathname() || "/";
  const variant = resolveFooterVariant(pathname);
  const { isReducedMotion, motionProfile } = useAnimationContext();

  const shouldAnimate =
    variant.mode === "cinematic" && !isReducedMotion && motionProfile !== "reduced";

  useGSAP(
    () => {
      const footer = footerRef.current;
      if (!footer || !shouldAnimate) return;

      ensureGsapRegistered();

      const lines = footer.querySelectorAll<HTMLElement>("[data-gf-headline-line]");
      const portrait = footer.querySelector<HTMLElement>("[data-footer-portrait]");
      const divider = footer.querySelector<HTMLElement>("[data-gf-divider]");
      const button = footer.querySelector<HTMLElement>("[data-gf-button]");
      const reveals = footer.querySelectorAll<HTMLElement>("[data-gf-reveal]");

      const isSimplified = motionProfile === "simplified";

      const tl = gsap.timeline({
        defaults: { ease: MOTION_TOKENS.easings.entrance },
        scrollTrigger: {
          trigger: footer,
          start: footerConfig.motion.revealStart,
          once: true,
        },
      });

      if (lines.length > 0) {
        tl.from(
          lines,
          {
            yPercent: isSimplified ? 35 : 105,
            opacity: 0,
            duration: isSimplified ? 0.6 : footerConfig.motion.headlineDuration,
            stagger: footerConfig.motion.headlineStagger,
            clearProps: "transform,opacity",
          },
          0
        );
      }

      if (portrait) {
        tl.from(
          portrait,
          {
            opacity: 0,
            scale: 0.9,
            duration: 0.7,
            clearProps: "transform,opacity",
          },
          0.1
        );
      }

      if (divider) {
        tl.from(
          divider,
          {
            scaleX: 0,
            duration: footerConfig.motion.dividerDuration,
            clearProps: "transform",
          },
          0.16
        );
      }

      if (button) {
        tl.from(
          button,
          {
            opacity: 0,
            scale: 0.92,
            duration: footerConfig.motion.buttonDuration,
            clearProps: "transform,opacity",
          },
          0.2
        );
      }

      if (reveals.length > 0) {
        tl.from(
          reveals,
          {
            opacity: 0,
            y: 14,
            duration: footerConfig.motion.metaDuration,
            stagger: 0.05,
            clearProps: "transform,opacity",
          },
          0.18
        );
      }
    },
    {
      scope: footerRef,
      dependencies: [pathname, variant.id, shouldAnimate, motionProfile],
      revertOnUpdate: true,
    }
  );

  return (
    <footer
      ref={footerRef}
      data-surface="dark"
      data-global-footer=""
      data-footer-variant={variant.id}
      data-footer-mode={variant.mode}
      className="gf-root"
    >
      {variant.cta ? (
        <FooterContactCTA
          cta={variant.cta}
          showTopCurve={variant.showTopCurve}
          portrait={data.portrait}
          availabilityStatus={data.availabilityStatus}
          availabilityLabel={data.availabilityLabel}
          showAvailability={variant.showAvailability}
        />
      ) : null}

      <div className="gf-container gf-body">
        {variant.inlinePrompt ? (
          <div className="gf-inline-prompt" data-footer-inline-prompt="">
            <p className="gf-inline-prompt-label">{variant.inlinePrompt.label}</p>
            <TransitionLink
              href={variant.inlinePrompt.href}
              transitionTitle={variant.inlinePrompt.transitionTitle}
              className="gf-inline-prompt-action ds-link-underline"
            >
              <span>{variant.inlinePrompt.actionLabel}</span>
              <ArrowUpRight
                className="h-4 w-4 shrink-0"
                strokeWidth={ICON_STROKE_WIDTH}
                aria-hidden="true"
              />
            </TransitionLink>
          </div>
        ) : null}

        {variant.mode === "cinematic" || variant.highlightResumeAction ? (
          <FooterContactLinks
            contactDetails={data.contactDetails}
            socials={data.socials}
            resumeAction={data.resumeAction}
            highlightResumeAction={variant.highlightResumeAction}
            className="gf-contact-strip"
          />
        ) : null}

        <div className="gf-main-grid">
          <div className="gf-brand-col">
            <p className="gf-owner-name">{data.ownerName}</p>
            <p className="gf-owner-role">{data.primaryRole}</p>
            <FooterLocalTime timeZone={data.timeZone} locationDisplay={data.locationDisplay} />
          </div>

          <div className="gf-links-col">
            <FooterNavigation
              links={data.navigationLinks}
              omitContact={variant.omitContactNavLink}
            />
            <FooterSocialLinks socials={data.socials} />
          </div>
        </div>

        <div className="gf-bottom-bar">
          <FooterCopyright
            year={data.copyrightYear}
            ownerName={data.ownerName}
            creditText={data.creditText}
          />

          <div className="gf-utility-controls">
            <CommandPaletteTrigger tone="dark" label="Quick jump" />
            <MotionPreference tone="dark" />
            {variant.showBackToTop ? <BackToTopButton /> : null}
          </div>
        </div>
      </div>

      {variant.showWordmark ? <FooterWordmark text={data.wordmarkText} /> : null}
    </footer>
  );
}
