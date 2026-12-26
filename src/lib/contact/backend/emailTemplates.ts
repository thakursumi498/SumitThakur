import { contactConfig } from "@/config/contact";
import { siteConfig } from "@/config/site";
import { formatLocalTime } from "@/lib/contact/contactConfig";
import type { ContactInquiryPayload } from "@/lib/contact/schema";
import type { ContactInquiryKind, ContactServiceOption } from "@/types/contact";

/**
 * Email-client-safe HTML & plain-text transactional email renderer (Phase 7.3 Sections 08–12).
 *
 * - Strictly escapes all untrusted user text (`&`, `<`, `>`, `"`, `'`).
 * - Strips CRLF / null bytes from header-adjacent strings.
 * - Uses fixed server-controlled subjects (never injects raw user input into headers).
 * - Validates HTTP/HTTPS URLs before emitting clickable links.
 * - Zero JavaScript, zero external images, zero tracking pixels, zero Tailwind dependency.
 */

export interface RenderedEmailContent {
  readonly subject: string;
  readonly html: string;
  readonly text: string;
}

const ADMIN_SUBJECTS: Readonly<Record<ContactInquiryKind, string>> = {
  project: "[Portfolio] New project inquiry",
  job: "[Portfolio] New job opportunity",
  collaboration: "[Portfolio] New collaboration inquiry",
  general: "[Portfolio] New general inquiry",
};

const CATEGORY_LABELS: Readonly<Record<ContactInquiryKind, string>> = {
  project: "New Project",
  job: "Job Opportunity",
  collaboration: "Collaboration",
  general: "General Inquiry",
};

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function sanitizeHeaderString(raw: string): string {
  return raw.replace(/[\r\n\0]+/g, " ").trim();
}

function formatMessageHtml(message: string): string {
  return escapeHtml(message).replace(/\r\n|\r|\n/g, "<br />");
}

