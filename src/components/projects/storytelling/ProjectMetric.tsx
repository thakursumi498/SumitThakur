"use client";

import { useRef } from "react";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ensureGsapRegistered, gsap, ScrollTrigger, useGSAP } from "@/lib/animations/gsap";
import { createProjectMetricFormatter } from "@/lib/projects/projectMetric";
import type { ProjectMetricData } from "@/types";

export function AnimatedMetricValue({
  metric,
  finalValue,
}: {
  metric: Pick<ProjectMetricData, "value" | "baseline" | "decimals" | "unit">;
  finalValue: string;
}) {
  const valueRef = useRef<HTMLSpanElement>(null);
  const started = useRef(false);
  const { isReducedMotion, motionProfile } = useAnimationContext();

  useGSAP(
    () => {
      const element = valueRef.current;
      if (
        !element ||
        started.current ||
        metric.baseline === undefined ||
        isReducedMotion ||
        motionProfile === "reduced"
      )
        return;

      ensureGsapRegistered();
      const format = createProjectMetricFormatter(metric);
      const counter = { value: metric.baseline };
      const tween = gsap.to(counter, {
        value: metric.value,
        duration: 1.05,
        paused: true,
        ease: "power2.out",
        onUpdate: () => {
          element.textContent = format(counter.value);
        },
        onComplete: () => {
          element.textContent = finalValue;
        },
      });
      const play = () => {
        if (started.current) return;
        started.current = true;
        tween.play();
      };
      const trigger = ScrollTrigger.create({
        trigger: element,
        start: "top 86%",
        onEnter: play,
        onEnterBack: play,
      });
      return () => {
        trigger.kill();
        element.textContent = finalValue;
      };
    },
    {
      scope: valueRef,
      dependencies: [metric, finalValue, isReducedMotion, motionProfile],
      revertOnUpdate: true,
    }
  );

  return (
    <span aria-hidden="true" ref={valueRef}>
      {finalValue}
    </span>
  );
}
