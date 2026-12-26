import { siteConfig } from "@/config/site";
import { buildCanonicalUrl } from "@/lib/seo/canonical";

export const dynamic = "force-static";

/**
 * RFC 9116 Security Reporting Policy (`/.well-known/security.txt`, Phase 10.1 Section 39).
 *
 * Truthfully points researchers to the verified public email (if configured) and canonical
 * contact route without inventing a security team, bounty program, or SLA.
 */
export function GET() {
  const contactLines: string[] = [];
  if (siteConfig.contact.email.status === "verified" && siteConfig.contact.email.value) {
    contactLines.push(`Contact: mailto:${siteConfig.contact.email.value}`);
  }
  contactLines.push(`Contact: ${buildCanonicalUrl("/contact")}`);

  const expiresDate = new Date("2027-12-31T23:59:59.000Z").toISOString();
  const body = [
    `# Security reporting contact for ${siteConfig.name} personal portfolio`,
    ...contactLines,
    `Canonical: ${buildCanonicalUrl("/.well-known/security.txt")}`,
    `Policy: ${buildCanonicalUrl("/privacy")}`,
    "Preferred-Languages: en",
    `Expires: ${expiresDate}`,
    "",
  ].join("\n");

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
