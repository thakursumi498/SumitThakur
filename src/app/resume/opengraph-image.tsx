import { resumeConfig } from "@/config/resume";
import { siteConfig } from "@/config/site";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderBrandOgImage } from "@/lib/seo/og-image";

export const alt = `Resume — ${siteConfig.name}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function ResumeOpenGraphImage() {
  return renderBrandOgImage({
    eyebrow: `${siteConfig.name} · Curriculum Vitae`,
    badge: "Resume",
    title: `${siteConfig.name} — Resume`,
    subtitle: resumeConfig.seo.description,
    footerItems: [siteConfig.primaryRole, siteConfig.education.field, siteConfig.location.display],
  });
}
