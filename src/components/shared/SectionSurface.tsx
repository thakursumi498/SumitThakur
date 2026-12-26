import { Section, type SectionProps } from "@/components/layout/Section";

export type SectionSurfaceProps = Omit<SectionProps, "spacing"> & {
  spacing?: SectionProps["spacing"];
};

export function SectionSurface({ spacing = "none", ...props }: SectionSurfaceProps) {
  return <Section spacing={spacing} {...props} />;
}
