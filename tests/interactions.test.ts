import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { getEnabledPlaygroundExperiments, PLAYGROUND_EXPERIMENTS } from "@/data/experiments";
import {
  resolveActiveRouteId,
  resolveRouteNavigationAppearance,
  resolveRouteTransitionTitle,
} from "@/lib/animations/navigation";
import {
  buildCommandPaletteItems,
  clearAllToasts,
  dismissToast,
  featureFlags,
  filterCommandPaletteItems,
  getToastsSnapshot,
  isCommandPaletteShortcut,
  isEditableElement,
  isFeatureEnabled,
  microinteractionConfig,
  resolveEffectiveReducedMotion,
  showToast,
} from "@/lib/interactions";

describe("Phase 8.4 — Feature Flags & Microinteraction Design System", () => {
  it("enforces silent-by-default audio and conservative timing tokens", () => {
    assert.equal(featureFlags.soundEnabled, false);
    assert.equal(featureFlags.playgroundEnabled, true);
    assert.equal(featureFlags.commandPaletteEnabled, true);
    assert.equal(featureFlags.easterEggsEnabled, true);
    assert.equal(featureFlags.customCursorEnabled, true);
    assert.equal(featureFlags.microinteractionsEnabled, true);
    assert.equal(featureFlags.webglEnabled, true);

    assert.equal(isFeatureEnabled("playgroundEnabled", { playgroundEnabled: false }), false);
    assert.equal(isFeatureEnabled("soundEnabled"), false);

    assert.ok(microinteractionConfig.timing.hoverDurationSec <= 0.35);
    assert.ok(microinteractionConfig.timing.pressDurationSec <= 0.2);
    assert.ok(
      microinteractionConfig.scale.pressScale >= 0.95 && microinteractionConfig.scale.pressScale < 1
    );
    assert.equal(microinteractionConfig.magnetic.formControlMagnetic, false);
  });

  it("never weakens system prefers-reduced-motion via user motion preference", () => {
    assert.equal(resolveEffectiveReducedMotion(true, "system"), true);
    assert.equal(resolveEffectiveReducedMotion(true, "reduced"), true);
    assert.equal(resolveEffectiveReducedMotion(false, "reduced"), true);
    assert.equal(resolveEffectiveReducedMotion(false, "system"), false);
  });
});

describe("Phase 8.4 — Command Palette Shortcuts, Search & Action Filtering", () => {
  it("matches Cmd+K and Ctrl+K accurately while rejecting modified/unmodified keys", () => {
    assert.equal(
      isCommandPaletteShortcut({
        key: "k",
        metaKey: true,
        ctrlKey: false,
        altKey: false,
        shiftKey: false,
      }),
      true
    );
    assert.equal(
      isCommandPaletteShortcut({
        key: "K",
        metaKey: false,
        ctrlKey: true,
        altKey: false,
        shiftKey: false,
      }),
      true
    );
    assert.equal(
      isCommandPaletteShortcut({
        key: "k",
        metaKey: false,
        ctrlKey: false,
        altKey: false,
        shiftKey: false,
      }),
      false
    );
    assert.equal(
      isCommandPaletteShortcut({
        key: "k",
        metaKey: true,
        ctrlKey: false,
        altKey: true,
        shiftKey: false,
      }),
      false
    );
    assert.equal(
      isCommandPaletteShortcut({
        key: "p",
        metaKey: true,
        ctrlKey: false,
        altKey: false,
        shiftKey: false,
      }),
      false
    );

    assert.equal(isEditableElement({ tagName: "INPUT" } as unknown as EventTarget), true);
    assert.equal(isEditableElement({ tagName: "TEXTAREA" } as unknown as EventTarget), true);
    assert.equal(
      isEditableElement({ tagName: "DIV", isContentEditable: true } as unknown as EventTarget),
      true
    );
    assert.equal(isEditableElement({ tagName: "BUTTON" } as unknown as EventTarget), false);
  });

  it("omits unavailable email/social actions honestly and respects playgroundEnabled flag", () => {
    const defaultItems = buildCommandPaletteItems();
    assert.ok(defaultItems.some((item) => item.id === "nav-playground"));
    assert.ok(defaultItems.some((item) => item.id === "project-staffsphere"));
    assert.ok(defaultItems.some((item) => item.id === "action-download-cv"));
    assert.ok(defaultItems.some((item) => item.id === "action-copy-resume-url"));
    assert.ok(defaultItems.some((item) => item.id === "action-toggle-motion"));
    // Draft/unconfigured email & socials must stay hidden
    assert.equal(
      defaultItems.some((item) => item.id === "action-copy-email"),
      false
    );
    assert.equal(
      defaultItems.some((item) => item.id === "social-github"),
      false
    );
    assert.equal(
      defaultItems.some((item) => item.id === "social-linkedin"),
      false
    );

    // When playground is disabled, /playground disappears cleanly
    const noPlayground = buildCommandPaletteItems({ flags: { playgroundEnabled: false } });
    assert.equal(
      noPlayground.some((item) => item.id === "nav-playground"),
      false
    );

    // When verified channels are supplied, they appear cleanly
    const withVerified = buildCommandPaletteItems({
      email: "sumit@example.com",
      githubUrl: "https://github.com/sumit",
      linkedinUrl: "https://linkedin.com/in/sumit",
    });
    assert.ok(withVerified.some((item) => item.id === "action-copy-email"));
    assert.ok(withVerified.some((item) => item.id === "social-github"));
    assert.ok(withVerified.some((item) => item.id === "social-linkedin"));

    // Multi-token search filtering
    const filtered = filterCommandPaletteItems(defaultItems, "resume pdf");
    assert.ok(filtered.some((item) => item.id === "action-download-cv"));
    assert.equal(filterCommandPaletteItems(defaultItems, "nonexistent-xyz").length, 0);
  });
});

