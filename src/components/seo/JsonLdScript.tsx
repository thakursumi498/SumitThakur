import { serializeJsonLd } from "@/lib/seo/json-ld";

export interface JsonLdScriptProps {
  readonly id: string;
  readonly data: object;
}

/**
 * Reusable injection-safe JSON-LD `<script type="application/ld+json">` server component
 * (Phase 9.1 Section 29). Escapes `<`, `>`, `&`, and Unicode line separators cleanly.
 */
export function JsonLdScript({ id, data }: JsonLdScriptProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
