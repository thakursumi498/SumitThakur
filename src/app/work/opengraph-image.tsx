import { siteConfig } from "@/config/site";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderBrandOgImage } from "@/lib/seo/og-image";

export const alt = `Selected Work — ${siteConfig.name}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function WorkOpenGraphImage() {
  return renderBrandOgImage({
    eyebrow: `${siteConfig.name} · Archive`,
    badge: "Work",
    title: "Selected Work",
    subtitle: "Full-stack web platforms, enterprise SaaS software, and AI automation case studies.",
    footerItems: ["StaffSphere", "Relay", "Property25", "AI Voice Agent"],
  });
}
