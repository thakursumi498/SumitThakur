import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = process.cwd();

function readProjectFile(relativePath: string): string {
  return fs.readFileSync(path.join(ROOT, relativePath), "utf8");
}

test("Responsive design tokens centralize touch targets, safe areas, and fluid typography", () => {
  const tokens = readProjectFile("src/styles/tokens.css");
  assert.match(tokens, /--touch-target-min:\s*2\.75rem;/);
  assert.match(tokens, /--safe-top:\s*env\(safe-area-inset-top/);
  assert.match(tokens, /--safe-right:\s*env\(safe-area-inset-right/);
  assert.match(tokens, /--safe-bottom:\s*env\(safe-area-inset-bottom/);
  assert.match(tokens, /--safe-left:\s*env\(safe-area-inset-left/);
  assert.match(tokens, /--container-padding:\s*clamp\(/);
});

test("Root viewport preserves pinch-to-zoom and enables safe-area viewportFit cover", () => {
  const layout = readProjectFile("src/app/layout.tsx");
  assert.match(layout, /viewportFit:\s*"cover"/);
  assert.doesNotMatch(layout, /userScalable:\s*false/);
  assert.doesNotMatch(layout, /maximumScale:\s*1\b/);
});

test("Global stylesheet never conceals layout bugs with html/body overflow-x: hidden", () => {
  const globals = readProjectFile("src/app/globals.css");
  assert.doesNotMatch(globals, /overflow-x:\s*hidden/);
});

test("Global circular magnetic CTA styles live in interactions.css so every route renders visible CTA circles", () => {
  const interactions = readProjectFile("src/styles/interactions.css");
  const intro = readProjectFile("src/styles/introduction.css");

  assert.match(interactions, /\.circular-magnetic-cta\s*\{/);
  assert.match(interactions, /\.circular-magnetic-cta--blue\s*\{/);
  assert.match(interactions, /\.circular-magnetic-cta--charcoal\s*\{/);
  assert.doesNotMatch(intro, /\.circular-magnetic-cta\s*\{/);
});

test("Text, search, and select inputs stay >= 16px (1rem) to prevent iOS Safari focus zoom", () => {
  const mi = readProjectFile("src/styles/microinteractions.css");
  const skills = readProjectFile("src/styles/skills.css");
  const faq = readProjectFile("src/styles/faq-collaboration.css");
  const eco = readProjectFile("src/styles/technology-ecosystem.css");
  const contact = readProjectFile("src/styles/contact.css");

  assert.match(mi, /\.mi-cmd-input\s*\{[\s\S]*?font-size:\s*1rem;/);
  assert.match(skills, /\.sk-search-input\s*\{[\s\S]*?font-size:\s*1rem;/);
  assert.match(faq, /\.faq-search-input\s*\{[\s\S]*?font-size:\s*1rem;/);
  assert.match(eco, /\.eco-finder-input\s*\{[\s\S]*?font-size:\s*1rem;/);
  assert.match(eco, /\.eco-select\s*\{[\s\S]*?font-size:\s*1rem;/);
  assert.match(contact, /\.ct-input,\s*\.ct-textarea\s*\{[\s\S]*?font-size:\s*clamp\(1\.05rem/);
});

test("Custom cursor and magnetic attraction gate on actual pointer capability rather than viewport width", () => {
  const cursor = readProjectFile("src/components/interactions/CursorProvider.tsx");
  const magnetic = readProjectFile("src/components/interactions/Magnetic.tsx");

  assert.match(cursor, /capabilities\.hasFinePointer\s*&&\s*capabilities\.canHover/);
  assert.match(magnetic, /capabilities\.hasFinePointer\s*&&\s*capabilities\.canHover/);
});

test("Route-specific mobile, tablet, landscape, and narrow-screen refinements stay wired", () => {
  const nav = readProjectFile("src/styles/navigation.css");
  const mi = readProjectFile("src/styles/microinteractions.css");
  const filters = readProjectFile("src/styles/project-filters.css");
  const playgroundCss = readProjectFile("src/styles/playground.css");
  const draggableTsx = readProjectFile("src/components/playground/DraggableComposition.tsx");
  const resumeCss = readProjectFile("src/styles/resume.css");
  const resumeSkillsTsx = readProjectFile("src/components/resume/ResumeSkillsSection.tsx");
  const aboutCss = readProjectFile("src/styles/about.css");
  const footerCss = readProjectFile("src/styles/footer.css");

  // Phone landscape nav drawer safety
  assert.match(nav, /@media\s*\(max-height:\s*31\.25rem\)/);
  // Mobile Command Palette bottom sheet + coarse-pointer touch targets
  assert.match(mi, /@media\s*\(max-width:\s*39\.99rem\)/);
  assert.match(mi, /@media\s*\(pointer:\s*coarse\)/);
  // Single-row narrow-phone horizontal Work filter scroll strip
  assert.match(filters, /@media\s*\(max-width:\s*35\.99rem\)[\s\S]*?overflow-x:\s*auto;/);
  // Narrow Playground non-overflowing controls & non-overlapping draggable cards
  assert.match(playgroundCss, /@media\s*\(max-width:\s*26\.25rem\)/);
  assert.match(draggableTsx, /if\s*\(stageWidth\s*<\s*360\)/);
  // Single-group Resume Technical Scope full-width span & mobile scroll fade
  assert.match(resumeSkillsTsx, /data-single-group=\{skills\.categories\.length\s*===\s*1/);
  assert.match(resumeCss, /\.res-skills-grid\[data-single-group="true"\]/);
  // Balanced tablet portrait 2-column About composition at 48rem (768px)
  assert.match(aboutCss, /@media\s*\(min-width:\s*48rem\)[\s\S]*?data-has-portrait="true"/);
  // Compact single-line narrow footer CV pill & coarse-pointer targets
  assert.match(footerCss, /@media\s*\(max-width:\s*24rem\)[\s\S]*?\.gf-pill-action/);
});
