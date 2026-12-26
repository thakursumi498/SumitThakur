import type { Metadata } from "next";
import Link from "next/link";
import { Container, SectionSurface } from "@/components/shared";

export const metadata: Metadata = {
  title: "Page Not Found (404)",
  description: "The requested portfolio page or project case study could not be found.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <SectionSurface
      surface="dark"
      className="pt-[clamp(6.75rem,13vw,10rem)] pb-[var(--section-padding-y)]"
    >
      <Container>
        <p className="type-eyebrow text-[var(--surface-fg-muted)]">404 — Route Not Found</p>
        <h1 className="type-display-lg mt-5 text-[var(--surface-fg)]">
          The page you requested does not exist.
        </h1>
        <p className="type-body-lg mt-6 max-w-xl text-[var(--surface-fg-muted)]">
          The URL may have changed or the project slug is unavailable. Return to the overview or
          browse the complete work index.
        </p>
        <div className="mt-10 flex flex-wrap gap-4 sm:gap-6">
          <Link
            href="/"
            className="type-body-sm transition-editorial inline-flex min-h-11 items-center bg-[var(--color-electric-blue)] px-6 py-3 font-medium text-white hover:bg-[var(--color-electric-blue-hover)]"
          >
            Back to Home
          </Link>
          <Link
            href="/work"
            className="type-body-sm transition-editorial inline-flex min-h-11 items-center border border-[var(--surface-border)] px-6 py-3 font-medium text-[var(--surface-fg)] hover:border-[var(--surface-fg)]"
          >
            Browse Work
          </Link>
          <Link
            href="/contact"
            className="type-body-sm transition-editorial inline-flex min-h-11 items-center border border-[var(--surface-border)] px-6 py-3 font-medium text-[var(--surface-fg)] hover:border-[var(--surface-fg)]"
          >
            Contact
          </Link>
        </div>
      </Container>
    </SectionSurface>
  );
}
