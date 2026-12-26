import { TransitionLink } from "@/components/transitions";
import { footerNavigationItems } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/shared";

/**
 * Minimal structural footer for Prompt 01 route verification.
 * Final cinematic contact CTA footer will be built in dedicated prompts.
 */
export function SiteFooterPlaceholder() {
  return (
    <footer
      data-surface="dark"
      className="border-t border-[var(--surface-border)] bg-[var(--surface-bg)] text-[var(--surface-fg)]"
    >
      <Container className="flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="type-body-sm font-medium text-[var(--surface-fg)]">{siteConfig.name}</p>
          <p className="type-body-sm mt-1 text-[var(--surface-fg-muted)]">
            {siteConfig.primaryRole} — {siteConfig.location.display}
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {footerNavigationItems.map((item) => (
              <li key={item.id}>
                <TransitionLink
                  href={item.href}
                  transitionTitle={item.label}
                  className="type-body-sm transition-editorial text-[var(--surface-fg-muted)] hover:text-[var(--surface-fg)]"
                >
                  {item.label}
                </TransitionLink>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </footer>
  );
}
