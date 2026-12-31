/* global Buffer */
// Video de pantallas reales (30 dic 2026): como capturas.mjs, pero cuadro por cuadro mientras la pantalla se desplaza,
// para ver en movimiento lo que una foto fija no enseña (el vidrio sobre lo que pasa debajo, brillos y luces).
// Cada cuadro se toma después de mover la vista un paso: todas las tomas siguen el mismo tiempo y se pueden poner lado a lado.
//
// Uso: PATIO_MEDIR=1 BROWSER=none npx expo start --web --port 8099 --clear   (en otra terminal)
//      PATIO_JS=capa.js PATIO_CLARO=1 node scripts/design/video-pantallas.mjs <carpeta> nombre=/ruta:mover …
//      mover = scroll (baja y sube la lista) o pan (mueve el mapa del navegador, marcado con data-mapa por la capa).
//      Deja <carpeta>/<nombre>/0001.jpg… a 30 cuadros por segundo; ffmpeg los vuelve video.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = process.argv[2] ?? 'video';
const SHOTS = process.argv.slice(3).map((arg) => {
  const [name, rest] = arg.split('=');
  const [route, move] = rest.split(':');
  return { name, route, move: move ?? 'scroll' };
});
const BASE = 'http://localhost:8099';
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9335;
const LIGHT = process.env.PATIO_CLARO === '1';
const EXTRA = process.env.PATIO_JS ? readFileSync(process.env.PATIO_JS, 'utf8') : '';
const FPS = 30;
mkdirSync(OUT, { recursive: true });

const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run', '--no-default-browser-check',
  `--user-data-dir=${join(OUT, '.perfil')}`, 'about:blank'], { stdio: 'ignore' });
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
const run = (expression) => send('Runtime.evaluate', { expression, returnByValue: true });

const FONTS = [
  ['EditorialNew-Regular', 'assets/fonts/prueba/EditorialNew-Regular.ttf'],
  ['EditorialNew-Italic', 'assets/fonts/prueba/EditorialNew-Italic.ttf'],
  ['NeueMontreal-Regular', 'assets/fonts/prueba/NeueMontreal-Regular.otf'],
  ['NeueMontreal-Semibold', 'assets/fonts/prueba/NeueMontreal-Semibold.otf'],
].filter(([, file]) => existsSync(file))
  .map(([name, file]) => `@font-face{font-family:'${name}';src:url(data:font/${file.endsWith('ttf') ? 'ttf' : 'otf'};base64,${readFileSync(file).toString('base64')})}`).join('');

const SCROLLER = `(() => { const all = [...document.querySelectorAll('div')].filter((el) => el.scrollHeight > el.clientHeight + 40 && getComputedStyle(el).overflowY !== 'visible');
  all.sort((a, b) => (b.scrollHeight - b.clientHeight) - (a.scrollHeight - a.clientHeight)); window.__lista = all[0]; return all[0] ? all[0].scrollHeight - all[0].clientHeight : 0; })()`;
