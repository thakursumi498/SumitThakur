"use client";

import { Component, type ReactNode } from "react";
import { SceneFallback } from "./SceneFallback";

export interface SceneErrorBoundaryProps {
  children: ReactNode;
  onError?: () => void;
}

interface SceneErrorBoundaryState {
  hasError: boolean;
}

/**
 * Scoped WebGL / React Three Fiber error boundary (Phase 8.1 Section 26).
 *
 * Isolates graphics initialization or shader/context errors so the rest of the
 * portfolio remains 100% unaffected, rendering `<SceneFallback />` cleanly with
 * zero error stack traces exposed to visitors and no infinite retry loop.
 */
export class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (this.state.hasError) {
      return <SceneFallback mode="static" />;
    }
    return this.props.children;
  }
}
