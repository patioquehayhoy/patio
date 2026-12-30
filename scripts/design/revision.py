"""Página de revisión (Parco, 30 dic 2026): «tengo varios comentarios a medida que voy viendo las imágenes… un html de revisión
donde subas las imágenes y ahí mismo te pueda hacer comentarios, escritos o con voz».

Uso: python3 scripts/design/revision.py  →  http://localhost:8090
- La ronda (qué imágenes y en qué orden) vive en docs/review/ronda.json; la escribe Claude en cada entrega.
- Tocar la imagen deja un punto numerado con su comentario; abajo de cada una va el comentario general.
- El micrófono dicta en español (Chrome); también sirve el dictado de la Mac (dos veces la tecla fn).
- Todo se guarda solo en docs/review/comentarios.json, que Claude lee cuando le dices «ya comenté».
Solo sirve archivos de este repositorio y solo escucha en esta Mac."""
import json
from datetime import datetime
import mimetypes
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

ROOT = Path(__file__).resolve().parents[2]
DIR = ROOT / 'docs/review'
RONDA, NOTAS, ENVIADO = DIR / 'ronda.json', DIR / 'comentarios.json', DIR / 'enviado.json'
PORT = 8090

PAGE = r"""<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Revisión · Patio</title>
<style>
  @font-face{font-family:Montreal;src:url('/f/assets/fonts/prueba/NeueMontreal-Regular.otf')}
  @font-face{font-family:Montreal;font-weight:600;src:url('/f/assets/fonts/prueba/NeueMontreal-Semibold.otf')}
  *{box-sizing:border-box} body{margin:0;background:#F2F2F0;color:#111214;font:400 15px/21px Montreal,-apple-system,sans-serif}
  header{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:16px;padding:12px 24px;background:rgba(242,242,240,.9);
    backdrop-filter:blur(20px);border-bottom:.5px solid rgba(0,0,0,.12)}
  header h1{margin:0;font:600 17px/22px Montreal,sans-serif} header small{color:#6F6F6A} header .ok{margin-left:auto;color:#6F6F6A}
  nav{display:flex;gap:6px;flex-wrap:wrap;padding:12px 24px 0}
  nav a{padding:6px 12px;border-radius:100px;background:#fff;color:#111214;text-decoration:none;font-size:13px}
  nav a b{color:#F2612F;font-weight:600;margin-left:4px}
  main{max-width:1500px;margin:0 auto;padding:24px}
  .item{background:#fff;border-radius:18px;margin-bottom:32px;overflow:hidden;box-shadow:0 0 0 .5px rgba(0,0,0,.08)}
  .item h2{margin:0;padding:16px 20px;font:600 15px/20px Montreal,sans-serif} .item h2 small{font-weight:400;color:#6F6F6A;margin-left:8px}
  .pic{position:relative;cursor:crosshair;background:#F8F8F5} .pic img{display:block;width:100%;height:auto}
  .pin{position:absolute;transform:translate(-50%,-50%);width:28px;height:28px;border-radius:50%;background:#F2612F;color:#fff;
    font:600 13px/28px Montreal,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff,0 2px 6px rgba(0,0,0,.3);cursor:pointer}
  .pin.new{background:#111214}
  .notes{padding:12px 20px 20px;display:grid;gap:8px}
  .note{display:grid;grid-template-columns:28px 1fr auto;gap:12px;align-items:start}
  .note .n{width:28px;height:28px;border-radius:50%;background:#F2612F;color:#fff;font:600 13px/28px Montreal,sans-serif;text-align:center}
  .note .n.g{background:#EDEDEA;color:#4A4A47}
  textarea{width:100%;min-height:44px;resize:vertical;border:1px solid rgba(17,18,20,.12);border-radius:12px;padding:11px 12px;
    font:inherit;color:inherit;background:#fff} textarea:focus{outline:2px solid #F2612F;border-color:transparent}
  .tools{display:flex;gap:6px} button{height:44px;min-width:44px;border:0;border-radius:11px;background:#EDEDEA;color:#111214;font:inherit;cursor:pointer}
  button.on{background:#F2612F;color:#fff} button.del{color:#D92D20;background:transparent}
  header .send{height:44px;padding:0 20px;background:#F2612F;color:#fff;font-weight:600} header .send.done{background:#EDEDEA;color:#4A4A47}
  .hint{color:#6F6F6A;font-size:13px;padding:0 20px 4px}
</style></head><body>
<header><h1 id="t">Revisión</h1><small id="sub"></small><span class="ok" id="ok"></span><button class="send" id="send">Enviar a Claude</button></header>
<nav id="nav"></nav><main id="m"></main>
<script>
const $ = (s, e = document) => e.querySelector(s);
let ronda, notas = {};
const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
async function load() {
  const r = await (await fetch('/api')).json();
  ronda = r.ronda; notas = r.notas || {};
  $('#t').textContent = ronda.titulo || 'Revisión';
  $('#sub').textContent = 'Toca la imagen para poner un punto';
  render();
}
let timer;
function save() {
  clearTimeout(timer);
  timer = setTimeout(async () => {
    await fetch('/api', { method: 'POST', body: JSON.stringify(notas) });
  }, 400);
}
function mic(area, btn) {
  if (!Rec) { btn.title = 'Usa el dictado de la Mac: dos veces fn'; btn.disabled = true; return; }
  btn.onclick = () => {
    if (btn.rec) { btn.rec.stop(); return; }
    const rec = new Rec(); rec.lang = 'es-MX'; rec.continuous = true; rec.interimResults = false;
    const base = area.value;
    let said = '';
    rec.onresult = (e) => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) said += e.results[i][0].transcript; area.value = (base ? base + ' ' : '') + said.trim(); area.oninput(); };
    rec.onend = () => { btn.rec = null; btn.classList.remove('on'); };
    rec.start(); btn.rec = rec; btn.classList.add('on');
  };
}
function noteRow(list, i, item) {
  const n = list[i];
  const row = document.createElement('div'); row.className = 'note';
  row.innerHTML = `<span class="n ${n.x == null ? 'g' : ''}">${n.x == null ? '·' : list.filter((m, k) => k <= i && m.x != null).length}</span>
    <textarea placeholder="${n.x == null ? 'Comentario general de esta imagen' : 'Qué cambiarías aquí'}"></textarea>
    <div class="tools"><button title="Dictar" aria-label="Dictar">🎙</button>${n.x == null ? '' : '<button class="del" aria-label="Quitar">Quitar</button>'}</div>`;
  const area = $('textarea', row); area.value = n.texto || '';
  area.oninput = () => { n.texto = area.value; n.hora = new Date().toISOString(); save(); };
  mic(area, $('button', row));
  const del = $('.del', row); if (del) del.onclick = () => { list.splice(i, 1); save(); render(); };
  return row;
}
function render() {
  const m = $('#m'); m.innerHTML = ''; $('#nav').innerHTML = '';
  ronda.imagenes.forEach((im, idx) => {
    const list = notas[im.ruta] = notas[im.ruta] || [];
    if (!list.some((n) => n.x == null)) list.push({ x: null, texto: '' });
    const pins = list.filter((n) => n.x != null).length, said = list.filter((n) => (n.texto || '').trim()).length;
    $('#nav').insertAdjacentHTML('beforeend', `<a href="#i${idx}">${idx + 1}. ${im.titulo}${said ? `<b>${said}</b>` : ''}</a>`);
    const sec = document.createElement('section'); sec.className = 'item'; sec.id = 'i' + idx;
    sec.innerHTML = `<h2>${idx + 1}. ${im.titulo}<small>${im.ruta}</small></h2><div class="pic"><img src="/f/${im.ruta}" alt="${im.titulo}"></div><div class="notes"></div>`;
    const pic = $('.pic', sec), box = $('.notes', sec);
    let k = 0;
    list.forEach((n, i) => {
      if (n.x != null) {
        k++;
        const p = document.createElement('span'); p.className = 'pin'; p.textContent = k;
        p.style.left = n.x + '%'; p.style.top = n.y + '%';
        p.onclick = (e) => { e.stopPropagation(); box.children[i].querySelector('textarea').focus(); };
        pic.appendChild(p);
      }
      box.appendChild(noteRow(list, i, im));
    });
    pic.onclick = (e) => {
      const r = pic.getBoundingClientRect();
      list.push({ x: +((e.clientX - r.left) / r.width * 100).toFixed(2), y: +((e.clientY - r.top) / r.height * 100).toFixed(2), texto: '' });
      save(); render();
      const all = document.querySelectorAll(`#i${idx} textarea`); all[all.length - 1].focus();
    };
    m.appendChild(sec);
  });
}
$('#send').onclick = async () => {
  clearTimeout(timer);
  await fetch('/api', { method: 'POST', body: JSON.stringify(notas) });
  await fetch('/enviar', { method: 'POST', body: JSON.stringify({ ronda: ronda.titulo }) });
  $('#send').textContent = 'Enviado'; $('#send').classList.add('done');
  $('#ok').textContent = 'Enviado a las ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
};
load();
</script></body></html>"""


