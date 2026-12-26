import type { Metadata } from "next";
import {
  AboutConclusion,
  AboutPage,
  BeyondCodingSection,
  BiographySection,
  CoreValuesSection,
  FutureDirectionSection,
  LifestyleGallery,
  PersonalPhilosophySection,
  SignatureStatement,
} from "@/components/about";
import { AboutExperiencePreview } from "@/components/about/AboutExperiencePreview";
import { AwardsSection, LearningSection, MilestoneShowcase } from "@/components/achievements";
import { CertificationsSection } from "@/components/credentials";
import { EducationSection } from "@/components/education";
import { JsonLdScript } from "@/components/seo/JsonLdScript";
import { getApprovedPortrait, personalProfile } from "@/config/profile";
import {
  getPublishedAwards,
  getPublishedLearningRecords,
  getPublishedMilestones,
} from "@/lib/achievements/server";
import {
  resolveServerAboutPhotography,
  resolveServerAboutPortrait,
  resolveServerApprovedAvatar,
} from "@/lib/assets/server";
import { getPublishedBiography } from "@/lib/biography/server";
import { getPublishedCredentials } from "@/lib/credentials/server";
import { getPublishedEducationRecords } from "@/lib/education/server";
import { getProfessionalHistory } from "@/lib/experience/server";
import { deriveAboutPageChapters } from "@/lib/personal/getPublishedPersonalContent";
import { getPublishedPersonalContent } from "@/lib/personal/server";
import { buildAboutMetadata, buildAboutProfilePageJsonLd, buildPersonJsonLd } from "@/lib/seo";
import "@/styles/about.css";
import "@/styles/biography.css";
import "@/styles/experience.css";
import "@/styles/credentials.css";
import "@/styles/personal-identity.css";
import "@/styles/project-media.css";
import "@/styles/services.css";

export const metadata: Metadata = buildAboutMetadata();

export default function AboutRoutePage() {
  const biography = getPublishedBiography();
  const experience = getProfessionalHistory();
  const education = getPublishedEducationRecords();
  const credentials = getPublishedCredentials();
  const awards = getPublishedAwards();
  const milestones = getPublishedMilestones();
  const learning = getPublishedLearningRecords();
  const personal = getPublishedPersonalContent();
  const displayPortrait = getApprovedPortrait(personalProfile) ?? resolveServerAboutPortrait();
  const displayPhotography =
    personal.photography.length > 0 ? personal.photography : resolveServerAboutPhotography();

  const chapters = deriveAboutPageChapters({
    hasIntroduction: true,
    hasBiography: biography.enabled && biography.chapters.length > 0,
    hasPhilosophy: Boolean(personal.philosophy),
    hasValues: personal.values.length > 0 || personal.workingPrinciples.length > 0,
    hasExperience: experience.roles.length > 0,
    hasEducation: education.length > 0,
    hasCredentials: credentials.length > 0,
    hasRecognition: awards.length > 0,
    hasBeyondCoding:
      Boolean(personal.beyondCodingHeader) ||
      personal.interests.length > 0 ||
      displayPhotography.length > 0,
    hasFuture: Boolean(personal.futureDirection),
    hasConclusion: true,
  });

  const profilePageJsonLd = buildAboutProfilePageJsonLd(
    buildPersonJsonLd(undefined, experience.roles, { education, credentials, awards })
  );

  return (
    <>
      <JsonLdScript id="about-profile-jsonld" data={profilePageJsonLd} />
      <AboutPage
        portrait={displayPortrait}
        chapters={chapters}
        afterProfile={
          <>
            <BiographySection biography={biography} />
            <PersonalPhilosophySection philosophy={personal.philosophy} />
            <CoreValuesSection
              values={personal.values}
              workingPrinciples={personal.workingPrinciples}
            />
            <AboutExperiencePreview roles={experience.roles} />
            <EducationSection records={education} />
            <CertificationsSection credentials={credentials} />
            <AwardsSection awards={awards} />
            <MilestoneShowcase milestones={milestones} />
            <LearningSection records={learning} />
            <BeyondCodingSection
              header={personal.beyondCodingHeader}
              interests={personal.interests}
            />
            <LifestyleGallery
              photos={displayPhotography}
              supportingStatement={
                displayPhotography.some((photo) => photo.isDemo)
                  ? "Minimalist studio & craft atmosphere — temporary editorial visuals pending authentic photography."
                  : undefined
              }
            />
            <FutureDirectionSection futureDirection={personal.futureDirection} />
            <SignatureStatement statement={personal.signatureStatement} />
            <AboutConclusion
              conclusion={personal.conclusion}
              portrait={resolveServerApprovedAvatar()}
            />
          </>
        }
        showClosingTransition={false}
      />
    </>
  );
}
