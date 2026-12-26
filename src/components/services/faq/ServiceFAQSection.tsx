"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useReducer,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Search, X } from "lucide-react";
import { Reveal, TextReveal } from "@/components/animations";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { TransitionLink } from "@/components/transitions";
import { ArrowUpRight, ICON_STROKE_WIDTH } from "@/components/ui/Icons";
import { faqConfig, faqMotionConfig } from "@/config/faq";
import { ensureGsapRegistered, gsap, refreshScrollTrigger, scrollToAnchor } from "@/lib/animations";
import { buildContactInquiryHref } from "@/lib/contact/inquiryContext";
import {
  reduceFAQAccordionState,
  resolveFAQDeepLink,
  searchPublishedFAQs,
} from "@/lib/faq/selectors";
import type {
  FAQAccordionMode,
  FAQCategoryId,
  PublishedFAQAnswerBlock,
  PublishedFAQItem,
  PublishedFAQSectionData,
} from "@/types/faq";
import { cn } from "@/lib/utils";

const emptySubscribe = () => () => {};

function FAQAnswerBlocks({
  blocks,
  disableTransition,
}: {
  blocks: readonly PublishedFAQAnswerBlock[];
  disableTransition: boolean;
}) {
  return (
    <div className="faq-answer-blocks">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p key={idx} className="faq-answer-p">
                {block.text}
              </p>
            );
          case "unordered-list":
            return (
              <ul key={idx} className="faq-answer-ul">
                {block.items.map((text, itemIdx) => (
                  <li key={itemIdx}>{text}</li>
                ))}
              </ul>
            );
          case "ordered-list":
            return (
              <ol key={idx} className="faq-answer-ol">
                {block.items.map((text, itemIdx) => (
                  <li key={itemIdx}>{text}</li>
                ))}
              </ol>
            );
          case "link":
            return block.link.external ? (
              <p key={idx} className="faq-answer-link-row">
                <a
                  href={block.link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="srv-inline-skills-link"
                >
                  <span>{block.link.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </a>
              </p>
            ) : (
              <p key={idx} className="faq-answer-link-row">
                <TransitionLink
                  href={block.link.href}
                  transitionTitle={block.link.transitionTitle ?? block.link.label}
                  disableTransition={disableTransition}
                  className="srv-inline-skills-link"
                >
                  <span>{block.link.label}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={ICON_STROKE_WIDTH}
                    aria-hidden="true"
                  />
                </TransitionLink>
              </p>
            );
        }
      })}
    </div>
  );
}

