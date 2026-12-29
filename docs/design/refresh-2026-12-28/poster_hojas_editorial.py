#!/usr/bin/env python3
"""28 dic 2026 · Las hojas del menú largo, segunda vuelta. Parco, sobre la primera (en git: «no me encanta el aire de arriba y que
todo el tiempo lleve el nombre y abajo también Patio… ¿mejor que lleve el título de cada sección? y el cierre de pie de página también
mejorarlo»): menos aire arriba (48); el nombre y Patio solo en la portada y en el cierre; cada hoja dice lo que trae, con la fecha
(una hoja reenviada sola no debe pasar por la de hoy) y su número en naranja.
A: arriba, el título de la hoja: sus secciones, con las mismas palabras del índice de la portada. B: cada sección es el título.
El cierre, al pie de la última hoja: el negocio con su horario, cómo cobra y su WhatsApp (lo que se hace después de leer un menú) y
la firma de Patio (logo, bio y enlace). Medidas del póster de la app (menu-poster-card). Hojas de 9:16, menú de Fondita Dev.
Uso: python3 poster_hojas_editorial.py"""
import importlib.util
import json
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('pl', HERE / 'poster_largo.py'); pl = importlib.util.module_from_spec(spec); spec.loader.exec_module(pl)
po = pl.po
OUT = po.ROOT / 'docs/design/poster-hojas-editorial-2-2026-12-28.png'
INK, SOFT, MUTE, ORANGE = po.INK, po.SOFT, '#76766F', po.ORANGE
LEANS = ['a', 'al', 'con', 'de', 'del', 'e', 'el', 'en', 'la', 'las', 'lo', 'los', 'mi', 'o', 'por', 'sin', 'su', 'sus', 'tu', 'u', 'un', 'una', 'y']


def headline(text):
    """La regla de lib/typography: sin viuda y ningún renglón termina en «y», «de» o «la»."""
    words = text.split(' ')
    out = words[0] + ''.join(('&nbsp;' if prev.lower() in LEANS else ' ') + w for prev, w in zip(words, words[1:]))
    cut = out.rfind(' ')
    return out[:cut] + '&nbsp;' + out[cut + 1:] if cut > 0 else out


PLACES = {
    'short': {'name': 'Fondita Dev', 'date': 'Lunes, 28 de diciembre', 'hours': '8:00 – 17:00', 'pay': 'Tarjeta y transferencia',
              'phone': 'WhatsApp 55 1234 5678', 'url': 'patiosabe.com/fondita-dev'},
    'long': {'name': 'Chochilocos de Neza Iztapalapa y Antojitos de la Güera', 'date': 'Miércoles, 30 de septiembre', 'hours': '10:30 – 23:30',
             'pay': 'Tarjeta y transferencia', 'phone': 'WhatsApp 55 1234 5678', 'url': 'patiosabe.com/chochilocos-de-neza-iztapalapa-y-antojitos-de-la-guera'},
}
for v in PLACES.values():
    v['cover'] = headline(v['name'])


def block(name, price, dishes, carta=False, first=False):
    head = (f'<div class="hd"><div class="sn">{name}</div>' + (f'<div class="pr">${price}</div>' if price else '') + '</div>')
    rows = ''.join(f'<div class="r"><div style="flex:1"><div class="dn">{po.nw(d)}</div>' + (f'<div class="dd">{po.nw(x)}</div>' if x else '') + '</div>'
                   + (f'<div class="pr">${v}</div>' if v else '') + '</div>' for d, x, v in dishes)
    return (f'<div class="blk{" carta" if first else ""}" data-name="{name}"' + (' data-carta="1"' if carta else '') + '>'
            + ('<div class="ch">La carta</div>' if first else '') + f'{head}{rows}</div>')