describe("Phase 8.4 — Toast Notification Deduplication & Cleanup", () => {
  it("deduplicates active notifications, caps count at 3, and supports dismissal", () => {
    clearAllToasts();

    const firstId = showToast({ kind: "success", title: "Link copied", durationMs: 0 });
    const dupId = showToast({ kind: "success", title: "Link copied", durationMs: 0 });
    assert.equal(firstId, dupId);
    assert.equal(getToastsSnapshot().length, 1);

    showToast({ kind: "info", title: "Second", durationMs: 0 });
    showToast({ kind: "warning", title: "Third", durationMs: 0 });
    showToast({ kind: "error", title: "Fourth", durationMs: 0 });
    assert.equal(getToastsSnapshot().length, 3);

    dismissToast(firstId);
    assert.equal(
      getToastsSnapshot().some((t) => t.id === firstId),
      false
    );
    clearAllToasts();
    assert.equal(getToastsSnapshot().length, 0);
  });
});

describe("Phase 8.4 — Creative Playground Registry & Route Integration", () => {
  it("validates all 5 personal experiments and /playground route registration", () => {
    const enabled = getEnabledPlaygroundExperiments();
    assert.equal(enabled.length, 5);

    const ids = new Set<string>();
    const slugs = new Set<string>();

    for (const exp of PLAYGROUND_EXPERIMENTS) {
      assert.equal(exp.isPersonalDemo, true);
      assert.ok(!ids.has(exp.id), `Duplicate experiment id: ${exp.id}`);
      assert.ok(!slugs.has(exp.slug), `Duplicate experiment slug: ${exp.slug}`);
      ids.add(exp.id);
      slugs.add(exp.slug);
      assert.ok(exp.technologies.length >= 2);
      assert.ok(exp.accessibilityNotes.trim().length > 12);

      if (exp.previewAsset) {
        const diskPath = path.join(process.cwd(), "public", exp.previewAsset.replace(/^\/+/, ""));
        assert.ok(fs.existsSync(diskPath), `Missing preview asset: ${exp.previewAsset}`);
      }
    }

    assert.equal(resolveActiveRouteId("/playground"), "playground");
    assert.equal(resolveRouteNavigationAppearance("/playground"), "light");
    assert.equal(resolveRouteTransitionTitle("/playground"), "Playground");
  });
});
