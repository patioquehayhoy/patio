// Correos de Patio (16 dic 2026; docs/CRECIMIENTO_2026-12-16.md). Las medidas de los correos
// de entrar (supabase/templates/generar.py: columna de 600, letra del sistema, título 24/30,
// texto 17/24, pie 12/16, logo de 48) con el orden de los de Instagram: título, texto, un
// botón en naranja y, si hay, «Sugerencias para ti» con su «Ver todo». Ninguna palabra sola
// en el último renglón (como noWidow en la app) y un enlace para dejar de recibirlos.

const LOGO = 'https://gjfjsjlrgycrgmcbjrus.supabase.co/storage/v1/object/public/Patio%20ID/p-icon-correo.png';
const FONT = "-apple-system,BlinkMacSystemFont,'SF Pro Text','Helvetica Neue',Helvetica,Arial,sans-serif";
const INK = '#1D1D1F';
const GRAY = '#6E6E73';
const LINE = '#D2D2D7';
const LINK = '#0066CC';
const ACCENT = '#F2612F';
// El gris de la app (theme.fill) sobre blanco.
const FILL = '#EFEFF0';

const TITLE = `font-size:24px;line-height:30px;font-weight:600;color:${INK};`;
const BODY = `font-size:17px;line-height:24px;font-weight:400;color:${INK};`;
const LABEL = `font-size:15px;line-height:20px;font-weight:600;color:${INK};`;
const NAME = `font-size:15px;line-height:20px;font-weight:600;color:${INK};`;
const SUB = `font-size:13px;line-height:18px;font-weight:400;color:${GRAY};`;
const FOOT = `font-size:12px;line-height:16px;font-weight:400;color:${GRAY};`;

export type EmailScope = 'news' | 'social' | 'tips';
export type EmailPerson = { name: string; sub?: string; avatarUrl?: string | null; url: string };
export type EmailContent = {
  /** La línea gris que se ve en la bandeja junto al asunto. */
  preview: string;
  title: string;
  paragraphs: string[];
  button?: { label: string; url: string };
  people?: { label: string; seeAll?: { label: string; url: string }; items: EmailPerson[] };
  /** «Te llegó porque…»: una frase, en el pie. */
  why: string;
  to: string;
  unsubscribeUrl: string;
};

export const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Como noWidow de la app: la última palabra nunca baja sola. */
export function noWidowHtml(value: string): string {
  const safe = escapeHtml(value.trim());
  const at = safe.lastIndexOf(' ');
  return at > 0 && safe.slice(at + 1).length < 16 ? `${safe.slice(0, at)}&nbsp;${safe.slice(at + 1)}` : safe;
}

function row(html: string, style: string, below: number): string {
  return `          <tr>\n            <td style="padding:0 0 ${below}px 0;${style}">\n              ${html}\n            </td>\n          </tr>\n`;
}

// El botón: 50 de alto y esquina 12.5, como el de la app; en Outlook, una tabla con fondo.
function button(label: string, url: string): string {
  return `<table cellpadding="0" cellspacing="0" role="presentation"><tr><td style="background:${ACCENT};border-radius:12.5px;">`
    + `<a href="${escapeHtml(url)}" style="display:inline-block;padding:15px 24px;font-size:17px;line-height:20px;font-weight:600;color:#FFFFFF;text-decoration:none;">${noWidowHtml(label)}</a>`
    + '</td></tr></table>';
}

function avatar(person: EmailPerson): string {
  if (person.avatarUrl) {
    return `<img src="${escapeHtml(person.avatarUrl)}" width="44" height="44" alt="" style="display:block;width:44px;height:44px;border-radius:22px;object-fit:cover;" />`;
  }
  const initial = escapeHtml((person.name.trim()[0] ?? '?').toUpperCase());
  return `<table cellpadding="0" cellspacing="0" role="presentation"><tr><td width="44" height="44" align="center" valign="middle" style="width:44px;height:44px;border-radius:22px;background:${FILL};font-size:17px;line-height:22px;font-weight:600;color:${GRAY};">${initial}</td></tr></table>`;
}

// Cada persona: su foto de 44, su nombre y por qué la conoces, y «Ver perfil» en el gris de
// la app (el naranja es solo del botón principal, como en la app).
function people(block: NonNullable<EmailContent['people']>): string {
  const head = `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>`
    + `<td style="${LABEL}">${noWidowHtml(block.label)}</td>`
    + (block.seeAll ? `<td align="right" style="${LABEL}"><a href="${escapeHtml(block.seeAll.url)}" style="color:${LINK};text-decoration:none;">${escapeHtml(block.seeAll.label)}</a></td>` : '')
    + '</tr></table>';
  const items = block.items.map((person) => `<table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="margin-top:12px;"><tr>`
    + `<td width="44" valign="middle" style="width:44px;">${avatar(person)}</td>`
    + `<td valign="middle" style="padding:0 12px;"><div style="${NAME}">${escapeHtml(person.name)}</div>${person.sub ? `<div style="${SUB}">${noWidowHtml(person.sub)}</div>` : ''}</td>`
    + `<td align="right" valign="middle"><a href="${escapeHtml(person.url)}" style="display:inline-block;padding:8px 16px;border-radius:9px;background:${FILL};font-size:15px;line-height:20px;font-weight:600;color:${INK};text-decoration:none;white-space:nowrap;">Ver perfil</a></td>`
    + '</tr></table>').join('');
  return head + items;
}

