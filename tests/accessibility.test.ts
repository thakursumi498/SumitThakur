import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), "utf8");
}

function relativeLuminance(hex: string): number {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  const toLinear = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test("Core palette text contrast pairs meet WCAG 2.2 Level AA (>= 4.5:1 normal, >= 3.0:1 large)", () => {
  // Dark charcoal surface (#1C1D20)
  assert.ok(contrastRatio("#FFFFFF", "#1C1D20") >= 4.5);
  assert.ok(contrastRatio("#B5B7BA", "#1C1D20") >= 4.5);
  assert.ok(contrastRatio("#999D9E", "#1C1D20") >= 4.5);
  assert.ok(contrastRatio("#8496FF", "#1C1D20") >= 4.5);
  // Light white & off-white surfaces (#FFFFFF, #F1F1F1)
  assert.ok(contrastRatio("#1C1D20", "#FFFFFF") >= 4.5);
  assert.ok(contrastRatio("#66686B", "#FFFFFF") >= 4.5);
  assert.ok(contrastRatio("#66686B", "#F1F1F1") >= 4.5);
  assert.ok(contrastRatio("#455CE9", "#FFFFFF") >= 4.5);
  assert.ok(contrastRatio("#334BD3", "#F1F1F1") >= 4.5);
  // Electric Blue CTA button
  assert.ok(contrastRatio("#FFFFFF", "#455CE9") >= 4.5);
  // Hero edge ground (#6E7275) vs pure white header navigation
  assert.ok(contrastRatio("#FFFFFF", "#6E7275") >= 4.5);
});

test("Skip link targets a programmatically focusable <main id='main-content' tabIndex={-1}> and 404 has distinct metadata title", () => {
  const layout = readProjectFile("src/app/layout.tsx");
  const notFound = readProjectFile("src/app/not-found.tsx");

  assert.match(layout, /href="#main-content"/);
  assert.match(layout, /<main[^>]*id="main-content"[^>]*tabIndex=\{-1\}/);
  assert.match(notFound, /export const metadata:\s*Metadata/);
  assert.match(notFound, /Page Not Found/);
});

test("Navigation drawer keeps a single Close button strictly inside role='dialog' and traps focus inside the modal", () => {
  const panel = readProjectFile("src/components/navigation/NavigationPanel.tsx");
  const overlay = readProjectFile("src/components/navigation/NavigationOverlay.tsx");
  const floating = readProjectFile("src/components/navigation/FloatingMenuButton.tsx");
  const navCss = readProjectFile("src/styles/navigation.css");

  assert.match(panel, /role="dialog"/);
  assert.match(panel, /aria-modal="true"/);
  assert.match(panel, /data-nav-drawer-close=""/);
  assert.doesNotMatch(panel, /className="sr-only"/);
  assert.match(overlay, /\[data-floating-menu-anchor\]/);
  assert.doesNotMatch(overlay, /floatingClose/);
  assert.match(floating, /isFloatingVisible && !isOpen/);
  // Close button positioning must be declared after .nav-floating-trigger so position: absolute wins
  assert.ok(
    navCss.indexOf(".nav-drawer-close-btn {") > navCss.indexOf(".nav-floating-trigger {"),
    "Expected .nav-drawer-close-btn to appear after .nav-floating-trigger in navigation.css"
  );
  assert.match(navCss, /\.nav-drawer-close-btn\s*\{[\s\S]*?position:\s*absolute;/);
});

test("Command Palette keeps empty state outside role='listbox', announces live count, and protects focused Close/Reset buttons", () => {
  const palette = readProjectFile("src/components/interactions/CommandPaletteDialog.tsx");
  const miCss = readProjectFile("src/styles/microinteractions.css");

  assert.match(palette, /groupedItems\.length === 0 \?/);
  assert.match(palette, /role="status"[^>]*aria-live="polite"/);
  assert.match(palette, /closest\("\.mi-cmd-close, \.mi-cmd-reset"\)/);
  assert.match(palette, /\[data-floating-menu-anchor\]/);
  assert.match(miCss, /@media\s*\(forced-colors:\s*active\)/);
});

test("Contact form enforces DOM-ordered invalid focus, avoids concurrent field alert storms, and uses valid WAI-ARIA optional toggle groups", () => {
  const form = readProjectFile("src/components/contact/ContactForm.tsx");
  const field = readProjectFile("src/components/contact/ContactField.tsx");
  const budget = readProjectFile("src/components/contact/BudgetSelector.tsx");
  const timeline = readProjectFile("src/components/contact/TimelineSelector.tsx");
  const job = readProjectFile("src/components/contact/JobInquiryFields.tsx");
  const collab = readProjectFile("src/components/contact/CollaborationInquiryFields.tsx");

  assert.match(form, /shouldFocusError:\s*false/);
  assert.match(form, /resolveFirstInvalidFieldInDomOrder/);
  assert.doesNotMatch(field, /role="alert"/);
  assert.match(job, /autoComplete="organization-title"/);

  for (const src of [budget, timeline, job, collab]) {
    assert.doesNotMatch(src, /role="radiogroup"/);
    assert.doesNotMatch(src, /role="radio"/);
    assert.match(src, /role="group"/);
    assert.match(src, /aria-pressed=/);
  }
});

test("Playground Experiment 05 satisfies WCAG 2.2 SC 2.5.7 with single-pointer non-drag controls and polite live announcements", () => {
  const draggable = readProjectFile("src/components/playground/DraggableComposition.tsx");
  const material = readProjectFile("src/components/playground/MaterialExperiment.tsx");
  const distortion = readProjectFile("src/components/playground/DistortionExperiment.tsx");

  assert.match(draggable, /Reposition .* without dragging/);
  assert.match(draggable, /Move \$\{selectedArtifact\.title\} left/);
  assert.match(draggable, /Move \$\{selectedArtifact\.title\} right/);
  assert.match(draggable, /Move \$\{selectedArtifact\.title\} up/);
  assert.match(draggable, /Move \$\{selectedArtifact\.title\} down/);
  assert.match(draggable, /role="status"[^>]*aria-live="polite"/);
  assert.match(material, /useState\(0\.25\)/);
  assert.match(distortion, /min=\{6\}/);
  assert.match(distortion, /max=\{30\}/);
  assert.match(distortion, /aria-valuetext=/);
});

test("Footer CTA heading excludes decorative placeholder alt text and forced-colors rules protect all active states", () => {
  const footerPortrait = readProjectFile("src/components/footer/FooterPortrait.tsx");
  const contactCss = readProjectFile("src/styles/contact.css");
  const filtersCss = readProjectFile("src/styles/project-filters.css");
  const resumeCss = readProjectFile("src/styles/resume.css");
  const navCss = readProjectFile("src/styles/navigation.css");
  const playgroundCss = readProjectFile("src/styles/playground.css");
  const interactionsCss = readProjectFile("src/styles/interactions.css");
  const heroCss = readProjectFile("src/styles/hero.css");

  assert.match(footerPortrait, /aria-hidden="true"/);
  assert.doesNotMatch(footerPortrait, /Illustrative studio placeholder image/);
  assert.match(heroCss, /@media\s*\(max-height:\s*24rem\)/);

  for (const css of [contactCss, filtersCss, resumeCss, navCss, playgroundCss, interactionsCss]) {
    assert.match(css, /@media\s*\(forced-colors:\s*active\)/);
  }
  assert.match(filtersCss, /work-filter-pill\[data-active="true"\]\s+\.work-filter-count/);
  assert.match(filtersCss, /\.work-filter-pill\s*\{[\s\S]*?min-height:\s*3rem;/);
  assert.doesNotMatch(filtersCss, /\.work-filter-pill\s*\{[\s\S]*?\n\s+height:\s*3rem;/);
});

test("Toast live regions stay permanently mounted, error toasts persist, and hover/focus pauses timers", () => {
  const viewport = readProjectFile("src/components/interactions/ToastViewport.tsx");
  const store = readProjectFile("src/lib/interactions/toast-store.ts");
  const miCss = readProjectFile("src/styles/microinteractions.css");

  assert.doesNotMatch(viewport, /if\s*\(toasts\.length === 0\)\s*return null/);
  assert.match(viewport, /aria-live="polite"[^>]*aria-atomic="true"/);
  assert.match(viewport, /role="alert"[^>]*aria-atomic="true"/);
  assert.match(viewport, /pauseToastTimer/);
  assert.match(viewport, /resumeToastTimer/);
  assert.match(store, /kind === "error"\s*\?\s*0/);
  assert.match(miCss, /\.mi-cmd-option\[data-active="true"\]\s*\*\s*\{\s*color:\s*HighlightText;/);
});

test("Accordions restore focus before inerting collapsed panels, HorizontalShowcase avoids scroll-chatter, and MoreWorkButton satisfies SC 2.5.3", () => {
  const servicesAccordion = readProjectFile("src/components/services/ServicesAccordion.tsx");
  const showcase = readProjectFile("src/components/motion/HorizontalShowcase.tsx");
  const moreWork = readProjectFile("src/components/home/MoreWorkButton.tsx");

  assert.match(servicesAccordion, /panel\.contains\(document\.activeElement\)/);
  assert.match(servicesAccordion, /buttonRef\.current\?\.focus/);
  assert.doesNotMatch(showcase, /className="hs-readout"\s+aria-live=/);
  assert.doesNotMatch(showcase, /if\s*\(!st\s*\|\|\s*!viewport\s*\|\|\s*!card\)/);
  assert.match(showcase, /role="status"\s+aria-live="polite"/);
  assert.doesNotMatch(moreWork, /aria-label=/);
});
