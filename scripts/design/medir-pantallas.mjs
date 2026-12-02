/* global Buffer */
// Mide las pantallas ya dibujadas (1 dic 2026): abre cada ruta en Chrome sin
// ventana, a 393 × 852 (iPhone 15/16), en claro y en oscuro; anota dónde empieza
// cada texto y cuánto aire queda entre cosas, y guarda la captura con las líneas
// del sistema (16, 28, 84 y la orilla derecha) encima.
//
// Uso: PATIO_MEDIR=1 npx expo start --web --port 8099   (en otra terminal)
//      node scripts/design/medir-pantallas.mjs <carpeta> [ruta ...]
// Es el navegador, no el teléfono: la letra de iOS, el mapa y el vidrio se ven
// en el iPhone. Sirve para medir márgenes, aire y esquinas.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2] ?? 'medidas';
const ROUTES = process.argv.slice(3).length ? process.argv.slice(3) : ['/patio/demo-dev-1', '/explorar', '/entrada', '/onboarding', '/cuenta'];
const BASE = 'http://localhost:8099';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9333;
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

// Lo que se mide en la página: cada texto visible (dónde empieza y acaba) y
// cada caja con fondo o contorno (su esquina y su aire con lo de adentro).
const MEASURE = `(() => {
  const W = document.documentElement.clientWidth;
  const round = (n) => Math.round(n * 2) / 2;
  const texts = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!node.textContent.trim()) continue;
    const el = node.parentElement;
    const style = getComputedStyle(el);
    if (style.visibility === 'hidden' || style.opacity === '0' || style.fontFamily.includes('Ionicons')) continue;
    const range = document.createRange(); range.selectNodeContents(node);
    const r = range.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight * 3) continue;
    texts.push({ text: node.textContent.trim().slice(0, 40), left: round(r.left), right: round(W - r.right), top: round(r.top), bottom: round(r.bottom), size: style.fontSize, line: style.lineHeight, weight: style.fontWeight });
  }
  const boxes = [];
  for (const el of document.querySelectorAll('div')) {
    const s = getComputedStyle(el);
    const radius = parseFloat(s.borderTopLeftRadius) || 0;
    const filled = s.backgroundColor !== 'rgba(0, 0, 0, 0)' || parseFloat(s.borderTopWidth) > 0;
    if (!radius || !filled) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 24 || r.height < 24 || r.width === r.height && radius * 2 >= r.width) continue;
    boxes.push({ left: round(r.left), top: round(r.top), width: round(r.width), height: round(r.height), radius, border: s.borderTopWidth });
  }
  // Esquinas anidadas: una caja dentro de otra que comparte su esquina (mismo aire
  // arriba y a la izquierda) debe medir la de afuera menos ese aire (WWDC25 356).
  const nested = [];
  for (const inner of boxes) for (const outer of boxes) {
    if (inner === outer) continue;
    const dx = inner.left - outer.left, dy = inner.top - outer.top;
    if (dx <= 0 || dy <= 0 || dx > 24 || Math.abs(dx - dy) > 1) continue;
    if (inner.left + inner.width > outer.left + outer.width || inner.top + inner.height > outer.top + outer.height) continue;
    nested.push({ outer: outer.radius, gap: dx, inner: inner.radius, concentric: Math.max(0, outer.radius - dx), at: [inner.left, inner.top] });
  }
  return { width: W, texts, boxes, nested };
})()`;

// Las líneas del sistema encima de la captura.
const GUIDES = `(() => {
  const W = document.documentElement.clientWidth;
  const add = (x, color) => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;bottom:0;width:1px;left:' + x + 'px;background:' + color + ';z-index:99999;pointer-events:none'; document.body.appendChild(d); };
  add(16, 'rgba(255,80,0,.7)'); add(28, 'rgba(0,140,255,.7)'); add(84, 'rgba(0,170,90,.7)'); add(W - 16, 'rgba(255,80,0,.7)');
})()`;

// Las fuentes de Patio: en el teléfono vienen con la app; aquí se inyectan.
const FONTS = [['Monument-Black', 'assets/fonts/prueba/Monument-Black.otf'], ['NeueMontreal-Regular', 'assets/fonts/prueba/NeueMontreal-Regular.otf'], ['NeueMontreal-Semibold', 'assets/fonts/prueba/NeueMontreal-Semibold.otf']]
  .filter(([, file]) => existsSync(file))
  .map(([name, file]) => `@font-face{font-family:'${name}';src:url(data:font/otf;base64,${readFileSync(file).toString('base64')})}`).join('');

await send('Page.enable');
// Sin caché: cada vuelta mide el código de ahora.
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
// Patio guarda el tema en el teléfono (DARK_MODE_KEY): se fija según la vuelta.
await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('@lafondita_dark_mode', matchMedia('(prefers-color-scheme: dark)').matches ? 'true' : 'false')}catch(e){}` });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(FONTS)};document.head.appendChild(s);});` });
await send('Runtime.enable');
const report = {};
for (const scheme of ['light', 'dark']) {
  await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
  for (const route of ROUTES) {
    await send('Page.navigate', { url: BASE + route });
    await wait(6000);
    const { result } = await send('Runtime.evaluate', { expression: MEASURE, returnByValue: true });
    const name = `${route.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'inicio'}-${scheme}`;
    report[name] = result.value;
    await send('Runtime.evaluate', { expression: GUIDES });
    const shot = await send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(OUT, `${name}.png`), Buffer.from(shot.data, 'base64'));
    console.log(name, `${result.value?.texts?.length ?? 0} textos`);
  }
}
writeFileSync(join(OUT, 'medidas.json'), JSON.stringify(report, null, 1));
socket.close();
chrome.kill();