export function renderEmail(content: EmailContent): { html: string; text: string } {
  const blocks: string[] = [row(noWidowHtml(content.title), TITLE, 8)];
  content.paragraphs.forEach((paragraph, index) => {
    const last = index === content.paragraphs.length - 1;
    blocks.push(row(noWidowHtml(paragraph), BODY, last ? 24 : 16));
  });
  if (content.button) blocks.push(row(button(content.button.label, content.button.url), '', 32));
  if (content.people?.items.length) blocks.push(row(people(content.people), '', 32));
  const html = `<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
</head>
<body style="margin:0;padding:0;background:#FFFFFF;-webkit-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#FFFFFF;">${escapeHtml(content.preview)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation" style="background:#FFFFFF;">
    <tr>
      <td align="center" style="padding:40px 24px 40px 24px;">
        <!--[if mso]><table width="600" cellpadding="0" cellspacing="0" role="presentation"><tr><td><![endif]-->
        <table cellpadding="0" cellspacing="0" role="presentation" style="width:100%;max-width:600px;font-family:${FONT};color:${INK};text-align:left;">
          <tr>
            <td style="padding:0 0 32px 0;">
              <img src="${LOGO}" width="48" height="48" alt="Patio" style="display:block;border:1px solid #E5E5E0;border-radius:11px;" />
            </td>
          </tr>
${blocks.join('')}          <tr>
            <td style="border-top:1px solid ${LINE};padding:16px 0 0 0;${FOOT}">
              ${noWidowHtml(content.why)}<br>
              Enviado a&nbsp;${escapeHtml(content.to)}<br>
              <a href="${escapeHtml(content.unsubscribeUrl)}" style="color:${LINK};text-decoration:none;white-space:nowrap;">Dejar de recibir estos correos</a><br>
              <a href="mailto:quehayhoy.patio@gmail.com" style="color:${LINK};text-decoration:none;">Ayuda</a>&nbsp;&nbsp;|&nbsp;&nbsp;Patio, Ciudad de&nbsp;México
            </td>
          </tr>
        </table>
        <!--[if mso]></td></tr></table><![endif]-->
      </td>
    </tr>
  </table>
</body>
</html>
`;
  const text = [
    content.title,
    '',
    ...content.paragraphs.flatMap((paragraph) => [paragraph, '']),
    ...(content.button ? [`${content.button.label}: ${content.button.url}`, ''] : []),
    ...(content.people?.items.length ? [content.people.label, ...content.people.items.map((person) => `- ${person.name}${person.sub ? ` · ${person.sub}` : ''}: ${person.url}`), ''] : []),
    content.why,
    `Dejar de recibir estos correos: ${content.unsubscribeUrl}`,
  ].join('\n');
  return { html, text };
}

// ── Enlaces firmados para dejar de recibir (sin sesión: se tocan desde el correo) ──
const encoder = new TextEncoder();
function linkSecret(): string {
  const secret = Deno.env.get('EMAIL_LINK_SECRET') ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!secret) throw new Error('Falta el secreto de los enlaces de correo');
  return secret;
}
async function sign(value: string): Promise<string> {
  const key = await crypto.subtle.importKey('raw', encoder.encode(linkSecret()), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signature = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(value)));
  return btoa(String.fromCharCode(...signature)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '').slice(0, 32);
}
export async function unsubscribeUrl(userId: string, scope: EmailScope): Promise<string> {
  const base = (Deno.env.get('SUPABASE_URL') ?? '').replace(/\/$/, '');
  const signature = await sign(`${userId}:${scope}`);
  return `${base}/functions/v1/email-unsubscribe?u=${encodeURIComponent(userId)}&t=${scope}&s=${signature}`;
}
export async function validUnsubscribe(userId: string, scope: string, signature: string): Promise<boolean> {
  if (!/^[0-9a-f-]{36}$/i.test(userId) || !['news', 'social', 'tips'].includes(scope) || !signature) return false;
  const expected = await sign(`${userId}:${scope}`);
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let index = 0; index < expected.length; index++) diff |= expected.charCodeAt(index) ^ signature.charCodeAt(index);
  return diff === 0;
}

export const SCOPE_COLUMN: Record<EmailScope, string> = { news: 'email_news', social: 'email_social', tips: 'email_tips' };

/** A dónde llevan los botones: la web de Patio cuando exista (quehayhoy.mx); antes, la tienda. */
export function appLink(path = ''): string {
  const web = Deno.env.get('PATIO_WEB_URL')?.replace(/\/$/, '');
  if (web) return `${web}/${path.replace(/^\//, '')}`;
  return 'https://apps.apple.com/mx/app/id6760884735';
}

/** Manda por Resend. Sin RESEND_API_KEY no hay proveedor: la corrida solo cuenta. */
export function hasEmailProvider(): boolean {
  return !!Deno.env.get('RESEND_API_KEY');
}
export async function sendEmail(message: { to: string; subject: string; html: string; text: string; unsubscribeUrl: string }): Promise<boolean> {
  const key = Deno.env.get('RESEND_API_KEY');
  if (!key) return false;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    signal: AbortSignal.timeout(15_000),
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: Deno.env.get('EMAIL_FROM') ?? 'Patio <hola@quehayhoy.mx>',
      to: [message.to],
      subject: message.subject,
      html: message.html,
      text: message.text,
      // Gmail y Yahoo piden darse de baja de un toque (RFC 8058).
      headers: { 'List-Unsubscribe': `<${message.unsubscribeUrl}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    }),
  });
  if (!response.ok) console.error('sendEmail', response.status, await response.text().catch(() => ''));
  return response.ok;
}
