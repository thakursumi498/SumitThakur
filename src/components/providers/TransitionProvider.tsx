"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAnimationContext } from "@/components/animations/AnimationProvider";
import { ProjectRouteCurtain } from "@/components/transitions/ProjectRouteCurtain";
import { projectNavigationConfig, projectTransitionConfig } from "@/config/project-navigation";
import { getWorkArchiveHref } from "@/config/work";
import {
  beginRouteTransitionScroll,
  completeRouteTransitionScroll,
  getActiveScrollLocks,
  subscribeDestinationScroll,
} from "@/lib/animations/scroll";
import type { PageTransitionPhase, PageTransitionState } from "@/types";

interface NavigationOptions {
  title?: string;
  focusOnArrival?: boolean;
  restoreArchive?: boolean;
}

export interface ExtendedPageTransitionState extends PageTransitionState {
  navigate: (href: string, options?: NavigationOptions) => void;
  isTransitioning: boolean;
  workArchiveHref: string;
}

interface ArchiveLocation {
  routeKey: string;
  scrollY: number;
}

interface RouteRequest {
  href: string;
  sourcePath: string;
  title?: string;
  phase: Exclude<PageTransitionPhase, "idle">;
  focusOnArrival?: boolean;
  sourceFocus?: HTMLElement;
  archiveOrigin?: ArchiveLocation;
}

const archivePath = "/work";
const caseStudyPath = /^\/work\/[a-z0-9]+(?:-[a-z0-9]+)*$/;
const PageTransitionContext = createContext<ExtendedPageTransitionState>({
  phase: "idle",
  currentPath: "/",
  targetPath: null,
  isTransitioning: false,
  workArchiveHref: archivePath,
  navigate: () => {},
});

function getInternalDestination(href: string): URL | null {
  if (!href.startsWith("/") || href.startsWith("//")) return null;
  try {
    const url = new URL(href, window.location.origin);
    return url.origin === window.location.origin ? url : null;
  } catch {
    return null;
  }
}

function focusDestinationHeading() {
  const target = document.getElementById(window.location.hash.slice(1));
  const heading = target?.closest("main")
    ? target
    : document.querySelector<HTMLElement>("main h1, main [data-cs-title]");
  if (!heading) return;
  if (!heading.hasAttribute("tabindex")) {
    heading.setAttribute("tabindex", "-1");
    heading.addEventListener("blur", () => heading.removeAttribute("tabindex"), { once: true });
  }
  heading.focus({ preventScroll: true });
}

