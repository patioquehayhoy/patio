#!/usr/bin/env node
/* global __dirname */
// Lo que Patio manda, como llega (16 dic 2026): los tres mensajes de invitación, lo que dice
// «Tengo un código», los once correos y el de entrar, con casos largos. Sale del código de verdad:
// lib/invites.ts y la función send-lifecycle-emails corriendo sin red (scripts/tests/email-world.cjs),
// así que lo que se ve aquí es lo que se manda. Uso: node scripts/design/mensajes.cjs

const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { root, SECRET, ENV, MONDAY, loadEdge, fakeDb, resend, cronRequest } = require('../tests/email-world.cjs');

const OUT = path.join(root, 'artifacts/patio-mensajes.html');

const esc = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Como noWidow: la última palabra nunca baja sola.
function nw(value) {
  const safe = esc(value.trim());
  const at = safe.lastIndexOf(' ');
  return at > 0 && safe.slice(at + 1).length < 16 ? `${safe.slice(0, at)}&nbsp;${safe.slice(at + 1)}` : safe;
}

// ── lib/invites.ts de verdad ──
function loadInvites() {
  const source = ts.transpileModule(fs.readFileSync(path.join(root, 'lib/invites.ts'), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const mocks = {
    '@react-native-async-storage/async-storage': {},
    'react-native': { Share: {} },
    './analytics': { track() {} },
    './menu-store': { getFonditaName: () => '' },
    './my-public-name': { peekMyPublicName: () => null, loadMyPublicName: async () => null },
    './supabase': { supabase: {} },
  };
  const module = { exports: {} };
  new Function('require', 'module', 'exports', source)((id) => mocks[id], module, module.exports);
  return module.exports;
}

// ── Los correos de verdad, con una base de ejemplo ──
const P = {
  uno: '11111111-1111-4111-8111-111111111111',
  tres: '22222222-2222-4222-8222-222222222222',
  siete: '33333333-3333-4333-8333-333333333333',
  duena: '44444444-4444-4444-8444-444444444444',
  fonda: '55555555-5555-4555-8555-555555555555',
  comensal: '66666666-6666-4666-8666-666666666666',
  guero: '77777777-7777-4777-8777-777777777777',
  caro: '88888888-8888-4888-8888-888888888888',
  sofia: '99999999-9999-4999-8999-999999999999',
  lupita: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  beto: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
};

const TYPICAL = {
  uno: 'Cocina Doña Mary', tres: 'La Esquina', siete: 'Tortas Don Polo',
  fonda: 'Fonda Lupita', guero: 'Tacos El Güero', caro: 'Caro Méndez',
  people: [['Sofía Ramírez', 'Te sigue'], ['Lupita Hernández', 'Sofía y 2 más en común'], ['Beto Cruz', '3 lugares en común']],
  likes: 3, comments: 1,
};
const LONG = {
  uno: 'Cocina Económica Jardines del Pedregal de San Ángel', tres: 'La Esquina', siete: 'Tortas Don Polo',
  fonda: 'Antojitos y Comida Corrida La Esperanza de Tlalpan', guero: 'Tacos El Güero', caro: 'Ximena Alejandra Rodríguez Montes de Oca',
  people: [['María Fernanda de la Garza Villaseñor', 'Alejandra y 12 más en común'], ['José Guadalupe Hernández Domínguez', 'Se unió con tu invitación'], ['Beto Cruz', '14 lugares en común']],
  likes: 12480, comments: 236,
};

function world(names) {
  const ago = (hours) => new Date(Date.parse(MONDAY) - hours * 3_600_000).toISOString();
  const tables = {
    notification_preferences: [],
    email_log: [],
    referrals: [
      { id: 'r-negocio', inviter_id: P.duena, invitee_id: P.fonda, claimed_at: ago(30) },
      { id: 'r-fonda', inviter_id: P.comensal, invitee_id: P.guero, claimed_at: ago(20) },
      { id: 'r-amiga', inviter_id: P.comensal, invitee_id: P.caro, claimed_at: ago(10) },
    ],
    referral_rewards: [
      { id: 'w-fonda', referral_id: 'r-negocio', user_id: P.fonda, days: 30, created_at: ago(2) },
      { id: 'w-duena', referral_id: 'r-negocio', user_id: P.duena, days: 30, created_at: ago(2) },
    ],
    marcas: [{ id: 'm-duena', propietario_principal: P.duena }],
    negocios: [
      { id: 'n-fonda', owner_id: P.fonda, nombre: names.fonda, created_at: ago(40) },
      { id: 'n-guero', owner_id: P.guero, nombre: names.guero, created_at: ago(22) },
    ],
    user_profiles: [{ user_id: P.caro, display_name: names.caro }],
    email_campaigns: [{
      key: 'invita-a-tu-fonda', subject: 'Ya puedes invitar a tu fonda', title: 'Invita a tu fonda a Patio',
      body: 'Si tu fonda de siempre todavía no está en Patio, invítala desde Ajustes: le llega tu código por WhatsApp.\n\nCuando publique su menú tres días, gana un mes de Patio Pro, y tú sabes qué hay hoy sin preguntar.',
      button_label: 'Invitar a mi fonda', button_url: 'https://apps.apple.com/mx/app/id6760884735', send_after: ago(1),
    }],
  };
  const people = [P.sofia, P.lupita, P.beto];
  const rpcs = {
    cron_secret: SECRET,
    email_business_onboarding: [
      { user_id: P.uno, negocio_id: 'n-uno', negocio_name: names.uno, day: 1, published: false },
      { user_id: P.tres, negocio_id: 'n-tres', negocio_name: names.tres, day: 3, published: true },
      { user_id: P.siete, negocio_id: 'n-siete', negocio_name: names.siete, day: 7, published: true },
    ],
    email_campaign_audience: [{ user_id: P.caro }],
    email_review_activity: [{ user_id: P.caro, likes: names.likes, comments: names.comments }],
    email_suggestion_targets: [{ user_id: P.caro }],
    people_you_may_know_for: ({ p_user }) => (p_user === P.caro ? names.people.map(([name, reason], index) => ({
      user_id: people[index], display_name: name, handle: null, avatar_url: index === 1 ? null : null, reason,
    })) : []),
  };
  const db = fakeDb(tables, rpcs);
  const address = {
    [P.uno]: 'cocinadonamary@gmail.com', [P.tres]: 'laesquina.coyoacan@gmail.com', [P.siete]: 'tortasdonpolo@hotmail.com',
    [P.duena]: 'rosa.fonda@gmail.com', [P.fonda]: 'fondalupita@gmail.com', [P.comensal]: 'andres.lopez@icloud.com',
    [P.guero]: 'tacoselguero@gmail.com', [P.caro]: 'caro.mendez@gmail.com',
  };
  db.admin.auth.admin.getUserById = async (id) => ({ data: { user: { id, email: address[id], is_anonymous: false } }, error: null });
  return db;
}

async function emails(names) {
  const db = world(names);
  const mail = resend();
  const handler = loadEdge('send-lifecycle-emails', { admin: db.admin, env: { ...ENV, SUPABASE_URL: 'https://gjfjsjlrgycrgmcbjrus.supabase.co', RESEND_API_KEY: 're_test' }, fetch: mail.fetchImpl, now: MONDAY });
  const response = await handler(cronRequest());
  if (response.status !== 200) throw new Error(`send-lifecycle-emails: ${response.status} ${await response.text()}`);
  // Cada correo se anota en email_log justo antes de salir: van en el mismo orden.
  return mail.sent.map((email, index) => {
    const log = db.tables.email_log[index];
    const scope = /[?&]t=(news|social|tips)/.exec(email.headers['List-Unsubscribe'])?.[1];
    const preview = /<div style="display:none;[^"]*">([^<]*?)&#8199;/.exec(email.html)?.[1] ?? '';
    return { ...email, kind: log.kind, ref: log.ref, scope, preview };
  });
}

const SCOPES = { news: 'Novedades de Patio', social: 'Amigos y sugerencias', tips: 'Consejos para tu negocio' };
const WHEN = {
  negocio_dia_1: ['Al negocio, el día siguiente de abrir su ficha', 'Solo si todavía no publica su primer menú.'],
  negocio_dia_3: ['Al negocio, al tercer día', 'Publique o no.'],
  negocio_dia_7: ['Al negocio, a la semana', 'Publique o no.'],
  'invitacion_aceptada:r-negocio': ['A quien invitó, cuando otro negocio usa su código', '«Los dos ganan» solo si quien invita es dueño principal de un negocio.'],
  'invitacion_aceptada:r-fonda': ['A un comensal, cuando su fonda usa su código', 'Un comensal no gana Pro: solo la fonda.'],
  'invitacion_aceptada:r-amiga': ['A quien invitó, cuando una amiga usa su código', 'Sin negocio de por medio, no se habla de Pro.'],
  'invitacion_premio:w-fonda': ['Al negocio invitado, cuando publica su tercer día', 'El mes se aplica solo; si paga en la tienda, espera a que termine.'],
  'invitacion_premio:w-duena': ['A quien lo invitó, el mismo día', 'Hasta 12 al año.'],
  resenas_semana: ['Los lunes, si a alguien le gustó o comentó su reseña', 'Solo a quien no abrió Patio en tres días; sin novedades, no sale.'],
  sugerencias: ['Los lunes, con personas que quizá conozca', 'Solo a quien no abrió Patio en una semana; sin sugerencias, no sale.'],
  campaign: ['Cuando programamos una novedad', 'Para todos, comensales o negocios, y si va con una función, a quien ya la ve. El texto de ejemplo es mío.'],
};
const whenOf = (email) => WHEN[`${email.kind}:${email.ref}`] ?? WHEN[email.kind] ?? ['', ''];
const LONG_KINDS = new Set(['negocio_dia_1', 'invitacion_aceptada:r-negocio', 'resenas_semana', 'sugerencias']);

function frame(html) {
  return `<iframe class="mail" title="Correo" srcdoc="${html.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"></iframe>`;
}

function inbox(list) {
  return `<div class="inbox card">${list.map((email, index) => `
    <a class="row" href="#correo-${index + 1}">
      <div class="from"><b>Patio</b><span>11:00</span></div>
      <div class="subject">${esc(email.subject)}</div>
      <div class="preview">${esc(email.preview)}</div>
    </a>`).join('')}
  </div>`;
}

function mailCard(email, index, prefix = 'correo') {
  const [when, note] = whenOf(email);
  return `
  <article class="mailcard" id="${prefix}-${index + 1}">
    <div class="meta">
      <p class="n">${index + 1}</p>
      <h3>${nw(when)}</h3>
      <p class="note">${nw(note)}</p>
      <dl>
        <dt>asunto</dt><dd>${esc(email.subject)}</dd>
        <dt>junto al asunto</dt><dd>${esc(email.preview)}</dd>
        <dt>se apaga en</dt><dd>Notificaciones › Correo › ${esc(SCOPES[email.scope] ?? '')}, o con el enlace del pie</dd>
      </dl>
    </div>
    <div class="screen">${frame(email.html)}</div>
  </article>`;
}

function chat(label, message) {
  const linked = esc(message).replace(/(https:\/\/\S+|patio:\/\/\S+)/g, '<span class="link">$1</span>').replace(/\n/g, '<br>');
  return `
  <figure class="chat">
    <figcaption>${nw(label)}</figcaption>
    <div class="wa"><div class="bubble">${linked}<span class="time">12:41</span></div></div>
  </figure>`;
}

async function main() {
  const invites = loadInvites();
  const typical = await emails(TYPICAL);
  const long = (await emails(LONG)).filter((email) => LONG_KINDS.has(email.kind) || LONG_KINDS.has(`${email.kind}:${email.ref}`));
  const login = fs.readFileSync(path.join(root, 'supabase/templates/magic-link.html'), 'utf8')
    .replace(/\{\{ \.Token \}\}/g, '482913').replace(/\{\{ \.ConfirmationURL \}\}/g, '#').replace(/\{\{ \.Email \}\}/g, 'caro.mendez@gmail.com');
  const code = 'K7M2QX';
  const none = { invited: 0, qualified: 0, rewardDays: 0 };

  const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Patio · Lo que Patio manda</title>
<style>
  :root { color-scheme: light; --ink: #1D1D1F; --gray: #6E6E73; --line: rgba(0,0,0,0.12); --fill: #EFEFF0; --bg: #F5F5F7; --accent: #F2612F; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink); font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
  .wrap { max-width: 1240px; margin: 0 auto; padding: 48px 32px 96px; }
  header { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap; }
  h1 { font-size: 40px; line-height: 48px; font-weight: 700; margin: 0 0 8px; }
  .lead { font-size: 17px; line-height: 24px; color: var(--gray); margin: 0; max-width: 760px; }
  nav { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 24px; }
  nav a { font-size: 15px; line-height: 20px; font-weight: 600; color: var(--ink); text-decoration: none; background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 10px 16px; }
  .seg { display: inline-flex; background: var(--fill); border-radius: 11px; padding: 2px; }
  .seg button { font: inherit; font-size: 15px; line-height: 20px; font-weight: 600; border: 0; background: transparent; color: var(--ink); padding: 10px 16px; border-radius: 9px; cursor: pointer; }
  .seg button.on { background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,0.12); }
  h2 { font-size: 32px; line-height: 39px; font-weight: 700; margin: 80px 0 8px; }
  h2 + .lead { margin-bottom: 32px; }
  .label { font-size: 13px; line-height: 18px; font-weight: 700; color: var(--gray); margin: 48px 0 8px 12px; }
  .card { background: #fff; border: 1px solid var(--line); border-radius: 18px; }
  ul.rules { margin: 0; padding: 16px 16px 16px 36px; font-size: 15px; line-height: 22px; }
  ul.rules li + li { margin-top: 8px; }
  /* Invitaciones */
  .chats { display: grid; grid-template-columns: repeat(auto-fit, minmax(330px, 1fr)); gap: 24px; }
  .chat { margin: 0; }
  .chat figcaption { font-size: 13px; line-height: 18px; font-weight: 700; color: var(--gray); margin: 0 0 8px 12px; }
  .wa { background: #EFEAE2; border-radius: 18px; padding: 16px 12px 16px 48px; min-height: 100%; }
  .bubble { background: #D9FDD3; border-radius: 12px 2px 12px 12px; padding: 8px 12px 20px; font-size: 15px; line-height: 21px; position: relative; box-shadow: 0 1px 1px rgba(0,0,0,0.08); overflow-wrap: anywhere; }
  .bubble .link { color: #027EB5; }
  .bubble .time { position: absolute; right: 10px; bottom: 4px; font-size: 11px; line-height: 14px; color: #667781; }
  table.list { width: 100%; border-collapse: collapse; font-size: 15px; line-height: 20px; }
  table.list td { padding: 12px; vertical-align: top; }
  table.list tr + tr td { border-top: 1px solid var(--line); }
  table.list td:first-child { width: 34%; font-weight: 600; }
  table.list .sub { color: var(--gray); font-size: 13px; line-height: 18px; }
  /* Correos */
  .inbox { max-width: 420px; overflow: hidden; }
  .inbox .row { display: block; padding: 12px 16px; color: inherit; text-decoration: none; }
  .inbox .row + .row { border-top: 1px solid var(--line); }
  .inbox .row:hover { background: var(--fill); }
  .inbox .from { display: flex; justify-content: space-between; font-size: 17px; line-height: 22px; }
  .inbox .from span { font-size: 15px; color: var(--gray); }
  .inbox .subject { font-size: 15px; line-height: 20px; margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .inbox .preview { font-size: 15px; line-height: 20px; color: var(--gray); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .bandeja { display: grid; grid-template-columns: 420px 1fr; gap: 32px; align-items: start; }
  @media (max-width: 900px) { .bandeja { grid-template-columns: 1fr; } }
  .mailcard { display: grid; grid-template-columns: 300px 1fr; gap: 32px; padding: 32px 0; border-top: 1px solid var(--line); }
  .mailcard:first-of-type { border-top: 0; }
  @media (max-width: 900px) { .mailcard { grid-template-columns: 1fr; } }
  .meta .n { font-size: 13px; line-height: 18px; font-weight: 700; color: var(--accent); margin: 0 0 4px; }
  .meta h3 { font-size: 21px; line-height: 26px; margin: 0 0 8px; }
  .meta .note { font-size: 15px; line-height: 20px; color: var(--gray); margin: 0 0 16px; }
  .meta dl { margin: 0; font-size: 15px; line-height: 20px; }
  .meta dt { font-size: 13px; line-height: 18px; font-weight: 700; color: var(--gray); margin-top: 12px; }
  .meta dd { margin: 2px 0 0; }
  .screen { display: flex; justify-content: center; background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 16px 0; }
  iframe.mail { border: 0; width: 390px; height: 900px; display: block; background: #fff; }
  body.desk iframe.mail { width: 680px; }
  .reasons { counter-reset: r; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <div>
      <h1>Lo que Patio manda</h1>
      <p class="lead">${nw('Las invitaciones, los correos y las sugerencias como le llegan a cada persona. Sale del código de verdad, con datos de ejemplo y casos largos. Los textos son provisionales: la voz la pones tú.')}</p>
      <nav><a href="#invitaciones">Invitaciones</a><a href="#correos">Correos</a><a href="#largos">Casos largos</a><a href="#entrar">El de entrar</a><a href="#sugerencias">Sugerencias</a></nav>
    </div>
    <div class="seg" role="tablist" aria-label="Ver los correos">
      <button class="on" data-mode="phone" role="tab">En el teléfono</button><button data-mode="desk" role="tab">En la computadora</button>
    </div>
  </header>

  <h2 id="invitaciones">Invitaciones</h2>
  <p class="lead">${nw(`Se comparten con la hoja del sistema (WhatsApp primero). Cada cuenta tiene su código de seis letras y números, sin 0, O, 1 ni I. Aquí, ${code}. A un negocio le llega el mensaje largo firmado con el nombre de quien invita (Jev: confía 53 % contra 19 % sin nombre); a los amigos, el corto y sin firma, porque WhatsApp ya dice quién lo manda.`)}</p>
  <div class="chats">
    ${chat('Un negocio invita al de al lado (Ajustes del negocio, solo el dueño principal)', invites.inviteMessage('negocio', code, 'Fonda Doña Rosa'))}
    ${chat('Un comensal invita a su fonda', invites.inviteMessage('fonda', code, 'Ana R.'))}
    ${chat('Un comensal invita a sus amigos', invites.inviteMessage('amigos', code))}
  </div>

  <p class="label">en ajustes</p>
  <div class="card"><table class="list">
    <tr><td>Invita al negocio de al lado</td><td>${esc(invites.referralLine('negocio', none))}<div class="sub">${nw(`Después: «${invites.referralLine('negocio', { invited: 2, qualified: 1, rewardDays: 30 })}» o «${invites.referralLine('negocio', { invited: 1, qualified: 0, rewardDays: 0 })}».`)}</div></td></tr>
    <tr><td>Invita a tus amigos</td><td>${esc(invites.referralLine('amigos', none))}</td></tr>
    <tr><td>Invita a tu fonda</td><td>${esc(invites.referralLine('fonda', none))}</td></tr>
    <tr><td>Tengo un código</td><td>${nw('También en la bienvenida, abajo de «¿Tienes un negocio?»: ahí lo busca quien llega con el mensaje. En Ajustes, negocio: «Si otro negocio te invitó». Comensal: «Si alguien te invitó a Patio». Se ve los primeros 30 días de la cuenta, que es cuando un código sirve.')}</td></tr>
  </table></div>

  <p class="label">lo que dice «código de invitación»</p>
  <div class="card"><table class="list">
    <tr><td>Un negocio lo usa</td><td>«Listo» · ${esc('Cuando publiques tu menú tres días distintos, ganas un mes de Patio Pro.')}</td></tr>
    <tr><td>Un comensal lo usa</td><td>${nw('Se abre «Sugerencias para ti» con quien lo invitó primero, para seguirlo.')}</td></tr>
    <tr><td>Sin cuenta</td><td>«Guardamos tu código» · ${esc('Se usa solo en cuanto entres a tu cuenta.')} ${nw('Regresa a donde estabas.')}</td></tr>
    ${Object.entries(invites.CLAIM_MESSAGES).map(([key, text]) => `<tr><td>${esc({ invalid: 'No existe', own: 'Es el suyo', already: 'Ya usó uno', too_late: 'Pasaron 30 días', offline: 'Sin conexión' }[key] ?? key)}</td><td>${esc(text)}</td></tr>`).join('')}
  </table></div>

  <h2 id="correos">Correos</h2>
  <p class="lead">${nw('Salen a las 11 de la mañana, de «Patio <hola@quehayhoy.mx>», una sola vez cada uno y solo con su interruptor encendido. Todos traen «Dejar de recibir estos correos» y el botón de baja de Gmail y Apple Mail. Mientras no exista la página de Patio, los botones abren la tienda.')}</p>
  <div class="bandeja">
    <div><p class="label" style="margin-top:0">así se ven en la bandeja</p>${inbox(typical)}</div>
    <div class="card"><ul class="rules">
      <li>${nw('Tres interruptores en Notificaciones › Correo: Novedades de Patio, Amigos y sugerencias y Consejos para tu negocio. Empiezan encendidos.')}</li>
      <li>${nw('El diseño es el de los correos para entrar: columna de 600, letra del sistema, título 24/30, texto 17/24, un solo botón naranja de 50 con esquina 12.5 y el pie en gris.')}</li>
      <li>${nw('Como Instagram: título, texto, el botón y, si hay, «Sugerencias para ti» con «Ver todo» y «Ver perfil» en gris.')}</li>
      <li>${nw('Ninguna palabra sola en el último renglón, igual que en la app.')}</li>
      <li>${nw('Máximo 800 por corrida. Sin la llave de Resend, cada día cuenta lo que mandaría y no manda nada.')}</li>
    </ul></div>
  </div>
  <div class="mails">${typical.map((email, index) => mailCard(email, index)).join('')}</div>

  <h2 id="largos">Casos largos</h2>
  <p class="lead">${nw('Nombres de negocio y de persona largos y números grandes. El asunto se corta en la bandeja como en cualquier correo; adentro, todo se lee completo.')}</p>
  <div class="mails">${long.map((email, index) => mailCard(email, index, 'largo')).join('')}</div>

  <h2 id="entrar">El correo para entrar</h2>
  <p class="lead">${nw('Ya sale hoy (Supabase). Los nuevos usan su mismo diseño.')}</p>
  <div class="mails"><article class="mailcard"><div class="meta"><h3>Tu código para entrar</h3><p class="note">${nw('Al pedir entrar con tu correo. El código sirve una vez.')}</p></div><div class="screen">${frame(login)}</div></article></div>

  <h2 id="sugerencias">Sugerencias para ti</h2>
  <p class="lead">${nw('Por qué sale cada persona, en este orden. Nunca tus contactos, nunca alguien bloqueado de un lado u otro, ni a quien ya sigues o quitaste.')}</p>
  <div class="card"><table class="list">
    <tr><td>Se unió con tu invitación</td><td>${nw('Usó tu código.')}</td></tr>
    <tr><td>Te invitó a Patio</td><td>${nw('Usaste su código.')}</td></tr>
    <tr><td>Te sigue</td><td>${nw('Te sigue y tú todavía no.')}</td></tr>
    <tr><td>Caro en común</td><td>${nw('La sigue alguien que tú sigues (el nombre de pila de quien la sigue).')}</td></tr>
    <tr><td>Caro y 2 más en común</td><td>${nw('La siguen varias personas que tú sigues.')}</td></tr>
    <tr><td>3 lugares en común</td><td>${nw('Sigue dos o más de tus lugares. Solo perfiles públicos.')}</td></tr>
  </table></div>
</div>
<script>
  // Cada correo mide lo que mide: se encoge a 1 px y se lee el alto de su contenido.
  const fit = (frame) => {
    const doc = frame.contentDocument;
    if (!doc || !doc.body) return;
    frame.style.height = '1px';
    frame.style.height = (doc.scrollingElement || doc.documentElement).scrollHeight + 'px';
  };
  const frames = [...document.querySelectorAll('iframe.mail')];
  frames.forEach((frame) => {
    frame.addEventListener('load', () => fit(frame));
    if (frame.contentDocument && frame.contentDocument.readyState === 'complete') fit(frame);
  });
  window.addEventListener('load', () => frames.forEach(fit));
  document.querySelectorAll('.seg button').forEach((button) => button.addEventListener('click', () => {
    document.querySelectorAll('.seg button').forEach((other) => other.classList.toggle('on', other === button));
    document.body.classList.toggle('desk', button.dataset.mode === 'desk');
    requestAnimationFrame(() => frames.forEach(fit));
  }));
</script>
</body>
</html>
`;
  fs.writeFileSync(OUT, html);
  console.log(`${path.relative(root, OUT)}: ${typical.length} correos, ${long.length} largos y el de entrar.`);
}

main().catch((error) => { console.error(error); process.exit(1); });
