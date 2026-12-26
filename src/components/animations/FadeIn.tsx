"use client";

import { Reveal, type RevealProps } from "./Reveal";

export type FadeInProps = Omit<RevealProps, "variant">;

export function FadeIn(props: FadeInProps) {
  return <Reveal {...props} variant="fade" />;
}
