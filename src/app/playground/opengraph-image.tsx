import { siteConfig } from "@/config/site";
import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderBrandOgImage } from "@/lib/seo/og-image";

export const alt = `Creative Playground — ${siteConfig.name}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function PlaygroundOpenGraphImage() {
  return renderBrandOgImage({
    eyebrow: `${siteConfig.name} · Creative Lab`,
    badge: "Playground",
    title: "Creative Playground",
    subtitle:
      "Interactive personal experiments exploring pointer physics, variable typography, Three.js PBR materials, and GLSL shaders.",
    footerItems: ["Magnetic Field", "Variable Type", "3D Material Studio", "GLSL Shaders"],
  });
}
