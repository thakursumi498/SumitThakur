"use client";

import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ensureGsapRegistered } from "./gsap";

let isFlipRegistered = false;

/**
 * Registers GSAP's `Flip` plugin lazily only on routes that perform FLIP layout switches
 * (`/work`, `/skills`, `/about` credentials), keeping `gsap/Flip` out of the shared root bundle.
 */
export function ensureFlipRegistered(): void {
  if (typeof window === "undefined" || isFlipRegistered) {
    return;
  }
  ensureGsapRegistered();
  gsap.registerPlugin(Flip);
  isFlipRegistered = true;
}

export { Flip };
