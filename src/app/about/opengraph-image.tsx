import { siteConfig } from "@/config/site";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderBrandOgImage } from "@/lib/seo/og-image";

export const alt = `About ${siteConfig.name} — ${siteConfig.primaryRole}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function AboutOpenGraphImage() {
  return renderBrandOgImage({
    eyebrow: `${siteConfig.name} · Profile`,
    badge: "About",
    title: `About ${siteConfig.name}`,
    subtitle: `${siteConfig.primaryRole} in ${siteConfig.location.display} — building full-stack platforms, SaaS products, and AI systems.`,
    footerItems: [
      siteConfig.primaryRole,
      siteConfig.location.display,
      `${siteConfig.education.degree} · ${siteConfig.education.graduationBatch}`,
    ],
  });
}
