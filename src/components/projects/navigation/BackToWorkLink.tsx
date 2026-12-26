"use client";

import { usePageTransition } from "@/components/providers/TransitionProvider";
import { TransitionLink, type TransitionLinkProps } from "@/components/transitions";

export function BackToWorkLink(props: Omit<TransitionLinkProps, "href">) {
  const { workArchiveHref } = usePageTransition();

  return (
    <TransitionLink
      {...props}
      href={workArchiveHref}
      prefetch={false}
      transitionTitle="Work"
      restoreArchive
    />
  );
}
