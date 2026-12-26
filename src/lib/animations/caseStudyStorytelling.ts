"use client";

import { ensureGsapRegistered, gsap } from "./gsap";

const HEADERS = ".story-section-header";
const DIAGRAMS = "[data-architecture-animate='true']";
const TIMELINES = "[data-story-timeline]";

export function animateCaseStudyStory(root: HTMLElement, simplified: boolean) {
  if (!("IntersectionObserver" in window)) return () => {};

  ensureGsapRegistered();
  const context = gsap.context(() => {}, root);
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        context.add(() => {
          if (target.matches(DIAGRAMS)) {
            const timeline = gsap.timeline();
            timeline.fromTo(
              target.querySelectorAll("[data-architecture-node]"),
              { y: 8, opacity: 0.74 },
              {
                y: 0,
                opacity: 1,
                duration: 0.42,
                stagger: { each: 0.09, amount: 0.54 },
                ease: "power2.out",
                clearProps: "transform,opacity",
              }
            );
            const edges = target.querySelectorAll("[data-architecture-edge]");
            if (edges.length) {
              timeline.fromTo(
                edges,
                { opacity: 0.34 },
                { opacity: 1, duration: 0.36, clearProps: "opacity" },
                "-=0.14"
              );
            }
          } else {
            const timeline = target.matches(TIMELINES);
            const items = target.querySelectorAll(
              timeline ? "[data-story-stage]" : "[data-story-reveal]"
            );
            gsap.fromTo(
              items,
              { y: simplified || timeline ? 8 : 18, opacity: 0.78 },
              {
                y: 0,
                opacity: 1,
                duration: simplified ? 0.42 : 0.65,
                stagger: { each: 0.07, amount: 0.24 },
                ease: "power2.out",
                clearProps: "transform,opacity",
              }
            );
          }
        });
      }
    },
    { rootMargin: "0px 0px -11% 0px" }
  );

  for (const target of root.querySelectorAll(`${HEADERS}, ${DIAGRAMS}, ${TIMELINES}`))
    observer.observe(target);
  return () => {
    observer.disconnect();
    context.revert();
  };
}