LOGO_FD = '<div class="fd" style="width:{s}px;height:{s}px;border-radius:{r}px;font-size:{f}px;line-height:{s}px">FD</div>'
CSS = f"""
@font-face{{font-family:ED;src:url("file://{po.FP / 'EditorialNew-Regular.ttf'}")}}@font-face{{font-family:NM;src:url("file://{po.FP / 'NeueMontreal-Regular.otf'}")}}
@font-face{{font-family:NMS;src:url("file://{po.FP / 'NeueMontreal-Semibold.otf'}")}}
*{{margin:0;padding:0;box-sizing:border-box}}body{{background:#E8E6E1;padding:48px;width:max-content;-webkit-font-smoothing:antialiased;font-kerning:normal;font-family:NM;color:{INK}}}
.row{{display:flex;gap:28px;align-items:flex-start}}.cap{{font:600 17px/22px NMS;margin-bottom:4px}}.cs{{font:400 15px/21px NM;color:#5A5852;margin-bottom:16px}}
.pg{{width:360px;height:640px;background:#F8F8F5;display:flex;flex-direction:column;padding:48px 28px 32px;box-shadow:0 12px 28px rgba(0,0,0,.14)}}
.fd{{background:#1F4E79;color:#fff;font-family:NMS;text-align:center;flex:none}}
.num{{display:flex;align-items:baseline;gap:2px;font-variant-numeric:tabular-nums;flex:none}}.num b{{font:400 32px/32px NM;color:{ORANGE}}}.num i{{font:400 15px/20px NM;font-style:normal;color:{MUTE}}}
.dt{{font:400 12px/16px NM;color:{MUTE}}}
.run{{display:flex;align-items:center;gap:8px}}.run .who{{flex:1}}
.runA{{display:flex;align-items:baseline;gap:12px}}.runA .who{{flex:1;min-width:0}}.ttl{{font:600 21px/26px NMS}}.ttl:not(:empty)+.dt{{margin-top:2px}}
.rule{{height:1px;background:rgba(17,18,20,.12);margin:12px 0 16px}}
.runB{{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:16px}}
.B .sn{{font:600 21px/26px NMS}}.B .hd{{margin-bottom:6px}}.B .hd .pr{{font-size:17px;line-height:22px}}
.flow{{flex:1 1 auto;min-height:0;overflow:hidden}}.flow>.blk+.blk{{margin-top:16px}}.B .flow>.blk+.blk{{margin-top:24px}}
.hd{{display:flex;align-items:baseline;gap:8px;margin-bottom:4px}}.sn{{flex:1;font:600 13px/18px NMS;color:{INK}}}
.r{{display:flex;gap:12px;justify-content:space-between;padding:4px 0}}.dn{{font:600 15px/20px NMS}}.dd{{font:400 13px/18px NM;color:{SOFT}}}
.pr{{font:400 15px/20px NM;font-variant-numeric:tabular-nums}}
.ch{{font:400 21px/27px ED;margin-bottom:8px}}.flow>.blk.carta{{border-top:1px solid rgba(17,18,20,.12);padding-top:16px}}.flow>.blk.carta:first-child{{border-top:0;padding-top:0}}
.foot{{margin-top:auto;padding-top:12px}}.foot:empty{{display:none}}.foot>img{{height:13px;display:block}}
.sig{{border-top:1px solid rgba(17,18,20,.12);padding-top:16px}}.who2{{display:flex;gap:12px;align-items:flex-start}}.who2>div:last-child{{flex:1;min-width:0}}
.n2{{font:400 21px/27px ED;margin-bottom:4px}}.f2{{font:400 13px/18px NM;color:{SOFT}}}
.pat{{margin-top:24px}}.pat img{{height:16px;display:block}}.bio{{font:400 15px/20px NM;margin-top:8px}}.url{{font:400 13px/18px NM;color:{SOFT};margin-top:2px}}
.cover .big{{margin-top:32px}}.cover .date{{font:400 15px/20px NM;color:{MUTE}}}.cover .name{{font:400 44px/54px ED;margin-top:2px}}
.cover .prices{{margin-top:24px}}.cover .prices .r{{padding:5px 0}}.cover .prices .dn,.cover .prices .pr{{font-size:17px;line-height:22px}}
.idx{{margin-top:24px}}.idx .l{{font:600 13px/18px NMS;color:{SOFT};margin-bottom:6px}}.idx .e{{display:flex;gap:12px;padding:2px 0;font:400 15px/20px NM}}
.idx .e b{{font:400 15px/20px NM;color:{ORANGE};width:18px;font-variant-numeric:tabular-nums}}
"""