class H(BaseHTTPRequestHandler):
    def send(self, code, body, kind='text/html; charset=utf-8'):
        self.send_response(code)
        self.send_header('Content-Type', kind)
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = urlparse(self.path).path
        if path == '/':
            return self.send(200, PAGE.encode())
        if path == '/api':
            ronda = json.loads(RONDA.read_text(encoding='utf-8')) if RONDA.exists() else {'titulo': 'Sin ronda', 'imagenes': []}
            notas = json.loads(NOTAS.read_text(encoding='utf-8')) if NOTAS.exists() else {}
            return self.send(200, json.dumps({'ronda': ronda, 'notas': notas}).encode(), 'application/json')
        if path.startswith('/f/'):
            f = (ROOT / unquote(path[3:])).resolve()
            if ROOT in f.parents and f.is_file():
                return self.send(200, f.read_bytes(), mimetypes.guess_type(f.name)[0] or 'application/octet-stream')
        self.send(404, b'no')

    def do_POST(self):
        if urlparse(self.path).path == '/enviar':
            body = json.loads(self.rfile.read(int(self.headers['Content-Length'])) or b'{}')
            body['hora'] = datetime.now().isoformat(timespec='seconds')
            ENVIADO.write_text(json.dumps(body, ensure_ascii=False), encoding='utf-8')
            return self.send(200, b'{}', 'application/json')
        if urlparse(self.path).path != '/api':
            return self.send(404, b'no')
        data = json.loads(self.rfile.read(int(self.headers['Content-Length'])) or b'{}')
        DIR.mkdir(parents=True, exist_ok=True)
        NOTAS.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding='utf-8')
        self.send(200, b'{}', 'application/json')

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    print(f'Revisión en http://localhost:{PORT}')
    ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
