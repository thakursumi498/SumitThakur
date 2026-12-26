import type { Project } from "@/types";
import { aiVoiceCallingAgentProject } from "./ai-voice-calling-agent";
import { oopsWeDidItProject } from "./oops-we-did-it";
import { portmicProject } from "./portmic";
import { property25Project } from "./property25";
import { relayProject } from "./relay";
import { staffsphereProject } from "./staffsphere";

/**
 * Single Canonical Project Registry (Prompt 17 Section 5–6).
 *
 * Every public and static surface in the portfolio — Homepage Selected Work,
 * Featured counts, `/work` archive, category filters, floating previews,
 * dynamic `/work/[slug]` case studies, next-project navigation, and `/sitemap.xml`
 * — reads strictly from this registry via `src/lib/projects/`.
 *
 * Adding a new project:
 * 1. Author `src/content/projects/<slug>.ts` using `defineProject(...)`.
 * 2. Register it in `PROJECT_REGISTRY` below.
 * 3. Run `npm run test:projects` to validate schema, slugs, categories, URLs, and ordering.
 */
export const PROJECT_REGISTRY: readonly Project[] = Object.freeze([
  staffsphereProject,
  relayProject,
  property25Project,
  aiVoiceCallingAgentProject,
  portmicProject,
  oopsWeDidItProject,
]);

export {
  staffsphereProject,
  relayProject,
  property25Project,
  aiVoiceCallingAgentProject,
  portmicProject,
  oopsWeDidItProject,
};
