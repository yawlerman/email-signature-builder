import { badgeCopy, bannerCopy } from "./copy";
import { inkOnWhite } from "./color";
import { EMAIL } from "./emailStyle";
import { displayUrl, escapeHtml, safeMailHref, safeWebHref, toTel } from "./format";
import { resolveGifUrl } from "./hosting";
import { STYLES } from "./gif/styles";
import type { SignatureInput, SocialLink } from "./types";
import { platformLabel } from "./types";

export interface TextRun {
  text: string;
  href?: string;
  color?: string;
}

export interface SignatureLine {
  role: "name" | "title" | "company" | "contact" | "website" | "social";
  runs: TextRun[];
}

export interface SignatureDocument {
  html: string;
  plain: string;
  lines: SignatureLine[];
  imageUrl: string;
  imageReady: boolean;
  alt: string;
  href: string | null;
}

export function signatureLines(input: SignatureInput): SignatureLine[] {
  const lines: SignatureLine[] = [];
  lines.push({ role: "name", runs: [{ text: input.fullName.trim() || "Your name" }] });

  const title = input.jobTitle.trim();
  if (title) lines.push({ role: "title", runs: [{ text: title }] });

  const company = input.company.trim();
  if (company) lines.push({ role: "company", runs: [{ text: company }] });

  const contact: TextRun[] = [];
  const phone = input.phone.trim();
  const email = input.email.trim();
  if (phone) {
    const tel = toTel(phone);
    contact.push(tel ? { text: phone, href: tel } : { text: phone });
  }
  if (phone && email) contact.push({ text: "  |  ", color: EMAIL.rule });
  if (email) {
    const mailto = safeMailHref(email);
    contact.push(mailto ? { text: email, href: mailto } : { text: email });
  }
  if (contact.length > 0) lines.push({ role: "contact", runs: contact });

  const website = safeWebHref(input.website);
  if (website) {
    lines.push({
      role: "website",
      runs: [{ text: displayUrl(input.website), href: website }],
    });
  }

  const socials = input.socials.flatMap((social) => socialRun(social));
  if (socials.length > 0) {
    const runs: TextRun[] = [];
    socials.forEach((social, index) => {
      if (index > 0) runs.push({ text: "  ·  ", color: EMAIL.rule });
      runs.push(social);
    });
    lines.push({ role: "social", runs });
  }

  return lines;
}

function socialRun(social: SocialLink): TextRun[] {
  const href = safeWebHref(social.url);
  if (!href) return [];
  return [{ text: platformLabel(social.platform), href }];
}

export function imageAlt(input: SignatureInput): string {
  const spec = STYLES[input.animation];
  if (spec.id === "pulse-badge") return badgeCopy(input);
  if (spec.kind === "banner") return bannerCopy(input);
  return input.fullName.trim() || "Logo";
}

export function buildSignature(input: SignatureInput): SignatureDocument {
  const lines = signatureLines(input);
  const spec = STYLES[input.animation];
  const resolved = resolveGifUrl(input.gifUrl);
  const href = safeWebHref(input.website);
  const alt = imageAlt(input);
  const link = inkOnWhite(input.primary);
  const image = renderImage(resolved.url, spec.displayWidth, spec.displayHeight, alt, href);
  const text = renderTextTable(lines, link);

  const table =
    spec.kind === "mark"
      ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr>
    <td style="padding:0 ${EMAIL.columnGap}px 0 0;vertical-align:middle;">${image}</td>
    <td style="padding:0;vertical-align:middle;">${text}</td>
  </tr>
</table>`
      : `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
  <tr>
    <td style="padding:0;vertical-align:top;">${text}</td>
  </tr>
  <tr>
    <td style="padding:${EMAIL.bannerGap}px 0 0;vertical-align:top;">${image}</td>
  </tr>
</table>`;

  const html = `<!-- Signature Builder by Good Timber Studio -->
<div style="font-family:${EMAIL.font};">
${table}
</div>`;

  const plain = lines
    .map((line) => line.runs.map((run) => run.text).join("").replaceAll(/\s+/g, " ").trim())
    .join("\n");

  return { html, plain, lines, imageUrl: resolved.url, imageReady: resolved.ready, alt, href };
}

function renderTextTable(lines: SignatureLine[], link: string): string {
  const rows = lines
    .map((line, index) => {
      const pad = index === lines.length - 1 ? 0 : 2;
      return `    <tr>
      <td style="${lineCss(line.role, link, pad)}">${renderRuns(line.runs, signatureLineColor(line.role, link))}</td>
    </tr>`;
    })
    .join("\n");
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
${rows}
  </table>`;
}

export function signatureLineColor(role: SignatureLine["role"], link: string): string {
  if (role === "name") return EMAIL.nameColor;
  if (role === "title") return EMAIL.muted;
  return link;
}

function lineCss(role: SignatureLine["role"], link: string, pad: number): string {
  const color = signatureLineColor(role, link);
  const common = `padding:0 0 ${pad}px;font-family:${EMAIL.font};color:${color};word-break:break-word;`;
  if (role === "name") {
    return `${common}font-size:${EMAIL.nameSize}px;line-height:${EMAIL.nameLine};font-weight:bold;`;
  }
  const weight = role === "company" ? "font-weight:bold;" : "";
  return `${common}font-size:${EMAIL.bodySize}px;line-height:${EMAIL.bodyLine};${weight}`;
}

function renderRuns(runs: TextRun[], lineColorValue: string): string {
  return runs
    .map((run) => {
      const text = escapeHtml(run.text);
      const color = run.color ?? lineColorValue;
      if (run.href) {
        return `<a href="${escapeHtml(run.href)}" style="color:${color};text-decoration:none;">${text}</a>`;
      }
      if (run.color) return `<span style="color:${escapeHtml(run.color)};">${text}</span>`;
      return text;
    })
    .join("");
}

function renderImage(src: string, width: number, height: number, alt: string, href: string | null): string {
  const img = `<img src="${escapeHtml(src)}" width="${width}" height="${height}" alt="${escapeHtml(alt)}" border="0" style="display:block;border:0;outline:none;text-decoration:none;width:${width}px;height:${height}px;" />`;
  if (!href) return img;
  return `<a href="${escapeHtml(href)}" style="text-decoration:none;">${img}</a>`;
}
