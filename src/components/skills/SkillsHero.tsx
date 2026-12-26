"use client";

import { useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { Reveal, TextReveal } from "@/components/animations";
import { ArrowDownRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { skillsConfig, skillsMotionConfig } from "@/config/skills";
import { ensureGsapRegistered, gsap, useGSAP } from "@/lib/animations";
import { cn } from "@/lib/utils";

export interface SkillsHeroProps {
  eyebrow?: string;
  headline?: string;
  supportingStatement?: string;
  /** Dynamically derived published technology count; omitted when 0 */
  technologyCount?: number;
  headingAs?: "h1" | "h2";
  disableMotion?: boolean;
  className?: string;
}

/**
 * Oversized editorial Skills Hero on Pure White (`#FFFFFF`) canvas
 * (Prompt 26 Sections 5–8).
 */
export function SkillsHero({
  eyebrow = skillsConfig.hero.eyebrow,
  headline = skillsConfig.hero.headline,
  supportingStatement = skillsConfig.hero.supportingStatement,
  technologyCount = 0,
  headingAs = "h1",
  disableMotion = false,
  className,
}: SkillsHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const dividerRef = useRef<HTMLDivElement | null>(null);
  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  useGSAP(
    () => {
      const divider = dividerRef.current;
      if (!divider || effectiveReduced) return;
      ensureGsapRegistered();
      gsap.fromTo(
        divider,
        { scaleX: 0, transformOrigin: "left center" },
        {
          scaleX: 1,
          duration: skillsMotionConfig.heroDividerDuration,
          delay: 0.25,
          ease: "power3.inOut",
          clearProps: "transform",
        }
      );
    },
    { scope: heroRef, dependencies: [effectiveReduced], revertOnUpdate: true }
  );

  const showCount = skillsConfig.hero.showTechnologyCount && technologyCount > 0;

  return (
    <section
      ref={heroRef}
      id={headingAs === "h1" ? "skills-hero" : undefined}
      data-surface="light"
      data-skills-hero=""
      aria-labelledby={headingAs === "h1" ? "skills-hero-heading" : undefined}
      className={cn("sk-hero", className)}
    >
      <div className="about-container">
        <div className="sk-hero-top">
          <p className="sk-eyebrow">{eyebrow}</p>
          {showCount ? (
            <p className="sk-hero-count" data-skills-count={String(technologyCount)}>
              Technologies — {String(technologyCount).padStart(2, "0")}
            </p>
          ) : null}
        </div>

        <div
          id={headingAs === "h1" ? "skills-hero-heading" : undefined}
          className="sk-hero-title-wrap"
        >
          <TextReveal
            as={headingAs}
            trigger="mount"
            className="sk-hero-heading"
            duration={skillsMotionConfig.heroHeadlineDuration}
            stagger={skillsMotionConfig.heroHeadlineStagger}
            disabled={effectiveReduced}
          >
            {headline}
          </TextReveal>
        </div>

        <div className="sk-hero-lower">
          <div className="sk-hero-arrow" aria-hidden="true">
            <ArrowDownRight className="h-6 w-6" strokeWidth={ICON_STROKE_WIDTH} />
          </div>

          <Reveal
            preset="subtle-text"
            trigger="mount"
            delay={0.18}
            duration={skillsMotionConfig.heroDescriptionDuration}
            disabled={effectiveReduced}
          >
            <p className="sk-hero-supporting">{supportingStatement}</p>
          </Reveal>
        </div>

        <div ref={dividerRef} className="sk-hero-divider" aria-hidden="true" />
      </div>
    </section>
  );
}
