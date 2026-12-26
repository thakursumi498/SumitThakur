import { navigationItems } from "@/config/navigation";
import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import { getPublishedProjects } from "@/lib/projects/getPublishedProjects";
import { featureFlags, type PortfolioFeatureFlags } from "./feature-flags";

export type CommandItemGroup = "Navigation" | "Projects" | "Actions" | "Social";

export type CommandActionKind =
  "navigate" | "download-cv" | "copy-email" | "copy-resume-url" | "external-url" | "toggle-motion";

export interface CommandPaletteItem {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly group: CommandItemGroup;
  readonly kind: CommandActionKind;
  readonly href?: string;
  readonly value?: string;
  readonly keywords: readonly string[];
  readonly shortcutHint?: string;
}

export interface KeyboardEventLike {
  readonly key: string;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
}

/**
 * Matches `Cmd+K` (macOS) or `Ctrl+K` (Windows/Linux) without stray Alt/Shift modifiers.
 */
export function isCommandPaletteShortcut(event: KeyboardEventLike): boolean {
  if (event.altKey || event.shiftKey) return false;
  const hasModifier = event.metaKey || event.ctrlKey;
  if (!hasModifier) return false;
  return event.key.toLowerCase() === "k";
}

/**
 * Checks whether an event target is an editable text control where single-key shortcuts
 * must never interfere with typing.
 */
export function isEditableElement(target: EventTarget | null): boolean {
  if (!target || typeof target !== "object") return false;
  const el = target as { tagName?: string; isContentEditable?: boolean };
  if (el.isContentEditable) return true;
  const tag = el.tagName?.toUpperCase();
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/**
 * Builds the verified, honest list of Command Palette routes and actions (Section 25).
 *
 * - Includes only existing enabled routes (omits `/playground` if `playgroundEnabled === false`).
 * - Includes Copy Email, Visit GitHub, and Visit LinkedIn STRICTLY when verified public values
 *   exist in `siteConfig` (never exposing fake or unconfigured placeholders).
 * - Exposes Download CV (when static PDF path is configured), Copy Resume Link, and Motion toggle.
 */
export function buildCommandPaletteItems(options?: {
  readonly flags?: Partial<PortfolioFeatureFlags>;
  readonly resumePdfAvailable?: boolean;
  readonly isReducedMotion?: boolean;
  readonly email?: string | null;
  readonly githubUrl?: string | null;
  readonly linkedinUrl?: string | null;
}): readonly CommandPaletteItem[] {
  const playgroundEnabled = options?.flags?.playgroundEnabled ?? featureFlags.playgroundEnabled;
  const items: CommandPaletteItem[] = [];

  for (const nav of navigationItems) {
    if (nav.id === "playground" && !playgroundEnabled) continue;
    items.push({
      id: `nav-${nav.id}`,
      label: nav.label,
      description: nav.description,
      group: "Navigation",
      kind: "navigate",
      href: nav.href,
      keywords: [nav.id, nav.label.toLowerCase(), nav.href.replace("/", "") || "index"],
    });
  }

  for (const project of getPublishedProjects()) {
    items.push({
      id: `project-${project.slug}`,
      label: project.title,
      description: project.summary,
      group: "Projects",
      kind: "navigate",
      href: `/work/${project.slug}`,
      keywords: [
        project.slug,
        project.title.toLowerCase(),
        project.category.toLowerCase(),
        "project",
        "case study",
      ],
    });
  }

  // Verified / configured actions
  const hasResumePdf = options?.resumePdfAvailable ?? Boolean(resumeConfig.document.filePath);
  if (hasResumePdf) {
    items.push({
      id: "action-download-cv",
      label:
        resumeConfig.document.status === "draft" ? "Download Draft CV (PDF)" : "Download CV (PDF)",
      description: "Save the ATS-oriented PDF resume directly.",
      group: "Actions",
      kind: "download-cv",
      href: resumeConfig.document.filePath,
      keywords: ["cv", "resume", "pdf", "download"],
    });
  }

  items.push({
    id: "action-copy-resume-url",
    label: "Copy resume link",
    description: "Copy a shareable URL to the web resume page.",
    group: "Actions",
    kind: "copy-resume-url",
    href: "/resume",
    keywords: ["copy", "share", "resume", "link", "url"],
  });

  const verifiedEmail =
    options?.email !== undefined
      ? options.email
      : siteConfig.contact.email.status === "verified"
        ? siteConfig.contact.email.value
        : null;

  if (verifiedEmail) {
    items.push({
      id: "action-copy-email",
      label: "Copy professional email",
      description: verifiedEmail,
      group: "Actions",
      kind: "copy-email",
      value: verifiedEmail,
      keywords: ["email", "mail", "copy", "contact"],
    });
  }

  items.push({
    id: "action-toggle-motion",
    label: options?.isReducedMotion
      ? "Motion: Switch to system standard"
      : "Motion: Enable reduced motion",
    description: "Toggle optional decorative motion and WebGL animations.",
    group: "Actions",
    kind: "toggle-motion",
    keywords: ["motion", "reduced", "accessibility", "a11y", "animation", "webgl"],
  });

  const githubSocial = siteConfig.socials.find((s) => s.id === "github");
  const githubHref =
    options?.githubUrl !== undefined
      ? options.githubUrl
      : githubSocial?.status === "verified"
        ? githubSocial.href
        : null;

  if (githubHref) {
    items.push({
      id: "social-github",
      label: "Visit GitHub",
      description: "Open Sumit Thakur's verified GitHub profile in a new tab.",
      group: "Social",
      kind: "external-url",
      href: githubHref,
      keywords: ["github", "code", "repos", "open source"],
    });
  }

  const linkedinSocial = siteConfig.socials.find((s) => s.id === "linkedin");
  const linkedinHref =
    options?.linkedinUrl !== undefined
      ? options.linkedinUrl
      : linkedinSocial?.status === "verified"
        ? linkedinSocial.href
        : null;

  if (linkedinHref) {
    items.push({
      id: "social-linkedin",
      label: "Visit LinkedIn",
      description: "Open Sumit Thakur's verified LinkedIn profile in a new tab.",
      group: "Social",
      kind: "external-url",
      href: linkedinHref,
      keywords: ["linkedin", "profile", "career", "network"],
    });
  }

  return items;
}

/**
 * Filters command palette entries cleanly by normalized query across label,
 * description, group, and keywords.
 */
export function filterCommandPaletteItems(
  items: readonly CommandPaletteItem[],
  query: string
): readonly CommandPaletteItem[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return items;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    const haystack = [item.label, item.description, item.group, ...item.keywords]
      .join(" ")
      .toLowerCase();
    return tokens.every((token) => haystack.includes(token));
  });
}
