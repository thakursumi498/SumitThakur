import { FAQ_CATEGORIES, FAQ_CATEGORY_MAP, faqConfig } from "@/config/faq";
import type {
  FAQAccordionAction,
  FAQAccordionState,
  FAQAnswerBlock,
  FAQCategoryCount,
  FAQCategoryId,
  FAQItemRecord,
  PublishedFAQAnswerBlock,
  PublishedFAQItem,
  PublishedFAQResolvedLink,
  PublishedFAQSectionData,
} from "@/types/faq";
import type { PublishedProcessStage } from "@/types/process";
import type { PublishedService } from "@/types/service";
import type { TechnologyRelatedProject } from "@/types/technology";
import { isSafeFAQExternalUrl, isSafeFAQInternalHref } from "./validation";

export interface FAQSelectorOptions {
  readonly allowDevSpecimens?: boolean;
}

export function buildFAQAnchorId(slug: string): string {
  return `faq-${slug}`;
}

export function normalizeFAQSearchQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ");
}

function isFAQPublishable(item: FAQItemRecord, options?: FAQSelectorOptions): boolean {
  if (item.publicationStatus !== "published") return false;
  if (item.devSpecimen && !options?.allowDevSpecimens) return false;
  return true;
}

function sortFAQs(items: readonly FAQItemRecord[]): FAQItemRecord[] {
  return [...items].sort((a, b) => a.displayOrder - b.displayOrder || a.id.localeCompare(b.id));
}

function extractRawAnswerText(blocks: readonly FAQAnswerBlock[]): string {
  return blocks
    .map((b) => {
      switch (b.type) {
        case "paragraph":
          return b.text;
        case "unordered-list":
        case "ordered-list":
          return b.items.join(" ");
        case "internal-link":
        case "external-link":
          return b.label;
        case "related-service":
        case "related-project":
        case "related-process-stage":
          return b.label ?? "";
      }
    })
    .join(" ");
}

/** 1. getAllFAQs */
export function getAllFAQs(items: readonly FAQItemRecord[]): readonly FAQItemRecord[] {
  return sortFAQs(items);
}

/** 2. getPublishedFAQs */
export function getPublishedFAQs(
  items: readonly FAQItemRecord[],
  options?: FAQSelectorOptions
): readonly FAQItemRecord[] {
  return sortFAQs(items.filter((i) => isFAQPublishable(i, options)));
}

/** 3. getFAQById */
export function getFAQById(
  items: readonly FAQItemRecord[],
  id: string,
  options?: FAQSelectorOptions
): FAQItemRecord | undefined {
  return getPublishedFAQs(items, options).find((i) => i.id === id);
}

/** 4. getFAQBySlug */
export function getFAQBySlug(
  items: readonly FAQItemRecord[],
  slug: string,
  options?: FAQSelectorOptions
): FAQItemRecord | undefined {
  const norm = slug.trim().toLowerCase();
  return getPublishedFAQs(items, options).find((i) => i.slug === norm);
}

/** 5. getFAQsByCategory */
export function getFAQsByCategory(
  items: readonly FAQItemRecord[],
  categoryId: FAQCategoryId | "all",
  options?: FAQSelectorOptions
): readonly FAQItemRecord[] {
  const pub = getPublishedFAQs(items, options);
  if (categoryId === "all") return pub;
  return pub.filter((i) => i.categoryId === categoryId);
}

/** 6. getFAQsForService */
export function getFAQsForService(
  items: readonly FAQItemRecord[],
  serviceId: string,
  options?: FAQSelectorOptions
): readonly FAQItemRecord[] {
  return getPublishedFAQs(items, options).filter((i) => i.relatedServiceIds?.includes(serviceId));
}

/** 7. getFeaturedFAQs */
export function getFeaturedFAQs(
  items: readonly FAQItemRecord[],
  options?: FAQSelectorOptions
): readonly FAQItemRecord[] {
  return getPublishedFAQs(items, options).filter((i) => Boolean(i.featured));
}

/** 8. getFAQCategories (only non-empty categories containing published items) */
export function getFAQCategories(
  items: readonly FAQItemRecord[],
  options?: FAQSelectorOptions
): readonly FAQCategoryCount[] {
  return getFAQCategoryCounts(items, options);
}

