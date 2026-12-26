import { cn } from "@/lib/utils";

export interface BiographyParagraphProps {
  text: string;
  className?: string;
}

/** Readable long-form biography paragraph (`18–20px` desktop, `1.72` leading, `<= 62ch` measure). */
export function BiographyParagraph({ text, className }: BiographyParagraphProps) {
  return <p className={cn("bio-paragraph", className)}>{text}</p>;
}
