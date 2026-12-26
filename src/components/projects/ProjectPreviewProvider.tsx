"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { homepageProjectPreviewConfig } from "@/config/homepage";
import { useProjectHover } from "@/hooks/useProjectHover";
import { useProjectPreviewPosition } from "@/hooks/useProjectPreviewPosition";
import { animatePreviewReelIndex, animatePreviewVisibility } from "@/lib/animations";
import {
  getCachedImageEffectSignals,
  imageEffectsConfig,
  resolveImageEffectPolicy,
  transitionPreviewLifecycle,
} from "@/lib/effects";
import { getProjectPreviewMedia } from "@/lib/projects/projectListing";
import type { PreviewLifecycleState, ProjectListing } from "@/types";
import { ProjectPreviewImage } from "./ProjectPreviewImage";

const ProjectHoverPreviewShader = dynamic(
  () => import("@/components/effects/ProjectHoverPreviewShader"),
  {
    ssr: false,
    loading: () => null,
  }
);

export interface ProjectPreviewContextValue {
  projects: readonly ProjectListing[];
  activeProjectId: string | null;
  activeIndex: number;
  isPreviewVisible: boolean;
  isInteractiveHoverEnabled: boolean;
  lifecycleState: PreviewLifecycleState;
  handleProjectEnter: (project: ProjectListing, clientX?: number, clientY?: number) => void;
  handleListLeave: () => void;
  clearActiveProject: () => void;
}

const DEFAULT_PROJECT_PREVIEW_CONTEXT: ProjectPreviewContextValue = {
  projects: [],
  activeProjectId: null,
  activeIndex: -1,
  isPreviewVisible: false,
  isInteractiveHoverEnabled: false,
  lifecycleState: "idle",
  handleProjectEnter: () => {},
  handleListLeave: () => {},
  clearActiveProject: () => {},
};

const ProjectPreviewContext = createContext<ProjectPreviewContextValue>(
  DEFAULT_PROJECT_PREVIEW_CONTEXT
);

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export interface ProjectPreviewProviderProps {
  projects: readonly ProjectListing[];
  children: ReactNode;
  /** Optional container ref for scroll-away hover dismissal */
  listRef?: React.RefObject<HTMLElement | null>;
  /** Custom desktop preview width in pixels (defaults to 400px) */
  widthPx?: number;
  /** Disable floating preview completely (e.g. reduced-motion or gallery preview) */
  disabled?: boolean;
}

/**
 * Single shared portal-mounted floating project preview coordinator
 * (Prompt 15 Sections 11–17 + Phase 8.2 Sections 09–12, 14–15, 21–24).
 *
 * Architectural guarantees:
 * - Mounts ONE floating preview into `document.body` via `createPortal` so Lenis & transformed
 *   ancestors never shift `position: fixed` viewport coordinates.
 * - Tracks an explicit 5-state preview lifecycle (`idle`, `entering`, `active`, `switching`,
 *   `leaving`) to eliminate stuck states during rapid hovering, filter changes, or navigation.
 * - Lazily activates ONE shared WebGL GLSL transition canvas (`ProjectHoverPreviewShader`) on
 *   first desktop hover over the DOM `ProjectPreviewImage` reel — zero initial-load WebGL cost,
 *   zero per-card WebGL contexts, and seamless automatic DOM fallback if WebGL is unavailable.
 * - Coordinates `CursorProvider`'s circular `#455CE9` `"View"` cursor (`z-cursor: 60`) cleanly
 *   above the floating preview (`z-preview: 20`).
 */