/** 9. getFAQCategoryCounts */
export function getFAQCategoryCounts(
  items: readonly FAQItemRecord[],
  options?: FAQSelectorOptions
): readonly FAQCategoryCount[] {
  const pub = getPublishedFAQs(items, options);
  const counts = new Map<FAQCategoryId, number>();
  for (const item of pub) {
    counts.set(item.categoryId, (counts.get(item.categoryId) ?? 0) + 1);
  }
  return FAQ_CATEGORIES.filter((cat) => (counts.get(cat.id) ?? 0) > 0).map((cat) => ({
    id: cat.id,
    label: cat.label,
    shortLabel: cat.shortLabel,
    count: counts.get(cat.id) ?? 0,
  }));
}

/** 10. searchPublishedFAQs — searches public question, answer, keywords & category label (never privateNotes) */
export function searchPublishedFAQs<
  T extends Pick<PublishedFAQItem, "question" | "searchableText" | "categoryLabel" | "keywords">,
>(items: readonly T[], rawQuery: string): readonly T[] {
  const q = normalizeFAQSearchQuery(rawQuery);
  if (!q) return items;
  const terms = q.split(" ");
  return items.filter((item) => {
    const haystack =
      `${item.question} ${item.searchableText} ${item.categoryLabel} ${item.keywords.join(" ")}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

/**
 * Pure Accordion State Reducer supporting BOTH `"single"` and `"multiple"` modes (Prompt 30 Section 28).
 */
export function reduceFAQAccordionState(
  state: FAQAccordionState,
  action: FAQAccordionAction
): FAQAccordionState {
  switch (action.type) {
    case "toggle": {
      const exists = state.expandedIds.includes(action.faqId);
      if (exists) {
        return { expandedIds: state.expandedIds.filter((id) => id !== action.faqId) };
      }
      if (action.mode === "single") {
        return { expandedIds: [action.faqId] };
      }
      return { expandedIds: [...state.expandedIds, action.faqId] };
    }
    case "expand": {
      if (state.expandedIds.includes(action.faqId)) return state;
      if (action.mode === "single") {
        return { expandedIds: [action.faqId] };
      }
      return { expandedIds: [...state.expandedIds, action.faqId] };
    }
    case "collapse":
      return { expandedIds: state.expandedIds.filter((id) => id !== action.faqId) };
    case "collapse-all":
      return { expandedIds: [] };
    case "prune":
      return { expandedIds: state.expandedIds.filter((id) => action.visibleIds.has(id)) };
  }
}

/**
 * Resolves a `#faq-<slug>` fragment to the matching published FAQ item.
 */
export function resolveFAQDeepLink(
  items: readonly PublishedFAQItem[],
  rawHash: string | null | undefined
): PublishedFAQItem | null {
  if (!rawHash) return null;
  const cleaned = rawHash.replace(/^#/, "").trim().toLowerCase();
  if (!cleaned) return null;
  return items.find((i) => i.anchorId === cleaned || i.slug === cleaned) ?? null;
}

export interface BuildFAQSectionDataInput {
  readonly items: readonly FAQItemRecord[];
  readonly publishedServices?: ReadonlyMap<string, PublishedService>;
  readonly publishedProjects?: ReadonlyMap<string, TechnologyRelatedProject>;
  readonly publishedProcessStages?: ReadonlyMap<string, PublishedProcessStage>;
  readonly allowDevSpecimens?: boolean;
}

/**
 * Pure canonical builder converting server `FAQItemRecord[]` into strictly public
 * `PublishedFAQSectionData` (resolving links ONLY against published records).
 */
export function buildFAQSectionData(input: BuildFAQSectionDataInput): PublishedFAQSectionData {
  const opts: FAQSelectorOptions = { allowDevSpecimens: input.allowDevSpecimens };
  const pubRaw = getPublishedFAQs(input.items, opts);

  const items: PublishedFAQItem[] = pubRaw.map((item, idx) => {
    const resolvedBlocks: PublishedFAQAnswerBlock[] = [];
    const relatedLinks: PublishedFAQResolvedLink[] = [];
    const seenHref = new Set<string>();

    const pushRelated = (link: PublishedFAQResolvedLink) => {
      if (!seenHref.has(link.href)) {
        seenHref.add(link.href);
        relatedLinks.push(link);
      }
    };

    for (const block of item.answer) {
      switch (block.type) {
        case "paragraph":
          resolvedBlocks.push({ type: "paragraph", text: block.text });
          break;
        case "unordered-list":
          resolvedBlocks.push({ type: "unordered-list", items: block.items });
          break;
        case "ordered-list":
          resolvedBlocks.push({ type: "ordered-list", items: block.items });
          break;
        case "internal-link":
          if (isSafeFAQInternalHref(block.href)) {
            const link: PublishedFAQResolvedLink = {
              id: `${item.id}-int-${resolvedBlocks.length}`,
              label: block.label,
              href: block.href,
              transitionTitle: block.transitionTitle,
              kind: "internal",
            };
            resolvedBlocks.push({ type: "link", link });
          }
          break;
        case "external-link":
          if (isSafeFAQExternalUrl(block.href)) {
            const link: PublishedFAQResolvedLink = {
              id: `${item.id}-ext-${resolvedBlocks.length}`,
              label: block.label,
              href: block.href,
              external: true,
              kind: "external",
            };
            resolvedBlocks.push({ type: "link", link });
          }
          break;
        case "related-service": {
          const svc = input.publishedServices?.get(block.serviceId);
          if (svc) {
            const link: PublishedFAQResolvedLink = {
              id: `${item.id}-svc-${svc.id}`,
              label: block.label ?? `View ${svc.title}`,
              href: `/services#${svc.anchorId}`,
              transitionTitle: "Services",
              kind: "service",
            };
            resolvedBlocks.push({ type: "link", link });
            pushRelated(link);
          }
          break;
        }
        case "related-project": {
          const proj = input.publishedProjects?.get(block.projectId);
          if (proj) {
            const link: PublishedFAQResolvedLink = {
              id: `${item.id}-proj-${proj.id}`,
              label: block.label ?? `Read ${proj.title} case study`,
              href: proj.href,
              transitionTitle: proj.title,
              kind: "project",
            };
            resolvedBlocks.push({ type: "link", link });
            pushRelated(link);
          }
          break;
        }
        case "related-process-stage": {
          const stage = input.publishedProcessStages?.get(block.stageId);
          if (stage) {
            const link: PublishedFAQResolvedLink = {
              id: `${item.id}-proc-${stage.id}`,
              label: block.label ?? `See Stage ${stage.formattedNumber} · ${stage.shortTitle}`,
              href: `/services#${stage.anchorId}`,
              transitionTitle: "Services",
              kind: "process",
            };
            resolvedBlocks.push({ type: "link", link });
            pushRelated(link);
          }
          break;
        }
      }
    }

    // Also resolve explicit relatedServiceIds / relatedProjectIds / relatedProcessStageIds
    for (const sid of item.relatedServiceIds ?? []) {
      const svc = input.publishedServices?.get(sid);
      if (svc) {
        pushRelated({
          id: `${item.id}-rel-svc-${svc.id}`,
          label: svc.shortTitle,
          href: `/services#${svc.anchorId}`,
          transitionTitle: "Services",
          kind: "service",
        });
      }
    }
    for (const pid of item.relatedProjectIds ?? []) {
      const proj = input.publishedProjects?.get(pid);
      if (proj) {
        pushRelated({
          id: `${item.id}-rel-proj-${proj.id}`,
          label: proj.title,
          href: proj.href,
          transitionTitle: proj.title,
          kind: "project",
        });
      }
    }
    for (const psid of item.relatedProcessStageIds ?? []) {
      const st = input.publishedProcessStages?.get(psid);
      if (st) {
        pushRelated({
          id: `${item.id}-rel-proc-${st.id}`,
          label: `${st.formattedNumber} ${st.shortTitle}`,
          href: `/services#${st.anchorId}`,
          transitionTitle: "Services",
          kind: "process",
        });
      }
    }

    const cat = FAQ_CATEGORY_MAP.get(item.categoryId);

    return {
      id: item.id,
      slug: item.slug,
      anchorId: buildFAQAnchorId(item.slug),
      formattedNumber: String(idx + 1).padStart(2, "0"),
      question: item.question,
      answer: resolvedBlocks,
      searchableText: `${item.shortAnswer ?? ""} ${extractRawAnswerText(item.answer)}`.trim(),
      categoryId: item.categoryId,
      categoryLabel: cat?.label ?? "General",
      displayOrder: item.displayOrder,
      shortAnswer: item.shortAnswer,
      keywords: item.keywords ?? [],
      relatedServiceIds: (item.relatedServiceIds ?? []).filter(
        (sid) => !input.publishedServices || input.publishedServices.has(sid)
      ),
      relatedLinks,
      featured: Boolean(item.featured),
    };
  });

  const categories = getFAQCategoryCounts(pubRaw, opts);

  return {
    items,
    categories,
    totalPublishedCount: items.length,
    showCategories:
      faqConfig.categories.enabled &&
      items.length >= faqConfig.categories.minimumQuestions &&
      categories.length >= 2,
    showSearch: faqConfig.search.enabled && items.length >= faqConfig.search.minimumQuestions,
  };
}
