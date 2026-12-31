// Inspecciona higgsfield.ai: estilos computados de botones y fondos con halo; recortes de los botones.
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
const OUT = process.argv[2], URL = process.argv[3] || 'https://higgsfield.ai/';
const chrome = spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', ['--headless=new', '--remote-debugging-port=9333', '--window-size=1440,900', '--user-data-dir=' + OUT + '/prof', 'about:blank'], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 2500));
const tabs = await (await fetch('http://127.0.0.1:9333/json')).json();
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = {};
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pend[d.id]) { pend[d.id](d.result); delete pend[d.id]; } };
const send = (method, params = {}) => new Promise((r) => { pend[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: URL });
await new Promise((r) => setTimeout(r, 9000));
const ev = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
const data = await ev(`(() => {
  const props = ['background-color','background-image','box-shadow','border','border-radius','color','font','height','padding','backdrop-filter','filter','text-shadow','outline','transition','transform'];
  const pick = (el) => { const cs = getComputedStyle(el); const o = {}; for (const p of props) o[p] = cs.getPropertyValue(p); const r = el.getBoundingClientRect(); o.rect = [r.x|0, r.y|0, r.width|0, r.height|0]; o.text = (el.innerText||'').trim().slice(0,40); o.cls = (el.className&&el.className.baseVal===undefined?el.className:'').toString().slice(0,200); return o; };
  const btns = [...document.querySelectorAll('a,button')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height >= 28 && r.y < 2000 && r.y > -10; }).slice(0, 40).map(e => { const o = pick(e); o.before = getComputedStyle(e,'::before').getPropertyValue('background-image') + ' | ' + getComputedStyle(e,'::before').getPropertyValue('box-shadow'); o.after = getComputedStyle(e,'::after').getPropertyValue('background-image') + ' | ' + getComputedStyle(e,'::after').getPropertyValue('box-shadow'); o.kids = [...e.querySelectorAll('*')].slice(0,6).map(k => { const c = getComputedStyle(k); return [k.tagName, c.backgroundImage.slice(0,160), c.boxShadow.slice(0,160), c.backgroundColor].join(' ¦ '); }); return o; });
  const glows = [...document.querySelectorAll('*')].filter(e => { const c = getComputedStyle(e); return (c.backgroundImage.includes('gradient') || c.filter.includes('blur')) && e.getBoundingClientRect().width > 200; }).slice(0, 20).map(pick);
  return { title: document.title, btns, glows };
})()`);
writeFileSync(OUT + '/styles.json', JSON.stringify(data, null, 1));
const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(OUT + '/hero.png', Buffer.from(shot.data, 'base64'));
ws.close(); chrome.kill();
console.log(data.title, 'botones', data.btns.length, 'halos', data.glows.length);
