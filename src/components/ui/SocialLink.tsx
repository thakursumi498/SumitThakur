import type { ReactNode } from "react";
import {
  ArrowUpRight,
  GithubSocialIcon,
  ICON_STROKE_WIDTH,
  InstagramSocialIcon,
  LinkedinSocialIcon,
  Mail,
  XSocialIcon,
} from "./Icons";
import { cn } from "@/lib/utils";
import type { SocialProfile } from "@/types";

export interface SocialLinkProps {
  profile: SocialProfile;
  showIcon?: boolean;
  showArrow?: boolean;
  /** When false (default), profiles with href === null render nothing rather than broken links. */
  showUnverifiedDraft?: boolean;
  className?: string;
}

const platformIconMap: Record<SocialProfile["id"], ReactNode> = {
  github: <GithubSocialIcon size={16} />,
  linkedin: <LinkedinSocialIcon size={16} />,
  x: <XSocialIcon size={16} />,
  instagram: <InstagramSocialIcon size={16} />,
  email: <Mail className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />,
};

export function SocialLink({
  profile,
  showIcon = false,
  showArrow = false,
  showUnverifiedDraft = false,
  className,
}: SocialLinkProps) {
  if (!profile.href) {
    if (!showUnverifiedDraft) {
      return null;
    }

    return (
      <span
        aria-disabled="true"
        className={cn(
          "type-nav inline-flex items-center gap-2 text-[var(--color-text-muted)] opacity-70",
          className
        )}
      >
        {showIcon ? platformIconMap[profile.id] : null}
        <span>{profile.label}</span>
        <span className="type-caption">(URL pending)</span>
      </span>
    );
  }

  const isMailto = profile.href.startsWith("mailto:");

  return (
    <a
      href={profile.href}
      target={isMailto ? undefined : "_blank"}
      rel={isMailto ? undefined : "noopener noreferrer"}
      data-magnetic-target
      className={cn(
        "group/social ds-link-underline type-nav transition-editorial inline-flex items-center gap-2 pb-0.5 text-[var(--color-text-primary)] hover:text-[var(--color-accent-text)]",
        className
      )}
    >
      {showIcon ? platformIconMap[profile.id] : null}
      <span data-magnetic-inner>{profile.label}</span>
      {showArrow ? (
        <ArrowUpRight
          className="transition-editorial h-3.5 w-3.5 shrink-0 group-hover/social:translate-x-0.5 group-hover/social:-translate-y-0.5"
          strokeWidth={ICON_STROKE_WIDTH}
          aria-hidden="true"
        />
      ) : null}
    </a>
  );
}
