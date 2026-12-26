"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Container, SectionSurface } from "@/components/shared";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const MAX_RETRIES = 2;

/**
 * Production-safe route Error Boundary (Phase 10.1 Sections 22–23).
 *
 * - Never exposes raw stack traces, internal file paths, or configuration details to visitors.
 * - Caps recovery retries at 2 attempts to prevent infinite retry loops.
 */
export default function RouteErrorBoundary({ error, reset }: ErrorBoundaryProps) {
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    // Log strictly sanitized operational summary (never print full message/stack in production UI)
    if (process.env.NODE_ENV !== "production") {
      console.error("Route error boundary caught:", error.name, error.digest ?? "no-digest");
    }
  }, [error]);

  const canRetry = retryCount < MAX_RETRIES;

  const handleRetry = () => {
    if (!canRetry) return;
    setRetryCount((prev) => prev + 1);
    reset();
  };

  return (
    <SectionSurface surface="dark" className="py-[var(--section-padding-y)]">
      <Container>
        <p className="type-eyebrow text-[var(--surface-fg-muted)]">Application Error</p>
        <h1 className="type-display-md mt-5 text-[var(--surface-fg)]">
          Something interrupted this view.
        </h1>
        <p className="type-body-md mt-4 max-w-xl text-[var(--surface-fg-muted)]">
          {canRetry
            ? "You can retry rendering this view or return safely to another page."
            : "This view could not recover automatically. Please return home or reach out via the contact page."}
        </p>
        {error.digest ? (
          <p className="type-caption mt-3 font-mono text-[var(--surface-fg-muted)]">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="mt-8 flex flex-wrap gap-4">
          {canRetry ? (
            <button
              type="button"
              onClick={handleRetry}
              className="type-body-sm transition-editorial cursor-pointer rounded-full bg-[var(--color-electric-blue)] px-6 py-3 font-medium text-white hover:bg-[var(--color-electric-blue-hover)]"
            >
              Try again
            </button>
          ) : null}
          <Link
            href="/"
            className="type-body-sm transition-editorial inline-flex items-center rounded-full border border-[var(--surface-border)] px-6 py-3 font-medium text-[var(--surface-fg)] hover:border-[var(--surface-fg)]"
          >
            Return home
          </Link>
          <Link
            href="/contact"
            className="type-body-sm transition-editorial inline-flex items-center rounded-full border border-[var(--surface-border)] px-6 py-3 font-medium text-[var(--surface-fg)] hover:border-[var(--surface-fg)]"
          >
            Contact
          </Link>
        </div>
      </Container>
    </SectionSurface>
  );
}