JS = r"""
const LEAN = new Set(L);
const hl = (t) => { const w = t.split(' '); let o = w[0]; for (let i = 1; i < w.length; i++) o += (LEAN.has(w[i - 1].toLocaleLowerCase('es-MX')) ? '\u00A0' : ' ') + w[i];
  const c = o.lastIndexOf(' '); return c > 0 ? `${o.slice(0, c)}\u00A0${o.slice(c + 1)}` : o; };
const join = (a) => { const u = [...new Set(a)].map((n, i) => (i ? n.toLocaleLowerCase('es-MX') : n.charAt(0).toLocaleUpperCase('es-MX') + n.slice(1)));
  return u.length > 1 ? `${u.slice(0, -1).join(', ')} y ${u[u.length - 1]}` : (u[0] ?? ''); };
// Arma un juego de hojas: portada, hojas y cierre; el índice y el título de cada hoja salen de lo que cupo en ella.
const build = (out, P, mode) => {
  const fill = (el) => {
    el.querySelectorAll('.name,.n2').forEach((n) => { n.innerHTML = P.cover; });
    el.querySelectorAll('.dt,.date').forEach((d) => { d.textContent = P.date; });
    el.querySelectorAll('[data-k]').forEach((d) => { d.textContent = P[d.dataset.k]; });
  };
  const tpl = document.getElementById(`tpl${mode}`);
  const over = (pg) => pg.flow.scrollHeight > pg.flow.clientHeight + 0.5;
  const make = () => { const el = tpl.content.firstElementChild.cloneNode(true); fill(el); out.appendChild(el); return { el, flow: el.querySelector('.flow'), ttl: el.querySelector('.ttl'), names: [] }; };
  const title = (pg, extra) => { if (pg.ttl) pg.ttl.textContent = hl(join([...pg.names, ...extra])); };
  const cover = { el: document.getElementById('cover').cloneNode(true) }; cover.el.removeAttribute('id'); fill(cover.el); out.appendChild(cover.el);
  const pages = [cover], pending = [...document.querySelectorAll('#src > .blk')].map((b) => b.cloneNode(true));
  const label = (b) => (b.dataset.carta ? 'la carta' : b.dataset.name);
  let guard = 0;
  while (pending.length && guard++ < 40) {
    const pg = make(); pages.push(pg); let placed = 0;
    while (pending.length) {
      const blk = pending[0];
      if (pg.ttl && !pg.flow.children.length) blk.querySelector('.ch')?.remove();
      if (!pg.ttl && !pg.flow.children.length && blk.dataset.carta && !blk.querySelector('.ch')) { const c = document.createElement('div'); c.className = 'ch'; c.textContent = 'La carta'; blk.prepend(c); }
      pg.flow.appendChild(blk); title(pg, [label(blk)]);
      if (!over(pg)) { pending.shift(); placed++; pg.names.push(label(blk)); continue; }
      pg.flow.removeChild(blk); title(pg, []);
      // Una sección que no cabe se parte con dos platillos o más de cada lado; si no, pasa entera a la siguiente hoja.
      const rows = [...blk.querySelectorAll('.r')], part = blk.cloneNode(false);
      [...blk.children].filter((c) => !c.classList.contains('r')).forEach((c) => part.appendChild(c.cloneNode(true)));
      pg.flow.appendChild(part); title(pg, [label(blk)]); let moved = 0;
      for (const r of rows) { part.appendChild(r); if (over(pg)) { blk.insertBefore(r, blk.querySelector('.r')); break; } moved++; }
      if (moved && (moved < 2 || rows.length - moved < 2)) {
        if (rows.length - moved === 1 && moved > 2) { blk.insertBefore(part.lastChild, blk.querySelector('.r')); moved--; }
        else { [...part.querySelectorAll('.r')].reverse().forEach((r) => blk.insertBefore(r, blk.querySelector('.r'))); moved = 0; }
      }
      if (!moved) { pg.flow.removeChild(part); title(pg, []); } else { placed++; pg.names.push(label(blk)); blk.querySelector('.ch')?.remove(); blk.classList.remove('carta'); }
      if (!placed) { const b = pending.shift(); pg.flow.appendChild(b); pg.names.push(label(b)); title(pg, []); }
      break;
    }
  }
  // El cierre va al pie de la última hoja si cabe; si no, en una hoja propia.
  const sig = document.getElementById('sig').cloneNode(true); sig.removeAttribute('id'); fill(sig);
  const foot = (pg) => pg.el.querySelector('.foot');
  let last = pages[pages.length - 1]; foot(last).replaceChildren(sig);
  if (over(last)) { foot(last).replaceChildren(); last = make(); pages.push(last); foot(last).replaceChildren(sig); }
  const total = pages.length;
  pages.forEach((pg, k) => { pg.el.querySelector('.num').innerHTML = `<b>${k + 1}</b><i>/${total}</i>`; });
  cover.el.querySelector('.idxl').innerHTML = pages.slice(1).filter((pg) => pg.names.length).map((pg) => `<div class="e"><b>${pages.indexOf(pg) + 1}</b><span>${hl(join(pg.names))}</span></div>`).join('');
  // La portada cabe: primero el nombre en tres renglones, luego menos aire y, si hace falta, otro paso de letra.
  const nm = cover.el.querySelector('.name'), steps = [[32, 40], [26, 33]];
  const coverOver = () => cover.el.querySelector('.foot').getBoundingClientRect().bottom > cover.el.getBoundingClientRect().bottom - parseFloat(getComputedStyle(cover.el).paddingBottom) + 0.5;
  const step = () => { const [a, b] = steps.shift(); nm.style.font = `400 ${a}px/${b}px ED`; };
  while (steps.length && nm.offsetHeight > parseFloat(getComputedStyle(nm).lineHeight) * 3 + 1) step();
  if (coverOver()) cover.el.querySelector('.big').style.marginTop = '16px';
  while (steps.length && coverOver()) step();
  return pages;
};
window.onload = () => document.fonts.ready.then(() => {
  const a = build(document.getElementById('pagesA'), N.short, 'A');
  build(document.getElementById('pagesB'), N.short, 'B');
  const long = build(document.getElementById('pagesLong'), N.long, 'A');
  long.forEach((pg, k) => { if (k && k < long.length - 1) pg.el.style.display = 'none'; });
  document.body.dataset.n = a.length; document.body.dataset.h = document.body.scrollHeight; document.body.dataset.w = document.body.scrollWidth;
});"""


