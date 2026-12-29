/* global Buffer */
// Capturas de pantallas reales, del tamaño del teléfono (393 × 852), en oscuro o en claro (28 dic 2026).
// Para enseñarle a Parco cómo se ve la app de verdad (un still nunca copia todo igual) y para
// armar tableros con ellas. A diferencia de medir-pantallas.mjs, no dibuja líneas ni mide.
//
// Uso: PATIO_MEDIR=1 BROWSER=none npx expo start --web --port 8099 --clear   (en otra terminal)
//      node scripts/design/capturas.mjs <carpeta> nombre=/ruta[@desplazamiento] …
//      PATIO_CLARO=1 node scripts/design/capturas.mjs …   (en claro; sin eso, en oscuro)
// «/explorar» conviene primero: siembra los lugares, Guardados y Menús de ejemplo.
// Es el navegador, no el iPhone: el mapa es una caja, sin vidrio ni la letra de iOS.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2] ?? 'capturas';
const SHOTS = process.argv.slice(3).map((arg) => {
  const [name, rest] = arg.includes('=') ? arg.split('=') : [arg.replace(/[^a-z0-9]+/gi, '-'), arg];
  const [route, scroll] = rest.split('@');
  return { name, route, scroll: Number(scroll ?? 0) };
});
const BASE = 'http://localhost:8099';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9334;
const LIGHT = process.env.PATIO_CLARO === '1';
mkdirSync(OUT, { recursive: true });

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run', '--no-default-browser-check',
  `--user-data-dir=${join(OUT, '.perfil')}`, 'about:blank',
], { stdio: 'ignore' });
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function target() {
  for (let i = 0; i < 40; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
      const page = list.find((item) => item.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* aún no abre */ }
    await wait(250);
  }
  throw new Error('Chrome no abrió');
}

const socket = new WebSocket(await target());
await new Promise((done) => socket.addEventListener('open', done, { once: true }));
let next = 0;
const pending = new Map();
socket.addEventListener('message', (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); }
});
const send = (method, params = {}) => new Promise((done, fail) => {
  const id = ++next;
  pending.set(id, (message) => (message.error ? fail(new Error(`${method}: ${message.error.message}`)) : done(message.result)));
  socket.send(JSON.stringify({ id, method, params }));
});

// Las fuentes de Patio (lib/theme Fonts): en el teléfono las pide lib/dev-fonts; aquí se inyectan.
const FONTS = [
  ['EditorialNew-Regular', 'assets/fonts/prueba/EditorialNew-Regular.ttf'],
  ['EditorialNew-Italic', 'assets/fonts/prueba/EditorialNew-Italic.ttf'],
  ['NeueMontreal-Regular', 'assets/fonts/prueba/NeueMontreal-Regular.otf'],
  ['NeueMontreal-Semibold', 'assets/fonts/prueba/NeueMontreal-Semibold.otf'],
].filter(([, file]) => existsSync(file))
  .map(([name, file]) => `@font-face{font-family:'${name}';src:url(data:font/${file.endsWith('ttf') ? 'ttf' : 'otf'};base64,${readFileSync(file).toString('base64')})}`).join('');

// Desplaza la vista que más se puede desplazar (la lista de la pantalla).
const SCROLL = (y) => `(() => {
  const all = [...document.querySelectorAll('div')].filter((el) => el.scrollHeight > el.clientHeight + 40 && getComputedStyle(el).overflowY !== 'visible');
  all.sort((a, b) => (b.scrollHeight - b.clientHeight) - (a.scrollHeight - a.clientHeight));
  if (all[0]) all[0].scrollTop = ${y};
  return all.length;
})()`;

await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('@lafondita_dark_mode','${LIGHT ? 'false' : 'true'}')}catch(e){}` });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(FONTS)};document.head.appendChild(s);});` });
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 2, mobile: true });
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: LIGHT ? 'light' : 'dark' }] });
for (const shot of SHOTS) {
  await send('Page.navigate', { url: BASE + shot.route });
  await wait(7000);
  if (shot.scroll) { await send('Runtime.evaluate', { expression: SCROLL(shot.scroll) }); await wait(1200); }
  const image = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, `${shot.name}.png`), Buffer.from(image.data, 'base64'));
  console.log(shot.name, shot.route, shot.scroll || '');
}
socket.close();
chrome.kill();
