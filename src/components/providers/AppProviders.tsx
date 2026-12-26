"use client";

import type { ReactNode } from "react";
import { AnimationProvider } from "@/components/animations/AnimationProvider";
import { PreloaderProvider } from "@/components/animations/preloader";
import {
  CommandPalette,
  ConsoleSignature,
  CursorProvider,
  ToastViewport,
} from "@/components/interactions";
import { NavigationProvider } from "@/components/navigation/NavigationProvider";
import { TransitionProvider } from "./TransitionProvider";

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Root client provider boundary mounted inside src/app/layout.tsx.
 * Keeps the RootLayout itself a React Server Component.
 *
 * Composition order:
 * AnimationProvider (GSAP + MotionConfig + Lenis)
 *   -> PreloaderProvider (Cinematic first-visit intro + scroll lock + handoff)
 *     -> TransitionProvider (Page transition lifecycle & TransitionLink coordinator)
 *       -> CursorProvider (Prompt 09 + Phase 8.4 contextual cursor coordination)
 *         -> NavigationProvider (Prompt 10 global navigation state machine & scroll thresholds)
 *           + CommandPalette (Cmd/Ctrl+K quick navigation)
 *           + ToastViewport (centralized accessible status notifications)
 *           + ConsoleSignature (once-per-session clean developer console note)
 */
export function AppProviders({ children }: AppProvidersProps) {
  return (
    <AnimationProvider>
      <PreloaderProvider>
        <TransitionProvider>
          <CursorProvider>
            <NavigationProvider>
              {children}
              <CommandPalette />
              <ToastViewport />
              <ConsoleSignature />
            </NavigationProvider>
          </CursorProvider>
        </TransitionProvider>
      </PreloaderProvider>
    </AnimationProvider>
  );
}
