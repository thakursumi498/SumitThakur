import {
  EditorialFullWidthImage,
  EditorialImage,
  EditorialImagePair,
} from "@/components/about/editorial";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import type { BiographyContentBlock } from "@/types/biography";
import { BiographyParagraph } from "./BiographyParagraph";
import { BiographyRelatedProject } from "./BiographyRelatedProject";
import { BiographyStatement } from "./BiographyStatement";

export interface BiographyContentRendererProps {
  blocks: readonly BiographyContentBlock[];
  disableMotion?: boolean;
  disableParallax?: boolean;
  disableTransition?: boolean;
}

/**
 * Exhaustive discriminated-union block renderer for sanitized biography chapters
 * (Prompt 22 Section 5). Never renders unapproved statements, quotations, images,
 * or unpublished project links.
 */
export function BiographyContentRenderer({
  blocks,
  disableMotion = false,
  disableParallax = false,
  disableTransition = false,
}: BiographyContentRendererProps) {
  const publishedProjects = getPublishedProjects();

  return (
    <>
      {blocks.map((block) => {
        switch (block.type) {
          case "paragraph":
            return <BiographyParagraph key={block.id} text={block.text} />;

          case "heading":
            return (
              <h4 key={block.id} className="bio-subheading">
                {block.text}
              </h4>
            );

          case "statement":
            return (
              <BiographyStatement
                key={block.id}
                statement={block.statement}
                disableMotion={disableMotion}
              />
            );

          case "quotation":
            if (!block.approvedForPublication) return null;
            return (
              <blockquote key={block.id} className="bio-quotation">
                <p className="bio-quotation-text">{block.text}</p>
                {block.attribution ? (
                  <cite className="bio-quotation-cite">{block.attribution}</cite>
                ) : null}
              </blockquote>
            );

          case "image":
            return block.fullWidth ? (
              <EditorialFullWidthImage
                key={block.id}
                media={block.media}
                disableMotion={disableMotion}
                disableParallax={disableParallax}
              />
            ) : (
              <EditorialImage
                key={block.id}
                media={block.media}
                disableMotion={disableMotion}
                disableParallax={disableParallax}
              />
            );

          case "imagePair":
            return (
              <EditorialImagePair
                key={block.id}
                primary={block.primary}
                secondary={block.secondary}
                ratio={block.ratio}
                verticalOffset={block.verticalOffset}
                disableMotion={disableMotion}
                disableParallax={disableParallax}
              />
            );

          case "mediaCaption":
            return (
              <p key={block.id} className="bio-editorial-caption">
                <span>{block.text}</span>
                {block.meta ? (
                  <span className="bio-editorial-caption-meta">{block.meta}</span>
                ) : null}
              </p>
            );

          case "relatedProjectLink": {
            const matched = publishedProjects.find((project) => project.id === block.projectId);
            if (!matched) return null;
            return (
              <BiographyRelatedProject
                key={block.id}
                label={block.label ?? "Related work"}
                disableTransition={disableTransition}
                projects={[
                  {
                    id: matched.id,
                    slug: matched.slug,
                    title: matched.title,
                    category: matched.primaryCategory,
                    href: `/work/${matched.slug}`,
                    note: block.note,
                  },
                ]}
              />
            );
          }

          default: {
            const exhaustive: never = block;
            return exhaustive;
          }
        }
      })}
    </>
  );
}
