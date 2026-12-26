import { SocialLink } from "@/components/ui/SocialLink";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { SocialProfile } from "@/types";

export interface SocialNavigationProps {
  profiles?: readonly SocialProfile[];
  direction?: "row" | "column";
  showIcons?: boolean;
  showUnverifiedDrafts?: boolean;
  ariaLabel?: string;
  className?: string;
}

export function SocialNavigation({
  profiles = siteConfig.socials,
  direction = "row",
  showIcons = false,
  showUnverifiedDrafts = false,
  ariaLabel = "Social profiles",
  className,
}: SocialNavigationProps) {
  const visibleProfiles = showUnverifiedDrafts
    ? profiles
    : profiles.filter((profile) => Boolean(profile.href));

  if (visibleProfiles.length === 0) {
    return null;
  }

  return (
    <nav aria-label={ariaLabel} className={cn(className)}>
      <ul
        className={cn(
          "flex",
          direction === "column"
            ? "flex-col items-start gap-3"
            : "flex-wrap items-center gap-x-6 gap-y-2.5"
        )}
      >
        {visibleProfiles.map((profile) => (
          <li key={profile.id}>
            <SocialLink
              profile={profile}
              showIcon={showIcons}
              showUnverifiedDraft={showUnverifiedDrafts}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}
