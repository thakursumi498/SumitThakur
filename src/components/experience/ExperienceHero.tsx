import { experienceConfig } from "@/config/experience";
import { personalProfile } from "@/config/profile";
import type { ExperiencePageData } from "@/lib/experience/registry";
import { HeroEntrance } from "./HeroEntrance";

// Static, original line study. No canvas or continuous animation.
function ExperienceMark() {
  return (
    <svg
      className="experience-mark"
      viewBox="-150 -135 300 270"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      aria-hidden="true"
      focusable="false"
    >
      {Array.from({ length: 36 }, (_, index) => {
        const t = index / 35;
        return (
          <ellipse
            key={index}
            rx="97"
            ry="44"
            transform={`translate(${(t - 0.5) * 104} ${(0.5 - t) * 72}) rotate(${-20 + t * 145})`}
          />
        );
      })}
    </svg>
  );
}

function ExperienceOverview({ roles, total, organizationCount }: ExperiencePageData) {
  if (roles.length < 2 || (!total && organizationCount < 2)) return null;
  const facts = [
    ...(total ? [["Professional experience", total]] : []),
    ...(organizationCount > 1 ? [["Organizations", organizationCount]] : []),
    ["Published roles", roles.length],
  ];
  return (
    <dl className="experience-overview">
      {facts.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ExperienceHero({
  history,
  specimen = false,
}: {
  history: ExperiencePageData;
  specimen?: boolean;
}) {
  const Heading = specimen ? "h2" : "h1";
  const { fullName, professionalTitle, location, currentFocus } = personalProfile;
  return (
    <HeroEntrance>
      <div className="experience-hero-grid">
        <div className="experience-hero-copy">
          <p className="experience-label experience-eyebrow">{experienceConfig.hero.eyebrow}</p>
          <div className="experience-title-mask">
            <Heading className="experience-title">
              {experienceConfig.hero.headline}
              <span aria-hidden="true">.</span>
            </Heading>
          </div>
        </div>
        <ExperienceMark />
        <p className="experience-intro">
          I’m {fullName}, a {professionalTitle.toLowerCase().replace(" & ", " and ")}
          {location.status === "verified" && ` based in ${location.display}`}.
          {currentFocus?.status === "verified" &&
            currentFocus.value &&
            " I focus on full‑stack development, AI automation and SaaS products."}
        </p>
      </div>
      <ExperienceOverview {...history} />
      <div className="experience-rule" aria-hidden="true" />
    </HeroEntrance>
  );
}
