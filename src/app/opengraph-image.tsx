import { siteConfig } from "@/config/site";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderBrandOgImage } from "@/lib/seo/og-image";

export const alt = siteConfig.seo.ogImageAlt;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderBrandOgImage({
    eyebrow: siteConfig.location.display,
    badge: "Portfolio",
    title: siteConfig.name,
    subtitle: siteConfig.primaryRole,
    footerItems: siteConfig.secondaryRoles,
  });
}
