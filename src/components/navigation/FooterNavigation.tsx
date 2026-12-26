import { footerNavigationItems } from "@/config/navigation";
import { cn } from "@/lib/utils";
import type { NavigationItem } from "@/types";
import { NavigationLink } from "./NavigationLink";

export interface FooterNavigationProps {
  items?: readonly NavigationItem[];
  direction?: "row" | "column";
  ariaLabel?: string;
  className?: string;
}

export function FooterNavigation({
  items = footerNavigationItems,
  direction = "row",
  ariaLabel = "Footer navigation",
  className,
}: FooterNavigationProps) {
  return (
    <nav aria-label={ariaLabel} className={cn(className)}>
      <ul
        className={cn(
          "flex",
          direction === "column"
            ? "flex-col items-start gap-3"
            : "flex-wrap items-center gap-x-6 gap-y-2.5"
        )}
      >
        {items.map((item) => (
          <li key={item.id}>
            <NavigationLink href={item.href} variant="underline" exact={item.href === "/"}>
              {item.label}
            </NavigationLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