function FAQRow({
  item,
  headingAs,
  isExpanded,
  isEnhanced,
  useRegionRole,
  disableMotion,
  disableTransition,
  onToggle,
}: {
  item: PublishedFAQItem;
  headingAs: "h3" | "h4";
  isExpanded: boolean;
  isEnhanced: boolean;
  useRegionRole: boolean;
  disableMotion: boolean;
  disableTransition: boolean;
  onToggle: (faqId: string) => void;
}) {
  const Heading = headingAs;
  const reactId = useId();
  const buttonId = `faq-btn-${item.slug}-${reactId}`;
  const panelId = `faq-panel-${item.slug}-${reactId}`;

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const hasMountedRef = useRef(false);

  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  // Section 27: restore focus to trigger button if collapsing while focus is inside the answer,
  // then mark collapsed panel `inert` so hidden links cannot receive Tab focus.
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const shouldBeInert = isEnhanced && !isExpanded;
    if (shouldBeInert && panel.contains(document.activeElement)) {
      buttonRef.current?.focus({ preventScroll: true });
    }
    panel.inert = shouldBeInert;
  }, [isEnhanced, isExpanded]);

  useEffect(() => {
    if (!isEnhanced) return;
    const panel = panelRef.current;
    const inner = innerRef.current;
    if (!panel || !inner) return;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      gsap.set(panel, {
        height: isExpanded ? "auto" : 0,
        opacity: isExpanded ? 1 : 0,
        visibility: isExpanded ? "visible" : "hidden",
        overflow: isExpanded ? "visible" : "hidden",
      });
      gsap.set(inner, { y: 0, opacity: isExpanded ? 1 : 0 });
      return;
    }

    ensureGsapRegistered();
    gsap.killTweensOf([panel, inner]);

    if (effectiveReduced) {
      gsap.set(panel, {
        height: isExpanded ? "auto" : 0,
        opacity: isExpanded ? 1 : 0,
        visibility: isExpanded ? "visible" : "hidden",
        overflow: isExpanded ? "visible" : "hidden",
      });
      gsap.set(inner, { y: 0, opacity: isExpanded ? 1 : 0 });
      refreshScrollTrigger();
      window.dispatchEvent(new Event("portfolio:layout-settled"));
      return;
    }

    if (isExpanded) {
      const targetHeight = inner.scrollHeight;
      gsap.fromTo(
        panel,
        {
          height: panel.getBoundingClientRect().height,
          opacity: 1,
          visibility: "visible",
          overflow: "hidden",
        },
        {
          height: targetHeight,
          duration: faqMotionConfig.faqOpenDuration,
          ease: "power3.inOut",
          overwrite: "auto",
          onComplete: () => {
            gsap.set(panel, { height: "auto", overflow: "visible", visibility: "visible" });
            refreshScrollTrigger();
            window.dispatchEvent(new Event("portfolio:layout-settled"));
          },
        }
      );

      gsap.fromTo(
        inner,
        { opacity: 0, y: faqMotionConfig.faqAnswerDisplacement },
        {
          opacity: 1,
          y: 0,
          duration: faqMotionConfig.faqOpenDuration * 0.85,
          delay: 0.04,
          ease: "power3.out",
          overwrite: "auto",
          clearProps: "transform",
        }
      );
    } else {
      gsap.to(inner, {
        opacity: 0,
        y: -6,
        duration: faqMotionConfig.faqCloseDuration * 0.55,
        ease: "power2.in",
        overwrite: "auto",
      });

      gsap.to(panel, {
        height: 0,
        opacity: 0,
        overflow: "hidden",
        duration: faqMotionConfig.faqCloseDuration,
        ease: "power3.inOut",
        overwrite: "auto",
        onComplete: () => {
          gsap.set(panel, { visibility: "hidden" });
          refreshScrollTrigger();
          window.dispatchEvent(new Event("portfolio:layout-settled"));
        },
      });
    }

    return () => {
      gsap.killTweensOf([panel, inner]);
    };
  }, [isExpanded, isEnhanced, effectiveReduced]);

  return (
    <article
      id={item.anchorId}
      data-faq-item={item.slug}
      data-expanded={isExpanded ? "true" : "false"}
      className="faq-row"
    >
      <Heading className="faq-row-heading">
        <button
          ref={buttonRef}
          id={buttonId}
          type="button"
          aria-expanded={isExpanded}
          aria-controls={panelId}
          data-faq-trigger={item.slug}
          onClick={() => onToggle(item.id)}
          className="faq-row-trigger"
        >
          <span className="faq-row-num" aria-hidden="true">
            {item.formattedNumber}
          </span>
          <span className="faq-row-question">{item.question}</span>
          <span
            className="faq-toggle-icon"
            data-expanded={isExpanded ? "true" : "false"}
            aria-hidden="true"
          >
            <span className="faq-toggle-bar faq-toggle-bar--h" />
            <span className="faq-toggle-bar faq-toggle-bar--v" />
          </span>
        </button>
      </Heading>

      <div
        ref={panelRef}
        id={panelId}
        role={useRegionRole ? "region" : undefined}
        aria-labelledby={useRegionRole ? buttonId : undefined}
        data-faq-panel={item.slug}
        className="faq-panel"
      >
        <div ref={innerRef} className="faq-panel-inner">
          <FAQAnswerBlocks blocks={item.answer} disableTransition={disableTransition} />

          {item.relatedLinks.length > 0 ? (
            <div className="faq-related-row">
              <span className="faq-related-label">Related:</span>
              <ul role="list" className="faq-related-chips">
                {item.relatedLinks.map((link) => (
                  <li key={link.id}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="faq-related-chip"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      </a>
                    ) : (
                      <TransitionLink
                        href={link.href}
                        transitionTitle={link.transitionTitle ?? link.label}
                        disableTransition={disableTransition}
                        className="faq-related-chip"
                      >
                        <span>{link.label}</span>
                        <ArrowUpRight
                          className="h-3.5 w-3.5 shrink-0"
                          strokeWidth={ICON_STROKE_WIDTH}
                          aria-hidden="true"
                        />
                      </TransitionLink>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export interface ServiceFAQSectionProps {
  data: PublishedFAQSectionData;
  sectionId?: string;
  headingAs?: "h2" | "h3";
  mode?: FAQAccordionMode;
  readHashDeepLink?: boolean;
  surface?: "light" | "off-white";
  disableMotion?: boolean;
  disableTransition?: boolean;
}

/**
 * Premium Editorial FAQ Section with WAI-ARIA Accordion, Category Filtering,
 * Threshold-Gated Local Search, Deep Linking & Focus Restoration (Prompt 30 Sections 18–39).
 *
 * Strictly returns `null` when zero FAQ items are owner-approved.
 */
export function ServiceFAQSection({
  data,
  sectionId = faqConfig.sectionAnchor,
  headingAs = "h2",
  mode = faqConfig.accordion.mode,
  readHashDeepLink = faqConfig.deepLinks.enabled,
  surface = "light",
  disableMotion = false,
  disableTransition = false,
}: ServiceFAQSectionProps) {
  const isEnhanced = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const searchInputId = useId();
  const [activeCategory, setActiveCategory] = useState<FAQCategoryId | "all">("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [accordionState, dispatch] = useReducer(reduceFAQAccordionState, {
    expandedIds: faqConfig.accordion.defaultExpandedIds,
  });

  const { isReducedMotion, motionProfile } = useAnimationContext();
  const effectiveReduced = disableMotion || isReducedMotion || motionProfile === "reduced";

  const visibleItems = useMemo(() => {
    const byCategory =
      activeCategory === "all"
        ? data.items
        : data.items.filter((item) => item.categoryId === activeCategory);
    return data.showSearch ? searchPublishedFAQs(byCategory, searchQuery) : byCategory;
  }, [data.items, data.showSearch, activeCategory, searchQuery]);

  // Deep-link `#faq-<slug>`: clear incompatible filters, expand question & scroll smoothly
  useEffect(() => {
    if (!readHashDeepLink || typeof window === "undefined" || data.items.length === 0) return;

    const applyHash = () => {
      const target = resolveFAQDeepLink(data.items, window.location.hash);
      if (!target) return;
      setActiveCategory("all");
      setSearchQuery("");
      dispatch({ type: "expand", faqId: target.id, mode });
      window.setTimeout(() => {
        scrollToAnchor(`#${target.anchorId}`, {
          updateHash: false,
          headerOffset: 96,
          immediate: effectiveReduced,
        });
      }, 60);
    };

    const rafId = window.requestAnimationFrame(applyHash);
    window.addEventListener("hashchange", applyHash);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("hashchange", applyHash);
    };
  }, [data.items, mode, readHashDeepLink, effectiveReduced]);

  const handleCategoryChange = useCallback((nextCat: FAQCategoryId | "all") => {
    setActiveCategory(nextCat);
    window.setTimeout(() => {
      refreshScrollTrigger();
      window.dispatchEvent(new Event("portfolio:layout-settled"));
    }, 60);
  }, []);

  const handleResetFilters = useCallback(() => {
    setActiveCategory("all");
    setSearchQuery("");
    window.setTimeout(() => {
      refreshScrollTrigger();
      window.dispatchEvent(new Event("portfolio:layout-settled"));
    }, 60);
  }, []);

  const handleToggle = useCallback(
    (faqId: string) => {
      dispatch({ type: "toggle", faqId, mode });
    },
    [mode]
  );

  if (data.totalPublishedCount === 0) return null;

  const headingId = `${sectionId}-heading`;
  const itemHeadingAs = headingAs === "h2" ? "h3" : "h4";
  const useRegionRole = visibleItems.length <= 6;
  const contactHref = buildContactInquiryHref({ inquiryType: "general", sourcePage: "faq" });

  return (
    <section
      id={sectionId}
      data-surface="light"
      data-service-faq=""
      aria-labelledby={headingId}
      className={cn("faq-section", surface === "off-white" && "faq-section--off-white")}
    >
      <div className="about-container">
        <div className="faq-split-grid">
          {/* Left 35%: Editorial Introduction & Direct Contact Option */}
          <div className="faq-intro-col">
            <p className="srv-eyebrow">{faqConfig.intro.eyebrow}</p>
            <div id={headingId} className="faq-heading-wrap">
              <TextReveal
                as={headingAs}
                className="faq-heading"
                duration={faqMotionConfig.faqHeadingDuration}
                stagger={faqMotionConfig.faqHeadingStagger}
                start="top 84%"
                disabled={effectiveReduced}
              >
                {faqConfig.intro.headline}
              </TextReveal>
            </div>
            <Reveal disabled={effectiveReduced} distance={18} duration={0.65} delay={0.08}>
              <p className="faq-intro-copy">{faqConfig.intro.supportingCopy}</p>
            </Reveal>

            <div className="faq-intro-contact">
              <p className="faq-intro-contact-label">{faqConfig.intro.contactPrompt}</p>
              <TransitionLink
                href={contactHref}
                transitionTitle="Contact"
                disableTransition={disableTransition}
                className="ds-link-underline faq-intro-contact-link"
              >
                <span>{faqConfig.intro.contactLabel}</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0"
                  strokeWidth={ICON_STROKE_WIDTH}
                  aria-hidden="true"
                />
              </TransitionLink>
            </div>
          </div>

          {/* Right 65%: Category Filter Pills, Optional Search, Result Count & Accordion */}
          <div className="faq-content-col">
            {data.showCategories || data.showSearch ? (
              <div className="faq-controls">
                {data.showCategories ? (
                  <div
                    role="group"
                    aria-label="Filter questions by category"
                    className="faq-category-list"
                    data-faq-category-filter=""
                  >
                    <button
                      type="button"
                      aria-pressed={activeCategory === "all"}
                      onClick={() => handleCategoryChange("all")}
                      className={cn(
                        "faq-cat-pill",
                        activeCategory === "all" && "faq-cat-pill--active"
                      )}
                    >
                      <span>All</span>
                      {faqConfig.categories.showCounts ? (
                        <span className="faq-cat-count" aria-hidden="true">
                          {data.totalPublishedCount}
                        </span>
                      ) : null}
                    </button>
                    {data.categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={activeCategory === cat.id}
                        onClick={() => handleCategoryChange(cat.id)}
                        className={cn(
                          "faq-cat-pill",
                          activeCategory === cat.id && "faq-cat-pill--active"
                        )}
                      >
                        <span>{cat.shortLabel}</span>
                        {faqConfig.categories.showCounts ? (
                          <span className="faq-cat-count" aria-hidden="true">
                            {cat.count}
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                ) : null}

                {data.showSearch ? (
                  <div className="faq-search-wrap" data-faq-search="">
                    <label htmlFor={searchInputId} className="sr-only">
                      Search frequently asked questions
                    </label>
                    <Search
                      className="faq-search-icon h-4 w-4"
                      strokeWidth={ICON_STROKE_WIDTH}
                      aria-hidden="true"
                    />
                    <input
                      id={searchInputId}
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape" && searchQuery) {
                          e.stopPropagation();
                          setSearchQuery("");
                        }
                      }}
                      placeholder={faqConfig.search.placeholder}
                      className="faq-search-input"
                    />
                    {searchQuery ? (
                      <button
                        type="button"
                        aria-label="Clear search query"
                        onClick={() => setSearchQuery("")}
                        className="faq-search-clear"
                      >
                        <X className="h-4 w-4" strokeWidth={ICON_STROKE_WIDTH} aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                ) : null}

                <p className="faq-result-count" role="status" aria-live="polite">
                  {visibleItems.length === 1
                    ? "Showing 1 question"
                    : `Showing ${visibleItems.length} of ${data.totalPublishedCount} questions`}
                </p>
              </div>
            ) : null}

            {visibleItems.length === 0 ? (
              <div className="faq-empty-state" data-faq-empty-state="">
                <p className="faq-empty-title">{faqConfig.emptyState.title}</p>
                <p className="faq-empty-desc">{faqConfig.emptyState.description}</p>
                <div className="faq-empty-actions">
                  <button type="button" onClick={handleResetFilters} className="faq-reset-btn">
                    {faqConfig.emptyState.resetLabel}
                  </button>
                  {faqConfig.emptyState.showContactLink ? (
                    <TransitionLink
                      href={contactHref}
                      transitionTitle="Contact"
                      disableTransition={disableTransition}
                      className="srv-inline-skills-link"
                    >
                      <span>{faqConfig.emptyState.contactLabel}</span>
                      <ArrowUpRight
                        className="h-4 w-4 shrink-0"
                        strokeWidth={ICON_STROKE_WIDTH}
                        aria-hidden="true"
                      />
                    </TransitionLink>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="faq-accordion-list" data-faq-accordion="">
                {visibleItems.map((item) => (
                  <FAQRow
                    key={item.id}
                    item={item}
                    headingAs={itemHeadingAs}
                    isExpanded={accordionState.expandedIds.includes(item.id)}
                    isEnhanced={isEnhanced}
                    useRegionRole={useRegionRole}
                    disableMotion={effectiveReduced}
                    disableTransition={disableTransition}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
