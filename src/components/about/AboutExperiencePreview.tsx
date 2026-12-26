import { AboutResumeAction } from "./AboutResumeAction";
import { ExperiencePeriod } from "@/components/experience/ExperienceTimeline";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight } from "@/components/ui/Icons";
import { experienceConfig } from "@/config/experience";
import { resolveRouteTransitionTitle } from "@/lib/animations/navigation";
import { getFeaturedExperiences, type PublishedExperience } from "@/lib/experience/registry";

export function AboutExperiencePreview({
  roles,
  previewHref = "/experience",
}: {
  roles: readonly PublishedExperience[];
  previewHref?: string;
}) {
  if (!experienceConfig.aboutPreview.enabled) return null;
  const selected = getFeaturedExperiences(roles);
  if (!selected.length) return null;
  const transitionTitle = resolveRouteTransitionTitle("/experience");
  return (
    <section
      id="experience-preview"
      data-about-surface-band="light"
      className="about-container experience-preview"
      aria-label="Professional experience"
    >
      <div className="experience-preview-header">
        <p className="experience-label">{experienceConfig.aboutPreview.eyebrow}</p>
        <h2>{experienceConfig.aboutPreview.heading}</h2>
        <p className="experience-preview-intro">{experienceConfig.aboutPreview.supportingCopy}</p>
      </div>
      <div>
        <ul role="list">
          {selected.map((role) => (
            <li key={role.id}>
              <TransitionLink
                href={`${previewHref}#${role.anchor}`}
                transitionTitle={transitionTitle}
              >
                <span className="experience-preview-company">{role.company.name}</span>
                <ExperiencePeriod role={role} />
                <h3>{role.roleTitle}</h3>
                {role.summary && <p className="experience-preview-summary">{role.summary}</p>}
                <ArrowUpRight aria-hidden="true" strokeWidth={1.5} />
              </TransitionLink>
            </li>
          ))}
        </ul>
        <AboutResumeAction
          actionOverride={{
            label: experienceConfig.aboutPreview.actionLabel,
            href: previewHref,
            transitionTitle,
          }}
        />
      </div>
    </section>
  );
}
