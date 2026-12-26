import { contactConfig } from "@/config/contact";
import { siteConfig } from "@/config/site";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderBrandOgImage } from "@/lib/seo/og-image";

export const alt = `Contact — ${siteConfig.name}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function ContactOpenGraphImage() {
  return renderBrandOgImage({
    eyebrow: `${siteConfig.name} · Inquiries`,
    badge: "Contact",
    title: "Let's build something together.",
    subtitle: contactConfig.seo.description,
    footerItems: [
      "New Projects",
      "Engineering Roles",
      "Collaborations",
      siteConfig.location.display,
    ],
  });
}