function toSafeLinkUrl(raw: string | undefined): string | null {
  if (!raw || !raw.trim()) return null;
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

interface DetailRow {
  readonly label: string;
  readonly value: string;
  readonly href?: string | null;
}

function buildInquiryRows(
  payload: ContactInquiryPayload,
  serviceOptions: readonly ContactServiceOption[]
): readonly DetailRow[] {
  const rows: DetailRow[] = [
    { label: "Sender", value: payload.name },
    { label: "Email", value: payload.email, href: `mailto:${encodeURIComponent(payload.email)}` },
  ];

  switch (payload.inquiryType) {
    case "project": {
      if (payload.organization) {
        rows.push({ label: "Company / Organization", value: payload.organization });
      }
      if (payload.services.length > 0) {
        const map = new Map(serviceOptions.map((s) => [s.id, s.label]));
        const labels = payload.services.map((id) => map.get(id) ?? id);
        rows.push({ label: "Required Services", value: labels.join(", ") });
      }
      if (payload.budget) {
        const budgetLabel =
          contactConfig.budget.options.find((b) => b.id === payload.budget)?.label ??
          payload.budget;
        rows.push({ label: "Estimated Budget", value: budgetLabel });
      }
      if (payload.timeline) {
        const timelineLabel =
          contactConfig.timeline.options.find((t) => t.id === payload.timeline)?.label ??
          payload.timeline;
        rows.push({ label: "Preferred Timeline", value: timelineLabel });
      }
      if (payload.websiteUrl) {
        rows.push({
          label: "Existing Website",
          value: payload.websiteUrl,
          href: toSafeLinkUrl(payload.websiteUrl),
        });
      }
      break;
    }

    case "job": {
      rows.push({ label: "Company", value: payload.company });
      rows.push({ label: "Position / Title", value: payload.roleTitle });
      if (payload.employmentType) {
        const label =
          contactConfig.employmentTypes.find((e) => e.id === payload.employmentType)?.label ??
          payload.employmentType;
        rows.push({ label: "Employment Type", value: label });
      }
      if (payload.workArrangement) {
        const label =
          contactConfig.workArrangements.find((w) => w.id === payload.workArrangement)?.label ??
          payload.workArrangement;
        rows.push({ label: "Work Arrangement", value: label });
      }
      if (payload.jobUrl) {
        rows.push({
          label: "Job Description URL",
          value: payload.jobUrl,
          href: toSafeLinkUrl(payload.jobUrl),
        });
      }
      break;
    }

    case "collaboration": {
      if (payload.organization) {
        rows.push({ label: "Organization", value: payload.organization });
      }
      if (payload.collaborationType) {
        const label =
          contactConfig.collaborationTypes.find((c) => c.id === payload.collaborationType)?.label ??
          payload.collaborationType;
        rows.push({ label: "Collaboration Type", value: label });
      }
      if (payload.portfolioUrl) {
        rows.push({
          label: "Relevant Website",
          value: payload.portfolioUrl,
          href: toSafeLinkUrl(payload.portfolioUrl),
        });
      }
      break;
    }

    case "general": {
      if (payload.subject) {
        rows.push({ label: "Subject", value: payload.subject });
      }
      break;
    }
  }

  return rows;
}

/**
 * Renders the Administrator Notification Email (HTML + Plain Text) (Phase 7.3 Sections 08–10).
 */
export function renderAdminInquiryEmail(params: {
  readonly inquiryId: string;
  readonly payload: ContactInquiryPayload;
  readonly submittedAt: Date;
  readonly serviceOptions?: readonly ContactServiceOption[];
}): RenderedEmailContent {
  const {
    inquiryId,
    payload,
    submittedAt,
    serviceOptions = contactConfig.defaultServiceOptions,
  } = params;

  const subject = ADMIN_SUBJECTS[payload.inquiryType];
  const categoryLabel = CATEGORY_LABELS[payload.inquiryType];
  const istTime = formatLocalTime(submittedAt, siteConfig.location.timezone).formatted;
  const isoDate = submittedAt.toISOString().replace("T", " ").slice(0, 16) + " UTC";
  const submittedDisplay = `${isoDate} (${istTime})`;

  const rows = buildInquiryRows(payload, serviceOptions);
  const messageHeading =
    payload.inquiryType === "project"
      ? "Project Message"
      : payload.inquiryType === "job"
        ? "Additional Details"
        : payload.inquiryType === "collaboration"
          ? "Collaboration Proposal"
          : "Message";

  const rowsHtml = rows
    .map((row) => {
      const safeLabel = escapeHtml(row.label);
      const safeValue = escapeHtml(row.value);
      const renderedValue = row.href
        ? `<a href="${escapeHtml(row.href)}" style="color:#455CE9;text-decoration:underline;word-break:break-word;">${safeValue}</a>`
        : `<span style="color:#1C1D20;word-break:break-word;">${safeValue}</span>`;

      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #EAECEF;width:36%;vertical-align:top;font-size:13px;font-weight:600;color:#66686B;">${safeLabel}</td>
          <td style="padding:10px 0 10px 16px;border-bottom:1px solid #EAECEF;vertical-align:top;font-size:14px;line-height:1.5;color:#1C1D20;">${renderedValue}</td>
        </tr>`;
    })
    .join("");

  const replyHref = `mailto:${encodeURIComponent(payload.email)}?subject=${encodeURIComponent(
    `Re: ${categoryLabel} (${inquiryId})`
  )}`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#F3F4F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1C1D20;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E5E7EB;">
    <tr>
      <td style="background-color:#1C1D20;padding:28px 32px;border-bottom:3px solid #455CE9;">
        <p style="margin:0 0 8px 0;font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#999D9E;">Sumit Thakur Portfolio</p>
        <h1 style="margin:0;font-size:22px;font-weight:500;line-height:1.25;color:#FFFFFF;">New Portfolio Inquiry</h1>
        <p style="margin:10px 0 0 0;font-size:13px;color:#B5B7BA;">
          <strong style="color:#FFFFFF;">${escapeHtml(categoryLabel)}</strong> &middot; Ref: ${escapeHtml(inquiryId)}
        </p>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 32px;">
        <p style="margin:0 0 16px 0;font-size:12px;color:#66686B;">Submitted ${escapeHtml(submittedDisplay)}</p>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
          ${rowsHtml}
        </table>

        <div style="margin-top:24px;">
          <p style="margin:0 0 10px 0;font-size:12px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#66686B;">${escapeHtml(messageHeading)}</p>
          <div style="padding:18px 20px;background-color:#F8F9FA;border-left:3px solid #455CE9;font-size:15px;line-height:1.65;color:#1C1D20;word-break:break-word;">
            ${formatMessageHtml(payload.message)}
          </div>
        </div>

        <div style="margin-top:28px;">
          <a href="${escapeHtml(replyHref)}" style="display:inline-block;padding:12px 22px;background-color:#455CE9;color:#FFFFFF;font-size:14px;font-weight:500;text-decoration:none;border-radius:999px;">Reply to ${escapeHtml(payload.name)}</a>
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:18px 32px;background-color:#FAFAFB;border-top:1px solid #EAECEF;font-size:12px;line-height:1.5;color:#66686B;">
        Sent via the portfolio contact endpoint. Reply directly to respond to ${escapeHtml(payload.email)}.
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    "NEW PORTFOLIO INQUIRY — SUMIT THAKUR PORTFOLIO",
    "==============================================",
    `Reference ID: ${inquiryId}`,
    `Category: ${categoryLabel}`,
    `Submitted: ${submittedDisplay}`,
    "",
    ...rows.map((r) => `${r.label}: ${r.value}`),
    "",
    `${messageHeading.toUpperCase()}:`,
    payload.message,
  ].join("\n");

  return { subject, html, text };
}

/**
 * Renders the optional fixed Visitor Acknowledgement email (Phase 7.3 Section 11).
 *
 * Strictly fixed copy — NEVER echoes arbitrary user messages or submitted URLs,
 * and NEVER promises a guaranteed response time.
 */
export function renderVisitorAcknowledgementEmail(params: {
  readonly inquiryId: string;
  readonly senderName: string;
}): RenderedEmailContent {
  const safeName = sanitizeHeaderString(params.senderName) || "there";
  const subject = "Thanks for getting in touch — Sumit Thakur";

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px 12px;background-color:#F3F4F6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1C1D20;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:560px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E5E7EB;">
    <tr>
      <td style="background-color:#1C1D20;padding:24px 32px;border-bottom:3px solid #455CE9;">
        <p style="margin:0;font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#999D9E;">Sumit Thakur</p>
        <h1 style="margin:8px 0 0 0;font-size:20px;font-weight:500;color:#FFFFFF;">Inquiry Confirmation</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px 32px;font-size:15px;line-height:1.65;color:#1C1D20;">
        <p style="margin:0 0 16px 0;">Hi ${escapeHtml(safeName)},</p>
        <p style="margin:0 0 16px 0;">Thank you for reaching out. Your inquiry has been submitted successfully.</p>
        <p style="margin:0 0 20px 0;">I'll review your message and get back to you when possible.</p>
        <p style="margin:0;">Best,<br /><strong>Sumit Thakur</strong></p>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 32px;background-color:#FAFAFB;border-top:1px solid #EAECEF;font-size:12px;color:#66686B;">
        Reference ID: ${escapeHtml(params.inquiryId)}
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `Hi ${safeName},`,
    "",
    "Thank you for reaching out. Your inquiry has been submitted successfully.",
    "",
    "I'll review your message and get back to you when possible.",
    "",
    "Best,",
    "Sumit Thakur",
    "",
    `Reference ID: ${params.inquiryId}`,
  ].join("\n");

  return { subject, html, text };
}