/** The persistent owner of route requests, the curtain, and the route scroll lock. */
export function TransitionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { isReducedMotion } = useAnimationContext();
  const [frame, setFrame] = useState<RouteRequest | null>(null);
  const [archive, setArchive] = useState<ArchiveLocation | null>(null);
  const requestRef = useRef<RouteRequest | null>(null);
  const pathnameRef = useRef(pathname);
  const deadline = useRef<number | undefined>(undefined);
  const pendingFocus = useRef<(() => void) | undefined>(undefined);

  const showFrame = useCallback((request: RouteRequest) => {
    requestRef.current = request;
    setFrame(request);
  }, []);

  const finish = useCallback((focus?: () => void) => {
    if (!requestRef.current) return;
    requestRef.current = null;
    window.clearTimeout(deadline.current);
    pendingFocus.current = focus;
    setFrame(null);
    completeRouteTransitionScroll();
  }, []);

  useLayoutEffect(() => {
    if (frame || requestRef.current) return;
    const focus = pendingFocus.current;
    pendingFocus.current = undefined;
    focus?.();
  }, [frame]);

  const recover = useCallback(() => {
    const request = requestRef.current;
    const source = request?.sourceFocus;
    if (source && window.location.pathname === request?.sourcePath) {
      finish(() => {
        if (source.isConnected) source.focus({ preventScroll: true });
      });
    } else {
      finish(request?.focusOnArrival ? focusDestinationHeading : undefined);
    }
  }, [finish]);

  const dispatch = useCallback(() => {
    const request = requestRef.current;
    if (request?.phase !== "exiting") return;
    showFrame({ ...request, phase: "covered" });
    try {
      router.push(request.href, { scroll: false });
    } catch {
      recover();
    }
  }, [recover, router, showFrame]);

  const navigate = useCallback(
    (href: string, options: NavigationOptions = {}) => {
      const url = getInternalDestination(href);
      if (!url || url.pathname === pathname) return;

      const targetHref = url.pathname + url.search + url.hash;

      // Reconcile rapid repeated navigation clicks while an outbound curtain is still covering
      const activeRequest = requestRef.current;
      if (activeRequest) {
        if (activeRequest.phase === "exiting" && activeRequest.href !== targetHref) {
          const animate =
            !isReducedMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.clearTimeout(deadline.current);
          showFrame({
            ...activeRequest,
            href: targetHref,
            title: animate ? (options.title ?? activeRequest.title) : undefined,
            focusOnArrival: options.focusOnArrival,
          });
          deadline.current = window.setTimeout(recover, projectTransitionConfig.deadlineMs);
          return;
        }
        if (activeRequest.phase !== "exiting" && activeRequest.href !== targetHref) {
          // Destination already pushed/committed; release the previous curtain and honor the new request.
          finish();
        } else {
          return;
        }
      }

      if (options.title && getActiveScrollLocks().length > 0) return;

      pendingFocus.current = undefined;
      const sourceKey = pathname + window.location.search;
      const restore =
        options.restoreArchive && archive?.routeKey === url.pathname + url.search
          ? archive
          : undefined;
      const scrollY = beginRouteTransitionScroll(sourceKey, restore);
      const archiveOrigin =
        projectNavigationConfig.restoreArchiveContext &&
        pathname === archivePath &&
        caseStudyPath.test(url.pathname)
          ? { routeKey: getWorkArchiveHref(window.location.search), scrollY }
          : undefined;
      const animate =
        !isReducedMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const sourceFocus =
        options.focusOnArrival && document.activeElement instanceof HTMLElement
          ? document.activeElement
          : undefined;

      showFrame({
        href: targetHref,
        sourcePath: pathname,
        title: animate ? options.title : undefined,
        focusOnArrival: options.focusOnArrival,
        sourceFocus,
        archiveOrigin,
        phase: "exiting",
      });
      deadline.current = window.setTimeout(recover, projectTransitionConfig.deadlineMs);
      if (!animate || !options.title) dispatch();
    },
    [archive, dispatch, finish, isReducedMotion, pathname, recover, showFrame]
  );

  const handleFinishedCurtain = useCallback(() => {
    const request = requestRef.current;
    if (request?.phase === "entering") {
      finish(request.focusOnArrival ? focusDestinationHeading : undefined);
    }
  }, [finish]);

  // The scroll provider signals after the route DOM commits and the destination scroll is set.
  useEffect(
    () =>
      subscribeDestinationScroll((routeKey) => {
        const destination = routeKey.split("?")[0] ?? "";
        const request = requestRef.current;
        if (!caseStudyPath.test(destination) && destination !== archivePath) setArchive(null);

        if (request?.phase !== "covered" || destination === request.sourcePath) return;
        if (caseStudyPath.test(destination) && !caseStudyPath.test(request.sourcePath)) {
          setArchive(request.archiveOrigin ?? null);
        }
        if (request.title && !isReducedMotion) {
          showFrame({ ...request, phase: "entering" });
        } else {
          finish(request.focusOnArrival ? focusDestinationHeading : undefined);
        }
      }),
    [finish, isReducedMotion, showFrame]
  );

  // A live motion preference change advances the same request without a curtain.
  useEffect(() => {
    if (!isReducedMotion) return;
    queueMicrotask(() => {
      const request = requestRef.current;
      if (!request?.title) return;
      if (request.phase === "entering") {
        finish(request.focusOnArrival ? focusDestinationHeading : undefined);
      } else {
        showFrame({ ...request, title: undefined });
        if (request.phase === "exiting") dispatch();
      }
    });
  }, [dispatch, finish, isReducedMotion, showFrame]);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  // Keep the App Router reconciliation for history entries created by in-page hash navigation.
  useEffect(() => {
    let reconcileTimer: number | undefined;
    const handlePopState = () => {
      pendingFocus.current = undefined;
      finish();
      window.clearTimeout(reconcileTimer);
      const { pathname: poppedPathname, search, hash } = window.location;
      reconcileTimer = window.setTimeout(() => {
        if (window.location.pathname === poppedPathname && pathnameRef.current !== poppedPathname) {
          router.replace(poppedPathname + search + hash, { scroll: false });
        }
      }, 65);
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      window.clearTimeout(reconcileTimer);
      window.clearTimeout(deadline.current);
      pendingFocus.current = undefined;
      if (requestRef.current) completeRouteTransitionScroll();
      requestRef.current = null;
    };
  }, [finish, router]);

  const visual = frame?.title && !isReducedMotion ? frame : null;
  const value = useMemo<ExtendedPageTransitionState>(
    () => ({
      phase: frame?.phase ?? "idle",
      currentPath: pathname,
      targetPath: frame?.href ?? null,
      isTransitioning: frame !== null,
      workArchiveHref: archive?.routeKey ?? archivePath,
      navigate,
    }),
    [archive, frame, navigate, pathname]
  );

  return (
    <PageTransitionContext.Provider value={value}>
      <div className="contents" inert={Boolean(visual) || undefined}>
        {children}
      </div>
      {visual?.title ? (
        <ProjectRouteCurtain
          phase={visual.phase}
          title={visual.title}
          onCovered={dispatch}
          onFinish={handleFinishedCurtain}
        />
      ) : null}
    </PageTransitionContext.Provider>
  );
}

export function usePageTransition(): ExtendedPageTransitionState {
  return useContext(PageTransitionContext);
}