export function ProjectPreviewProvider({
  projects,
  children,
  listRef,
  widthPx = homepageProjectPreviewConfig.width,
  disabled = false,
}: ProjectPreviewProviderProps) {
  const isClient = useIsClient();
  const { isReducedMotion } = useAnimationContext();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const windowRef = useRef<HTMLDivElement | null>(null);
  const reelRef = useRef<HTMLDivElement | null>(null);
  const wasVisibleForReelRef = useRef(false);

  const [lifecycleState, setLifecycleState] = useState<PreviewLifecycleState>("idle");
  const [hasRequestedShader, setHasRequestedShader] = useState(false);
  const [shaderFailed, setShaderFailed] = useState(false);

  const heightPx = Math.round(widthPx / homepageProjectPreviewConfig.aspectRatio);

  const {
    activeProjectId,
    activeIndex,
    isPreviewVisible,
    isInteractiveHoverEnabled,
    entryPointRef,
    handleProjectEnter: baseHandleProjectEnter,
    handleListLeave: baseHandleListLeave,
    clearActiveProject: baseClearActiveProject,
  } = useProjectHover({
    projects,
    disabled,
    listRef,
  });

  const handleProjectEnter = useCallback(
    (project: ProjectListing, clientX?: number, clientY?: number) => {
      baseHandleProjectEnter(project, clientX, clientY);
      setHasRequestedShader(true);
      setLifecycleState((current) => {
        if (current === "idle" || current === "leaving") {
          return transitionPreviewLifecycle(current, "enter");
        }
        if (project.id !== activeProjectId) {
          return transitionPreviewLifecycle(current, "switch");
        }
        return current;
      });
    },
    [baseHandleProjectEnter, activeProjectId]
  );

  const handleListLeave = useCallback(() => {
    baseHandleListLeave();
    setLifecycleState((current) => transitionPreviewLifecycle(current, "leave"));
  }, [baseHandleListLeave]);

  const clearActiveProject = useCallback(() => {
    baseClearActiveProject();
    setLifecycleState((current) => transitionPreviewLifecycle(current, "reset"));
  }, [baseClearActiveProject]);

  const handleShaderFallback = useCallback(() => {
    setShaderFailed(true);
  }, []);

  const handleShaderTransitionComplete = useCallback(() => {
    setLifecycleState((current) => transitionPreviewLifecycle(current, "switched"));
  }, []);

  const canRenderPortal = isClient && isInteractiveHoverEnabled && projects.length > 0;
  // Mount the floating preview portal only after first hover so below-the-fold project thumbnails
  // and WebGL shader chunks never download during initial homepage or archive cold load.
  const shouldMountPortal = canRenderPortal && hasRequestedShader;

  const activeProject =
    activeIndex >= 0 && activeIndex < projects.length ? projects[activeIndex] : null;
  const activePreviewSrc = activeProject
    ? (getProjectPreviewMedia(activeProject)?.src ?? null)
    : null;

  // Resolve WebGL shader policy strictly after first desktop hover to keep initial load at 0 WebGL
  const shaderPolicy =
    shouldMountPortal && !shaderFailed && !isReducedMotion
      ? resolveImageEffectPolicy(getCachedImageEffectSignals(isReducedMotion), {
          surface: "hoverPreview",
          variant: imageEffectsConfig.effectVariant,
          qualityMode: imageEffectsConfig.qualityMode,
        })
      : null;

  const isShaderActive = Boolean(shaderPolicy?.useWebGL);

  useProjectPreviewPosition({
    rootRef,
    widthPx,
    heightPx,
    enabled: shouldMountPortal,
    isVisible: isPreviewVisible,
    entryPointRef,
  });

  // Entrance / exit scale + opacity animation synchronized with preview lifecycle
  useEffect(() => {
    const win = windowRef.current;
    if (!win || !shouldMountPortal) return;

    const tween = animatePreviewVisibility(win, isPreviewVisible, {
      enterDuration: imageEffectsConfig.hoverDuration ?? homepageProjectPreviewConfig.enterDuration,
      exitDuration: imageEffectsConfig.exitDuration ?? homepageProjectPreviewConfig.exitDuration,
      onComplete: () => {
        setLifecycleState((current) =>
          transitionPreviewLifecycle(current, isPreviewVisible ? "entered" : "left")
        );
      },
    });

    return () => {
      tween.kill();
    };
  }, [isPreviewVisible, shouldMountPortal]);

  // Vertical DOM reel fallback transition: snaps cleanly on fresh entrance & slides between rows
  useEffect(() => {
    const reel = reelRef.current;
    if (!reel || !shouldMountPortal) {
      wasVisibleForReelRef.current = false;
      return;
    }

    if (isPreviewVisible && activeIndex >= 0) {
      const isFreshEntrance = !wasVisibleForReelRef.current;
      animatePreviewReelIndex(reel, activeIndex, {
        immediate: isFreshEntrance,
        duration: homepageProjectPreviewConfig.imageTransitionDuration,
      });
    }

    wasVisibleForReelRef.current = isPreviewVisible;
  }, [activeIndex, isPreviewVisible, shouldMountPortal]);

  const contextValue = useMemo<ProjectPreviewContextValue>(
    () => ({
      projects,
      activeProjectId,
      activeIndex,
      isPreviewVisible,
      isInteractiveHoverEnabled,
      lifecycleState,
      handleProjectEnter,
      handleListLeave,
      clearActiveProject,
    }),
    [
      projects,
      activeProjectId,
      activeIndex,
      isPreviewVisible,
      isInteractiveHoverEnabled,
      lifecycleState,
      handleProjectEnter,
      handleListLeave,
      clearActiveProject,
    ]
  );

  return (
    <ProjectPreviewContext.Provider value={contextValue}>
      {children}

      {shouldMountPortal
        ? createPortal(
            <div
              ref={rootRef}
              aria-hidden="true"
              data-selected-work-preview=""
              data-preview-visible={isPreviewVisible ? "true" : "false"}
              data-preview-lifecycle={lifecycleState}
              data-preview-shader={isShaderActive ? "webgl" : "css-reel"}
              data-preview-project={activeProjectId ?? ""}
              className="project-preview-portal"
            >
              <div className="project-preview-center">
                <div
                  ref={windowRef}
                  className="project-preview-window"
                  style={{ width: `${widthPx}px`, height: `${heightPx}px` }}
                >
                  <div ref={reelRef} className="project-preview-reel">
                    {projects.map((project, index) => (
                      <div key={project.id} className="h-full w-full">
                        <ProjectPreviewImage
                          project={project}
                          media={getProjectPreviewMedia(project)}
                          index={index}
                          total={projects.length}
                          decorative
                          sizes={`${widthPx}px`}
                        />
                      </div>
                    ))}
                  </div>

                  {isShaderActive && shaderPolicy ? (
                    <ProjectHoverPreviewShader
                      activeSrc={activePreviewSrc}
                      activeIndex={activeIndex}
                      isVisible={isPreviewVisible}
                      widthPx={widthPx}
                      heightPx={heightPx}
                      allowChromatic={shaderPolicy.allowChromatic}
                      dprCap={shaderPolicy.dprCap}
                      distortionScale={shaderPolicy.distortionScale}
                      onTransitionComplete={handleShaderTransitionComplete}
                      onFallback={handleShaderFallback}
                    />
                  ) : null}
                </div>
              </div>
            </div>,
            document.body
          )
        : null}
    </ProjectPreviewContext.Provider>
  );
}

export function useProjectPreviewContext(): ProjectPreviewContextValue {
  return useContext(ProjectPreviewContext);
}
