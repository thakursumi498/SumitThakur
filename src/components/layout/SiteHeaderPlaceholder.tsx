import Link from "next/link";
import { headerNavigationItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/shared";

/**
 * Minimal structural header for Prompt 01 route verification.
 * Final editorial navigation bar, magnetic triggers, and curved drawer menu
 * will be built in dedicated navigation prompts.
 */
export function SiteHeaderPlaceholder() {
  return (
    <header
      data-surface="dark"
      className="border-b border-[var(--surface-border)] bg-[var(--surface-bg)] text-[var(--surface-fg)]"
    >
      <Container className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-6">
        <Link
          href="/"
          className="type-body-sm transition-editorial shrink-0 font-medium tracking-tight whitespace-nowrap text-[var(--surface-fg)] hover:text-[var(--surface-fg-muted)]"
        >
          &copy; {siteConfig.brandMark}
        </Link>

        <nav aria-label="Primary navigation">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {headerNavigationItems.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="type-body-sm transition-editorial text-[var(--surface-fg-muted)] hover:text-[var(--surface-fg)]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </header>
  );
}
