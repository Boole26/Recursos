// Plantilla única de correos del producto. Siempre HTML + texto, en el idioma
// de la persona y sin la mascota.
import { emailCopy, type EmailCopy, type Lang } from '@app/shared';

// TODO(plantilla): sitio, colores y logo de los correos (public/email/ del sitio del producto).
const SITE = 'https://example.com';
const C = {
  green: '#05372E',
  arena: '#FBF6EE',
  white: '#FFFFFF',
  mentaSoft: '#D7F1E6',
  ink: '#05372E',
  muted: '#4D6A63',
  coral: '#FF8A73',
  onCoral: '#02241D',
  coralText: '#B23A26',
};
const DISPLAY = "'Outfit', 'Figtree', 'Helvetica Neue', Arial, sans-serif";
const TEXT = "'Figtree', 'Helvetica Neue', Arial, sans-serif";

export const esc = (s: unknown) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export function renderEmail(lang: Lang, copy: EmailCopy, url: string): RenderedEmail {
  const footer = emailCopy.footer[lang];
  const html = `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light">
<title>${esc(copy.subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Outfit:wght@600;700&display=swap" rel="stylesheet">
<style>@media (max-width:620px){.fn-card{padding:28px 22px !important}.fn-head{padding:22px !important}.fn-title{font-size:25px !important}.fn-btn{display:block !important;text-align:center !important}}</style>
</head>
<body style="margin:0;padding:0;background:${C.arena};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.arena};">${esc(copy.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.arena}" style="background:${C.arena};"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td class="fn-head" bgcolor="${C.green}" style="background:${C.green};border-radius:24px 24px 0 0;padding:26px 40px;">
<a href="${SITE}" target="_blank"><img src="${SITE}/email/logo-negativo.png" width="112" height="53" alt="Mi Producto" style="display:block;border:0;outline:none;"></a>
</td></tr>
<tr><td class="fn-card" bgcolor="${C.white}" style="background:${C.white};border-radius:0 0 24px 24px;padding:36px 40px;font-family:${TEXT};color:${C.ink};">
<p style="margin:0 0 10px;font-size:12px;line-height:16px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:${C.coralText};">${esc(copy.overline)}</p>
<h1 class="fn-title" style="margin:0 0 14px;font-family:${DISPLAY};font-size:30px;line-height:36px;font-weight:700;color:${C.ink};">${esc(copy.title)}</h1>
<p style="margin:0 0 24px;font-size:16px;line-height:25px;color:${C.muted};">${esc(copy.intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;"><tr><td>
<a href="${esc(url)}" class="fn-btn" target="_blank" style="display:inline-block;background:${C.coral};color:${C.onCoral};font-family:${TEXT};font-size:16px;font-weight:700;line-height:20px;text-decoration:none;padding:14px 24px;border-radius:999px;">${esc(copy.button)}</a>
</td></tr></table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;"><tr>
<td bgcolor="${C.mentaSoft}" style="background:${C.mentaSoft};border-radius:14px;padding:14px 18px;border-left:6px solid ${C.coral};font-size:14px;line-height:21px;color:${C.ink};">${esc(copy.note)}</td>
</tr></table>
<p style="margin:16px 0 0;font-size:13px;line-height:19px;color:${C.muted};word-break:break-all;">${lang === 'en' ? "If the button doesn't work, copy this link:" : 'Si el botón no funciona, copia este enlace:'}<br><a href="${esc(url)}" style="color:${C.ink};">${esc(url)}</a></p>
</td></tr>
<tr><td align="center" style="padding:26px 16px 8px;font-family:${TEXT};">
<p style="margin:0 0 6px;font-family:${DISPLAY};font-size:16px;line-height:22px;font-weight:700;color:${C.green};">${esc(footer)}</p>
<p style="margin:0;font-size:13px;line-height:20px;color:${C.muted};"><a href="${SITE}" style="color:${C.green};font-weight:600;">example.com</a> &middot; <a href="mailto:info@example.com" style="color:${C.green};font-weight:600;">info@example.com</a><br>Mi Producto App LLC &middot; Georgia, ${lang === 'en' ? 'USA' : 'EE. UU.'}</p>
</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    copy.title,
    '',
    copy.intro,
    '',
    `${copy.button}: ${url}`,
    '',
    copy.note,
    '',
    '—',
    footer,
    'example.com · info@example.com',
  ].join('\n');

  return { subject: copy.subject, html, text };
}