def main():
    blocks = ''.join(block(*s) for s in pl.MENU) + ''.join(block(*s, carta=True, first=k == 0) for k, s in enumerate(pl.CARTA))
    tpl_a = '<div class="pg"><div class="runA"><div class="who"><div class="ttl"></div><div class="dt"></div></div><div class="num"></div></div><div class="rule"></div><div class="flow"></div><div class="foot"></div></div>'
    tpl_b = '<div class="pg B"><div class="runB"><div class="dt"></div><div class="num"></div></div><div class="flow"></div><div class="foot"></div></div>'
    prices = ''.join(f'<div class="r"><div class="dn">{n}</div><div class="pr">${p}</div></div>' for n, p in pl.PRICES)
    cover = (f'<div class="pg cover" id="cover"><div class="run">{LOGO_FD.format(s=56, r=14, f=21)}<div class="who"></div><div class="num"></div></div>'
             f'<div class="big"><div class="date"></div><div class="name"></div></div>'
             f'<div class="prices">{prices}</div><div class="idx"><div class="l">En estas hojas</div><div class="idxl"></div></div>'
             f'<div class="foot"><img src="file://{po.LOGO}"></div></div>')
    sig = (f'<div class="sig" id="sig"><div class="who2">{LOGO_FD.format(s=44, r=11, f=17)}<div><div class="n2"></div>'
           '<div class="f2" data-k="hours"></div><div class="f2" data-k="pay"></div><div class="f2" data-k="phone"></div></div></div>'
           f'<div class="pat"><img src="file://{po.LOGO}"><div class="bio">Descubre qué comer cerca de&nbsp;ti.</div><div class="url" data-k="url"></div></div></div>')

    def row(cap, text, rid, top=0):
        return f'<div style="margin-top:{top}px"><div class="cap">{cap}</div><div class="cs">{po.nw(text)}</div><div class="row" id="{rid}"></div></div>'

    sub = po.nw('Menos aire arriba. El nombre del negocio y Patio van solo en la portada y en el cierre; en las demás hojas, arriba, lo que trae '
                'la hoja, la fecha y su número. El cierre dice a qué hora abre, cómo cobra y su WhatsApp, y firma Patio.')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<div style="font:600 32px/39px NMS">El menú largo en hojas, segunda vuelta</div><div style="font:400 17px/24px NM;color:#4A4843;margin:8px 0 32px;max-width:1240px">{sub}</div>'
            + row('A · Arriba, el título de la hoja', 'Sus secciones, con las mismas palabras del índice de la portada; debajo, la fecha.', 'pagesA')
            + row('B · Cada sección es el título', 'Sin título de hoja: arriba solo la fecha y el número, y cada sección empieza grande.', 'pagesB', 48)
            + row('Con el nombre más largo, la fecha más larga y su enlace', 'La portada y el cierre de A: el nombre baja de tamaño y el enlace se parte en sus guiones; nada se corta.', 'pagesLong', 48)
            + f'<div id="src" style="position:absolute;left:-9999px;width:304px">{blocks}{sig}{cover}</div>'
            f'<template id="tplA">{tpl_a}</template><template id="tplB">{tpl_b}</template>'
            f'<script>const N = {json.dumps(PLACES, ensure_ascii=False)};const L = {json.dumps(LEANS)};{JS}</script></body></html>')
    page = po.WORK / 'poster-hojas-editorial-2.html'
    page.write_text(html)
    dom = subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=6000',
                          '--window-size=1800,1000', f'file://{page}'], capture_output=True, text=True).stdout
    n, h, w = (int(re.search(rf'data-{k}="(\d+)"', dom).group(1)) for k in 'nhw')
    subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={OUT}', f'--window-size={w},{h}', '--virtual-time-budget=6000', f'file://{page}'], check=True, capture_output=True)
    print(n, 'hojas ·', w, '×', h, '→', OUT)


if __name__ == '__main__':
    main()
