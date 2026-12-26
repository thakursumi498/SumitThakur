#!/usr/bin/env node
/**
 * Zero-dependency build-time ATS-oriented Draft Resume PDF generator (Phase 7.4).
 *
 * Produces a valid single-column A4 PDF 1.4 document with standard Type1 fonts
 * (Helvetica / Helvetica-Bold) and 100% real, selectable, machine-readable text.
 *
 * STRICT ZERO-FABRICATION POLICY:
 * - Contains ONLY verified facts currently recorded in `src/config/site.ts`,
 *   `src/data/education.ts`, and `src/content/projects/`.
 * - Clearly labeled as a DRAFT awaiting Sumit Thakur's verified work history,
 *   approved technical stack, direct email, and public social links.
 * - Replace `public/resume/sumit-thakur-resume.pdf` with the owner's finalized PDF
 *   and mark `siteConfig.resume.pdfPath.status = "verified"` when ready.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(currentDir, "..");
const outDir = path.join(rootDir, "public", "resume");
const outPath = path.join(outDir, "sumit-thakur-resume.pdf");

// A4 dimensions in PostScript points (72 pt = 1 inch)
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 48;
const MARGIN_TOP = 46;
const MARGIN_BOTTOM = 44;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;

/** Escape PDF string literal characters and restrict to WinAnsi printable ASCII. */
function pdfEscape(raw) {
  const ascii = String(raw)
    .replace(/\u2014/g, " - ")
    .replace(/\u2013/g, "-")
    .replace(/\u2019|\u2018/g, "'")
    .replace(/\u201C|\u201D/g, '"')
    .replace(/\u00B7/g, " | ")
    .replace(/[^\x20-\x7E]/g, "");
  return ascii.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

/** Conservative proportional width estimate for Helvetica / Helvetica-Bold (pt per char). */
function estimateTextWidth(text, fontSize, isBold) {
  const avgFactor = isBold ? 0.54 : 0.5;
  return text.length * fontSize * avgFactor;
}

/** Word-wrap a paragraph to fit within `maxWidth` points. */
function wrapText(text, maxWidth, fontSize, isBold = false) {
  const words = String(text).trim().split(/\s+/);
  const lines = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateTextWidth(candidate, fontSize, isBold) <= maxWidth || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Single-column ATS layout builder writing directly to PDF content stream operators.
 */
class AtsPdfBuilder {
  constructor() {
    this.ops = [];
    this.y = PAGE_HEIGHT - MARGIN_TOP;
  }

  setFillRgb(r, g, b) {
    this.ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  }

  setStrokeRgb(r, g, b) {
    this.ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`);
  }

  drawText(text, x, y, fontKey, fontSize, rgb = [0.11, 0.114, 0.125]) {
    this.setFillRgb(rgb[0], rgb[1], rgb[2]);
    this.ops.push(
      `BT /${fontKey} ${fontSize.toFixed(2)} Tf 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${pdfEscape(text)}) Tj ET`
    );
  }

  drawRule(y, thickness = 0.65, rgb = [0.84, 0.85, 0.87]) {
    this.setStrokeRgb(rgb[0], rgb[1], rgb[2]);
    this.ops.push(`${thickness.toFixed(2)} w`);
    this.ops.push(
      `${MARGIN_X.toFixed(2)} ${y.toFixed(2)} m ${(PAGE_WIDTH - MARGIN_X).toFixed(2)} ${y.toFixed(2)} l S`
    );
  }

  drawRect(x, y, width, height, fillRgb, strokeRgb = null) {
    this.setFillRgb(fillRgb[0], fillRgb[1], fillRgb[2]);
    if (strokeRgb) {
      this.setStrokeRgb(strokeRgb[0], strokeRgb[1], strokeRgb[2]);
      this.ops.push("0.60 w");
      this.ops.push(
        `${x.toFixed(2)} ${y.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re B`
      );
    } else {
      this.ops.push(
        `${x.toFixed(2)} ${y.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`
      );
    }
  }

  space(pt) {
    this.y -= pt;
  }

  addSectionHeading(title) {
    this.space(10);
    this.drawText(title.toUpperCase(), MARGIN_X, this.y, "F2", 9.5, [0.271, 0.361, 0.914]);
    this.y -= 5;
    this.drawRule(this.y, 0.7, [0.82, 0.835, 0.865]);
    this.y -= 13;
  }

  addParagraph(text, options = {}) {
    const {
      fontKey = "F1",
      fontSize = 9.5,
      leading = 13.5,
      indent = 0,
      rgb = [0.16, 0.17, 0.19],
    } = options;
    const lines = wrapText(text, CONTENT_WIDTH - indent, fontSize, fontKey === "F2");
    for (const line of lines) {
      this.drawText(line, MARGIN_X + indent, this.y, fontKey, fontSize, rgb);
      this.y -= leading;
    }
  }

  addBullet(leadBold, bodyText) {
    const bulletX = MARGIN_X + 2;
    const textX = MARGIN_X + 12;
    const maxWidth = CONTENT_WIDTH - 12;
    const combined = leadBold ? `${leadBold}: ${bodyText}` : bodyText;
    const lines = wrapText(combined, maxWidth, 9.2, false);

    lines.forEach((line, index) => {
      if (index === 0) {
        this.drawText("-", bulletX, this.y, "F2", 9.2, [0.271, 0.361, 0.914]);
      }
      this.drawText(line, textX, this.y, "F1", 9.2, [0.16, 0.17, 0.19]);
      this.y -= 12.8;
    });
  }

  buildStream() {
    return this.ops.join("\n") + "\n";
  }
}

/** Assemble a valid single-page PDF 1.4 binary buffer with exact byte offsets in xref. */
function compilePdfDocument(contentStream, metadata) {
  const streamBytes = Buffer.byteLength(contentStream, "latin1");
  const objects = [
    // 1: Catalog
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R /Lang (en-US) >>\nendobj\n",
    // 2: Pages
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    // 3: Page
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH.toFixed(2)} ${PAGE_HEIGHT.toFixed(2)}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    // 4: Regular Helvetica
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
    // 5: Bold Helvetica
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
    // 6: Content Stream
    `6 0 obj\n<< /Length ${streamBytes} >>\nstream\n${contentStream}endstream\nendobj\n`,
    // 7: Info Dictionary
    `7 0 obj\n<< /Title (${pdfEscape(metadata.title)}) /Author (${pdfEscape(metadata.author)}) /Subject (${pdfEscape(metadata.subject)}) /Creator (${pdfEscape(metadata.creator)}) /Producer (Sumit Thakur Portfolio ATS PDF Generator) >>\nendobj\n`,
  ];

  const header = "%PDF-1.4\n%\xE2\xE3\xCF\xD3\n";
  const chunks = [Buffer.from(header, "latin1")];
  let byteOffset = chunks[0].length;
  const offsets = [0];

  for (const obj of objects) {
    offsets.push(byteOffset);
    const buf = Buffer.from(obj, "latin1");
    chunks.push(buf);
    byteOffset += buf.length;
  }

  const xrefStart = byteOffset;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n`, "0000000000 65535 f \n"];
  for (let i = 1; i <= objects.length; i += 1) {
    xrefLines.push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }

  const trailer =
    xrefLines.join("") +
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R /Info 7 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  chunks.push(Buffer.from(trailer, "latin1"));

  return Buffer.concat(chunks);
}

function generateDraftResumePdf() {
  const pdf = new AtsPdfBuilder();

  // Explicit Draft Notice Bar (ensures draft is never misrepresented as finalized CV)
  pdf.drawRect(MARGIN_X, pdf.y - 16, CONTENT_WIDTH, 20, [0.953, 0.957, 0.973], [0.82, 0.84, 0.9]);
  pdf.drawText(
    "DRAFT ATS RESUME  |  VERIFIED PORTFOLIO FACTS ONLY  |  PENDING FINAL OWNER REVIEW",
    MARGIN_X + 10,
    pdf.y - 9.5,
    "F2",
    7.6,
    [0.24, 0.31, 0.72]
  );
  pdf.y -= 38;

  // Name & Verified Role Header
  pdf.drawText("SUMIT THAKUR", MARGIN_X, pdf.y, "F2", 22, [0.11, 0.114, 0.125]);
  pdf.y -= 17;
  pdf.drawText(
    "Software Engineer & Creative Developer",
    MARGIN_X,
    pdf.y,
    "F2",
    11,
    [0.28, 0.3, 0.34]
  );
  pdf.y -= 14;
  pdf.drawText(
    "Delhi NCR, India  |  B.Tech AI & ML (Batch of 2027)  |  Contact via portfolio /contact?type=job",
    MARGIN_X,
    pdf.y,
    "F1",
    8.8,
    [0.36, 0.38, 0.42]
  );
  pdf.y -= 10;
  pdf.drawRule(pdf.y, 1.1, [0.11, 0.114, 0.125]);
  pdf.y -= 8;

  // 1. Professional Summary (Verified Facts Only)
  pdf.addSectionHeading("Professional Summary");
  pdf.addParagraph(
    "Software Engineer and Creative Developer based in Delhi NCR, India, pursuing a B.Tech in Artificial Intelligence and Machine Learning at Guru Gobind Singh Indraprastha University (Batch of 2027). Focused on full-stack web engineering, AI and workflow automation systems, SaaS product architecture, and refined digital experiences."
  );

  // 2. Core Engineering Domains (Verified from siteConfig & personalProfile)
  pdf.addSectionHeading("Core Engineering Domains");
  pdf.addBullet(
    "Primary Positioning",
    "Software Engineer, Full-Stack Developer, Creative Developer, AI & Automation Developer, SaaS Product Developer, Technology Entrepreneur."
  );
  pdf.addBullet(
    "Focus Areas",
    "Full-Stack Engineering, Artificial Intelligence & Automation, SaaS Product Architecture, Creative Web Development."
  );
  pdf.addParagraph(
    "Note: Granular tool-by-tool technical stack entries are intentionally withheld until verified in the portfolio's centralized skills registry.",
    { fontSize: 8.2, leading: 11.5, rgb: [0.42, 0.44, 0.48] }
  );

  // 3. Selected Projects (All 6 Real Verified Portfolio Projects)
  pdf.addSectionHeading("Selected Projects");
  const verifiedProjects = [
    {
      title: "StaffSphere",
      type: "Enterprise SaaS Platform",
      summary: "A human resources and workforce management platform for enterprises.",
      route: "/work/staffsphere",
    },
    {
      title: "Relay",
      type: "Messaging & Automation Platform (AI & Automation)",
      summary: "A platform for WhatsApp business automation and campaigns.",
      route: "/work/relay",
    },
    {
      title: "Property25",
      type: "Real Estate Marketplace",
      summary: "A marketplace for real estate.",
      route: "/work/property25",
    },
    {
      title: "AI Voice Calling Agent",
      type: "Conversational AI System",
      summary: "Conversational AI for automating business calls.",
      route: "/work/ai-voice-calling-agent",
    },
    {
      title: "Portmic",
      type: "Service & Booking Platform",
      summary: "A platform for podcast services and bookings.",
      route: "/work/portmic",
    },
    {
      title: "Oops We Did It",
      type: "Technology & Digital Solutions Brand",
      summary: "A brand focused on technology and digital solutions.",
      route: "/work/oops-we-did-it",
    },
  ];

  for (const project of verifiedProjects) {
    pdf.drawText(
      `${project.title}  |  ${project.type}  (${project.route})`,
      MARGIN_X,
      pdf.y,
      "F2",
      9.6,
      [0.11, 0.114, 0.125]
    );
    pdf.y -= 13;
    pdf.addParagraph(project.summary, { fontSize: 9.2, leading: 12.8, indent: 8 });
    pdf.space(5);
  }

  // 4. Education (Verified from src/data/education.ts)
  pdf.addSectionHeading("Education");
  pdf.drawText(
    "B.Tech in Artificial Intelligence and Machine Learning  |  Batch of 2027 (In Progress)",
    MARGIN_X,
    pdf.y,
    "F2",
    9.8,
    [0.11, 0.114, 0.125]
  );
  pdf.y -= 13.5;
  pdf.addParagraph("Guru Gobind Singh Indraprastha University  |  Delhi NCR, India", {
    fontSize: 9.2,
    leading: 12.5,
    rgb: [0.3, 0.32, 0.36],
  });

  // 5. Experience & Verification Notice
  pdf.addSectionHeading("Experience, Certifications & Contact Verification");
  pdf.addParagraph(
    "Formal employment entries, project stack details, verified certifications, direct email address, and public GitHub/LinkedIn links are intentionally omitted from this draft until explicitly approved by Sumit Thakur. No employers, dates, grades, metrics, or credentials have been fabricated.",
    { fontSize: 8.8, leading: 12.5, rgb: [0.34, 0.36, 0.41] }
  );

  // Footer Bar
  const footerY = MARGIN_BOTTOM - 8;
  pdf.drawRule(footerY + 12, 0.5, [0.85, 0.86, 0.88]);
  pdf.drawText(
    "Sumit Thakur  |  Draft ATS Resume (Verified Portfolio Facts Only)  |  Page 1 of 1",
    MARGIN_X,
    footerY,
    "F1",
    7.8,
    [0.45, 0.47, 0.51]
  );

  if (pdf.y < MARGIN_BOTTOM + 16) {
    throw new Error(`ATS PDF content overflowed single A4 page (y=${pdf.y.toFixed(1)}).`);
  }

  const pdfBuffer = compilePdfDocument(pdf.buildStream(), {
    title: "Sumit Thakur — Draft ATS Resume",
    author: "Sumit Thakur",
    subject: "Software Engineer & Creative Developer — Verified Portfolio Facts Draft",
    creator: "scripts/generate-draft-resume-pdf.mjs",
  });

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outPath, pdfBuffer);
  console.log(
    `Generated ATS draft PDF: ${path.relative(rootDir, outPath)} (${pdfBuffer.length} bytes, remaining bottom margin ${(pdf.y - MARGIN_BOTTOM).toFixed(1)} pt)`
  );
}

generateDraftResumePdf();
