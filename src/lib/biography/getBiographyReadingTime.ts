import { biographyConfig } from "@/config/biography";
import type {
  BiographyReadingTime,
  BiographyStatement,
  PublishedBiographyChapter,
} from "@/types/biography";

function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Calculates estimated biography reading time exclusively from actual published prose
 * (chapter headings, paragraphs, subheadings, approved statements & quotations — never
 * decorative numbers or navigation labels) using an explicitly documented WPM rate
 * (default: 225 WPM, Prompt 22 Section 45).
 *
 * Returns null for short biographies (< minimumWords) so the page stays uncluttered.
 */
export function getBiographyReadingTime(
  chapters: readonly PublishedBiographyChapter[],
  options: {
    darkStatement?: BiographyStatement | null;
    enabled?: boolean;
    wordsPerMinute?: number;
    minimumWords?: number;
  } = {}
): BiographyReadingTime | null {
  const enabled = options.enabled ?? biographyConfig.readingTime.enabled;
  if (!enabled || chapters.length === 0) {
    return null;
  }

  const wpm = Math.max(
    150,
    Math.min(300, options.wordsPerMinute ?? biographyConfig.readingTime.wordsPerMinute)
  );
  const minimumWords = options.minimumWords ?? biographyConfig.readingTime.minimumWords;

  let wordCount = 0;

  for (const chapter of chapters) {
    wordCount += countWords(chapter.title);
    if (chapter.statement?.approvedForPublication) {
      wordCount += countWords(chapter.statement.text);
      if (chapter.statement.supportingNote) {
        wordCount += countWords(chapter.statement.supportingNote);
      }
    }
    for (const block of chapter.contentBlocks) {
      if (block.type === "paragraph" || block.type === "heading") {
        wordCount += countWords(block.text);
      } else if (block.type === "quotation" && block.approvedForPublication) {
        wordCount += countWords(block.text);
      } else if (block.type === "statement" && block.statement.approvedForPublication) {
        wordCount += countWords(block.statement.text);
      }
    }
  }

  if (options.darkStatement?.approvedForPublication) {
    wordCount += countWords(options.darkStatement.text);
    if (options.darkStatement.supportingNote) {
      wordCount += countWords(options.darkStatement.supportingNote);
    }
  }

  if (wordCount < minimumWords) {
    return null;
  }

  const minutes = Math.max(1, Math.round(wordCount / wpm));
  return {
    wordCount,
    minutes,
    wordsPerMinute: wpm,
    label: `${minutes} min read`,
  };
}