// La barra de estado y la de inicio, como en capturas.mjs (PATIO_TELEFONO).
const STATUS = `(() => {
  const m = document.querySelector('meta[name=viewport]'); if (m && !m.content.includes('viewport-fit')) m.content += ',viewport-fit=cover';
  const top = document.elementFromPoint(196, 30); let bg = 'rgb(255,255,255)', el = top;
  while (el) { const c = getComputedStyle(el).backgroundColor; if (c && c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') { bg = c; break; } el = el.parentElement; }
  const img = document.elementsFromPoint(196, 30).some((e) => e.tagName === 'IMG' || getComputedStyle(e).backgroundImage.includes('url('));
  const [r, g, b] = bg.match(/\\d+/g).map(Number); const dark = img || (r * 0.299 + g * 0.587 + b * 0.114) < 140;
  const ink = dark ? '#fff' : '#000';
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;left:0;right:0;top:0;height:54px;z-index:99999;pointer-events:none;display:flex;align-items:center;justify-content:space-between;padding:4px 34px 0 52px;font:600 17px/22px -apple-system,system-ui,sans-serif;color:' + ink;
  bar.innerHTML = '<span>9:41</span><span style="display:flex;gap:6px;align-items:center"><svg width="18" height="12" viewBox="0 0 18 12" fill="' + ink + '"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg width="16" height="12" viewBox="0 0 16 12" fill="' + ink + '"><path d="M8 2.3c2.3 0 4.4.9 6 2.4l1.2-1.3C13.3 1.6 10.8.5 8 .5S2.7 1.6.8 3.4L2 4.7c1.6-1.5 3.7-2.4 6-2.4zm0 3.6c1.3 0 2.5.5 3.5 1.3l1.2-1.3C11.4 4.8 9.8 4.1 8 4.1s-3.4.7-4.7 1.8l1.2 1.3c1-.8 2.2-1.3 3.5-1.3zm0 3.6c.5 0 .9.2 1.2.5L8 11.5 6.8 10c.3-.3.7-.5 1.2-.5z"/></svg><svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="' + ink + '" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="' + ink + '"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2z" fill="' + ink + '" opacity=".4"/></svg></span>';
  document.body.appendChild(bar);
  const home = document.createElement('div');
  home.style.cssText = 'position:fixed;left:50%;bottom:8px;width:139px;height:5px;margin-left:-69.5px;border-radius:3px;z-index:99999;pointer-events:none;background:' + ink;
  document.body.appendChild(home);
  return dark;
})()`;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
// Baja en 3.5 s, espera, sube en 2.2 s. El mapa: se pasea y regresa.
function timeline(move, far) {
  const frames = [];
  const seg = (from, to, secs) => { const n = Math.round(secs * FPS); for (let i = 1; i <= n; i++) frames.push(from + (to - from) * ease(i / n)); };
  const hold = (v, secs) => { for (let i = 0; i < Math.round(secs * FPS); i++) frames.push(v); };
  if (move === 'pan') { hold(0, 0.5); seg(0, 1, 3); hold(1, 0.4); seg(1, 0, 2.6); hold(0, 0.5); }
  else { hold(0, 0.7); seg(0, far, 3.5); hold(far, 0.6); seg(far, 0, 2.2); hold(0, 0.5); }
  return frames;
}

await send('Page.enable');
await send('Network.enable');
await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `try{localStorage.setItem('@lafondita_dark_mode','${LIGHT ? 'false' : 'true'}')}catch(e){}` });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent=${JSON.stringify(FONTS)};document.head.appendChild(s);});` });
await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 393, height: 852, deviceScaleFactor: 2, mobile: true });
try { await send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 59, bottom: 34, left: 0, right: 0 } }); } catch { /* sin márgenes */ }
await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: LIGHT ? 'light' : 'dark' }] });
for (const shot of SHOTS) {
  const dir = join(OUT, shot.name);
  mkdirSync(dir, { recursive: true });
  await send('Page.navigate', { url: BASE + shot.route });
  await wait(7000);
  if (EXTRA) await run(EXTRA);
  await run(STATUS);
  const room = (await run(SCROLLER)).result.value;
  const far = Math.min(room, shot.move === 'scroll' ? 900 : 0);
  const frames = timeline(shot.move, far);
  for (let i = 0; i < frames.length; i++) {
    const v = frames[i];
    if (shot.move === 'pan') {
      await run(`(() => { const m = document.querySelector('[data-mapa]'); if (m) { m.style.transformOrigin = '50% 50%'; m.style.transform = 'scale(1.4) translate(' + (${-50 * v}) + 'px,' + (${-34 * v}) + 'px)'; } })()`);
    } else {
      await run(`window.__lista && (window.__lista.scrollTop = ${Math.round(v)})`);
    }
    await wait(16);
    if (EXTRA) await run(EXTRA);
    const image = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    writeFileSync(join(dir, `${String(i + 1).padStart(4, '0')}.jpg`), Buffer.from(image.data, 'base64'));
  }
  console.log(shot.name, shot.route, frames.length, 'cuadros');
}
socket.close();
chrome.kill();
