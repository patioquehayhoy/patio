#!/usr/bin/env python3
"""28 dic 2026 · Las hojas del menú largo como una revista (Parco: «más editorial, como la salida de la marca en redes… ¿todas llevan el
logo de la fondita arriba?, que se miren consecuentes, que se sepa en qué panel se está… cómo navegaría el usuario cuando le lleguen
las 7 imágenes en un chat de WhatsApp»). En el chat, WhatsApp junta 4 fotos o más en un álbum y al tocarlo se ven una por una.
Cada hoja: arriba el logo y el nombre del negocio, la fecha y su número grande (2/7) en el mismo lugar; la portada dice qué hay en
cada hoja, como el índice de una revista; el naranja es solo el número de hoja. Hojas de 9:16 (1080 × 1920), menú de Fondita Dev.
Uso: python3 poster_hojas_editorial.py"""
import importlib.util
import re
import json
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('pl', HERE / 'poster_largo.py'); pl = importlib.util.module_from_spec(spec); spec.loader.exec_module(pl)
po = pl.po
OUT = po.ROOT / 'docs/design/poster-hojas-editorial-2026-12-28.png'
INK, SOFT, MUTE, ORANGE = po.INK, po.SOFT, '#76766F', po.ORANGE
PRICE = 'font:400 15px/20px NM;font-variant-numeric:tabular-nums'
LEANS = {'a', 'al', 'con', 'de', 'del', 'e', 'el', 'en', 'la', 'las', 'lo', 'los', 'mi', 'o', 'por', 'sin', 'su', 'sus', 'tu', 'u', 'un', 'una', 'y'}


def headline(text):
    """La regla de lib/typography: sin viuda y ningún renglón termina en «y», «de» o «la»."""
    words = text.split(' ')
    out = words[0] + ''.join(('&nbsp;' if prev.lower() in LEANS else ' ') + w for prev, w in zip(words, words[1:]))
    cut = out.rfind(' ')
    return out[:cut] + '&nbsp;' + out[cut + 1:] if cut > 0 else out


NAMES = {k: {'cover': headline(v), 'head': headline(v)} for k, v in {'short': 'Fondita Dev', 'long': 'Chochilocos de Neza Iztapalapa y Antojitos de la Güera'}.items()}


def block(name, price, dishes, carta=False, first=False):
    head = (f'<div class="hd"><div class="sn">{name}</div>' + (f'<div class="pr">${price}</div>' if price else '') + '</div>')
    rows = ''.join(f'<div class="r"><div style="flex:1"><div class="dn">{po.nw(d)}</div>' + (f'<div class="dd">{po.nw(x)}</div>' if x else '') + '</div>'
                   + (f'<div class="pr">${v}</div>' if v else '') + '</div>' for d, x, v in dishes)
    return (f'<div class="blk{" carta" if first else ""}" data-name="{name}"' + (' data-carta="1"' if carta else '') + '>'
            + ('<div class="ch">La carta</div>' if first else '')) + f'{head}{rows}</div>'


LOGO_FD = '<div class="fd" style="width:{s}px;height:{s}px;border-radius:{r}px;font-size:{f}px;line-height:{s}px">FD</div>'
CSS = f"""
@font-face{{font-family:ED;src:url("file://{po.FP / 'EditorialNew-Regular.ttf'}")}}@font-face{{font-family:NM;src:url("file://{po.FP / 'NeueMontreal-Regular.otf'}")}}
@font-face{{font-family:NMS;src:url("file://{po.FP / 'NeueMontreal-Semibold.otf'}")}}
*{{margin:0;padding:0;box-sizing:border-box}}body{{background:#E8E6E1;padding:48px;width:max-content;-webkit-font-smoothing:antialiased;font-kerning:normal;font-family:NM;color:{INK}}}
.row{{display:flex;gap:28px;align-items:flex-start}}.cap{{font:600 17px/22px NMS;margin-bottom:4px}}.cs{{font:400 15px/21px NM;color:#5A5852;width:360px;margin-bottom:16px;min-height:63px}}
.pg{{width:360px;height:640px;background:#F8F8F5;display:flex;flex-direction:column;padding:72px 28px 56px;box-shadow:0 12px 28px rgba(0,0,0,.14);position:relative}}
.fd{{background:#1F4E79;color:#fff;font-family:NMS;text-align:center;flex:none}}
.run{{display:flex;align-items:center;gap:8px}}.run .who{{flex:1;min-width:0}}.run .nm{{font:600 13px/18px NMS}}.run .dt{{font:400 12px/16px NM;color:{MUTE}}}
.num{{display:flex;align-items:baseline;gap:2px;font-variant-numeric:tabular-nums}}.num b{{font:400 32px/32px NM;color:{ORANGE}}}.num i{{font:400 15px/20px NM;font-style:normal;color:{MUTE}}}
.rule{{height:1px;background:rgba(17,18,20,.12);margin:12px 0 16px}}
.flow{{flex:1 1 auto;min-height:0;overflow:hidden}}.flow>.blk+.blk{{margin-top:16px}}
.hd{{display:flex;align-items:baseline;gap:8px;margin-bottom:4px}}.sn{{flex:1;font:600 13px/18px NMS;color:{INK}}}
.r{{display:flex;gap:12px;justify-content:space-between;padding:4px 0}}.dn{{font:600 15px/20px NMS}}.dd{{font:400 13px/18px NM;color:{SOFT}}}.pr{{{PRICE}}}
.ch{{font:400 21px/27px ED;margin-bottom:8px}}.flow>.blk.carta{{border-top:1px solid rgba(17,18,20,.12);padding-top:16px}}.flow>.blk.carta:first-child{{border-top:0;padding-top:0}}
.foot{{margin-top:auto;padding-top:12px}}.foot img{{height:13px;display:block}}
.sig{{border-top:1px solid rgba(17,18,20,.12);padding-top:16px}}.sig img{{height:18px;display:block}}.sig div{{font:400 13px/18px NM;color:{SOFT};margin-top:8px}}
.cover .big{{margin-top:32px}}.cover .date{{font:400 15px/20px NM;color:{MUTE}}}.cover .name{{font:400 44px/54px ED;margin-top:2px}}
.cover .prices{{margin-top:24px}}.cover .prices .r{{padding:5px 0}}.cover .prices .dn,.cover .prices .pr{{font-size:17px;line-height:22px}}
.idx{{margin-top:24px}}.idx .l{{font:600 13px/18px NMS;color:{SOFT};margin-bottom:6px}}.idx .e{{display:flex;gap:12px;padding:2px 0;font:400 15px/20px NM}}
.idx .e b{{font:400 15px/20px NM;color:{ORANGE};width:18px;font-variant-numeric:tabular-nums}}
.phone{{width:360px;height:780px;border-radius:34px;overflow:hidden;position:relative;box-shadow:0 12px 28px rgba(0,0,0,.14)}}
.chat{{background:#EFEAE2}}.bar{{height:88px;background:#F6F6F6;display:flex;align-items:flex-end;gap:10px;padding:0 16px 10px;font:600 15px/20px NMS;border-bottom:1px solid rgba(0,0,0,.08)}}
.bub{{position:absolute;left:12px;bottom:84px;background:#fff;border-radius:12px;padding:4px;box-shadow:0 1px 1px rgba(0,0,0,.08)}}
.grid{{display:grid;grid-template-columns:118px 118px;gap:3px}}.tile{{width:118px;height:118px;overflow:hidden;position:relative;border-radius:8px}}
.tile .z{{position:absolute;left:0;top:-140px;zoom:.3278}}.tile .z .pg{{box-shadow:none}}.plus{{position:absolute;inset:0;background:rgba(0,0,0,.45);color:#fff;font:400 28px/118px NM;text-align:center}}
.time{{font:400 11px/14px NM;color:#8A8A85;text-align:right;padding:3px 4px 0}}
.viewer{{background:#000}}.viewer .z{{position:absolute;left:0;top:70px}}.viewer .z .pg{{box-shadow:none}}.ov{{position:absolute;left:0;right:0;top:0;height:92px;background:rgba(20,20,20,.78);color:#fff;text-align:center;padding-top:52px;font:600 15px/20px NMS}}
.ov span{{font:400 12px/16px NM;opacity:.75;display:block}}.ov b{{position:absolute;left:16px;top:52px;font:400 28px/32px NM}}
.inp{{position:absolute;left:0;right:0;bottom:0;height:64px;background:#F6F6F6;border-top:1px solid rgba(0,0,0,.08);padding:12px 16px}}.inp div{{height:36px;border-radius:18px;background:#fff;border:1px solid rgba(0,0,0,.08)}}
.day{{position:absolute;left:50%;transform:translateX(-50%);bottom:356px;background:#fff;border-radius:8px;padding:4px 10px;font:400 12px/16px NM;color:#5A5852}}
"""

JS = r"""
// Arma un juego de hojas para un nombre y una fecha: portada, hojas y firma; el índice al final.
const build = (out, name, date) => {
  const fill = (el) => {
    el.querySelectorAll('.nm').forEach((n) => { n.innerHTML = name.head; });
    el.querySelectorAll('.name').forEach((n) => { n.innerHTML = name.cover; });
    el.querySelectorAll('.dt,.date').forEach((d) => { d.textContent = date; });
  };
  const tpl = document.getElementById('tpl');
  const over = (pg) => pg.flow.scrollHeight > pg.flow.clientHeight + 0.5;
  const make = () => { const el = tpl.content.firstElementChild.cloneNode(true); fill(el); out.appendChild(el); return { el, flow: el.querySelector('.flow'), names: [] }; };
  const cover = { el: document.getElementById('cover').cloneNode(true) }; cover.el.removeAttribute('id'); fill(cover.el); out.appendChild(cover.el);
  const pages = [cover], pending = [...document.querySelectorAll('#src > .blk')].map((b) => b.cloneNode(true));
  const label = (b) => (b.dataset.carta ? 'la carta' : b.dataset.name);
  let guard = 0;
  while (pending.length && guard++ < 40) {
    const pg = make(); pages.push(pg); let placed = 0;
    while (pending.length) {
      const blk = pending[0];
      if (!pg.flow.children.length && blk.dataset.carta && !blk.querySelector('.ch')) { const c = document.createElement('div'); c.className = 'ch'; c.textContent = 'La carta'; blk.prepend(c); }
      pg.flow.appendChild(blk);
      if (!over(pg)) { pending.shift(); placed++; pg.names.push(label(blk)); continue; }
      pg.flow.removeChild(blk);
      // Una sección que no cabe se parte con dos platillos o más de cada lado; si no, pasa entera a la siguiente hoja.
      const rows = [...blk.querySelectorAll('.r')], part = blk.cloneNode(false);
      [...blk.children].filter((c) => !c.classList.contains('r')).forEach((c) => part.appendChild(c.cloneNode(true)));
      pg.flow.appendChild(part); let moved = 0;
      for (const r of rows) { part.appendChild(r); if (over(pg)) { blk.insertBefore(r, blk.querySelector('.r')); break; } moved++; }
      if (moved && (moved < 2 || rows.length - moved < 2)) {
        if (rows.length - moved === 1 && moved > 2) { blk.insertBefore(part.lastChild, blk.querySelector('.r')); moved--; }
        else { [...part.querySelectorAll('.r')].reverse().forEach((r) => blk.insertBefore(r, blk.querySelector('.r'))); moved = 0; }
      }
      if (!moved) pg.flow.removeChild(part); else { placed++; pg.names.push(label(blk)); blk.querySelector('.ch')?.remove(); blk.classList.remove('carta'); }
      if (!placed) { const b = pending.shift(); pg.flow.appendChild(b); pg.names.push(label(b)); }
      break;
    }
  }
  // La firma de Patio va al pie de la última hoja si cabe; si no, en una hoja propia.
  const sig = document.getElementById('sig').cloneNode(true); sig.removeAttribute('id');
  const foot = (pg) => pg.el.querySelector('.foot');
  const sign = (pg) => { const f = foot(pg); f.dataset.old = f.innerHTML; f.replaceChildren(sig); };
  let last = pages[pages.length - 1]; sign(last);
  if (over(last)) { foot(last).innerHTML = foot(last).dataset.old; last = make(); pages.push(last); sign(last); }
  const total = pages.length;
  pages.forEach((pg, k) => { pg.el.querySelector('.num').innerHTML = `<b>${k + 1}</b><i>/${total}</i>`; });
  // El índice de la portada, como una revista: qué hay en cada hoja.
  const join = (a) => { const u = [...new Set(a)].map((n, i) => (i ? n.toLocaleLowerCase('es-MX') : n.charAt(0).toLocaleUpperCase('es-MX') + n.slice(1))); return u.length > 1 ? `${u.slice(0, -1).join(', ')} y ${u[u.length - 1]}` : u[0]; };
  cover.el.querySelector('.idxl').innerHTML = pages.slice(1).filter((pg) => pg.names.length).map((pg) => `<div class="e"><b>${pages.indexOf(pg) + 1}</b><span>${join(pg.names)}</span></div>`).join('');
  const nm = cover.el.querySelector('.name'), steps = [[32, 40], [26, 33]];
  const coverOver = () => cover.el.querySelector('.foot').getBoundingClientRect().bottom > cover.el.getBoundingClientRect().bottom - parseFloat(getComputedStyle(cover.el).paddingBottom) + 0.5;
  const step = () => { const [a, b] = steps.shift(); nm.style.font = `400 ${a}px/${b}px ED`; };
  while (steps.length && nm.offsetHeight > parseFloat(getComputedStyle(nm).lineHeight) * 3 + 1) step();
  if (coverOver()) cover.el.querySelector('.big').style.marginTop = '16px';
  while (steps.length && coverOver()) step();
  return pages;
};
window.onload = () => document.fonts.ready.then(() => {
  const pages = build(document.getElementById('pages'), N.short, 'Lunes, 28 de diciembre');
  build(document.getElementById('pagesLong'), N.long, 'Miércoles, 30 de septiembre');
  // El chat y la foto abierta, con las hojas de verdad.
  document.querySelectorAll('.tile').forEach((t, k) => { const z = document.createElement('div'); z.className = 'z'; z.appendChild(pages[k].el.cloneNode(true)); t.prepend(z); });
  document.querySelector('.plus').textContent = `+${pages.length - 4}`;
  document.querySelector('.viewer .z').appendChild(pages[2].el.cloneNode(true));
  document.body.dataset.n = pages.length; document.body.dataset.h = document.body.scrollHeight; document.body.dataset.w = document.body.scrollWidth;
});"""


def main():
    blocks = ''.join(block(*s) for s in pl.MENU) + ''.join(block(*s, carta=True, first=k == 0) for k, s in enumerate(pl.CARTA))
    run = (f'<div class="run">{LOGO_FD.format(s=28, r=7, f=11)}<div class="who"><div class="nm"></div><div class="dt"></div></div>'
           f'<div class="num"></div></div><div class="rule"></div>')
    page = f'<div class="pg">{run}<div class="flow"></div><div class="foot"><img src="file://{po.LOGO}"></div></div>'
    prices = ''.join(f'<div class="r"><div class="dn">{n}</div><div class="pr">${p}</div></div>' for n, p in pl.PRICES)
    cover = (f'<div class="pg cover" id="cover"><div class="run">{LOGO_FD.format(s=56, r=14, f=21)}<div class="who"></div><div class="num"></div></div>'
             f'<div class="big"><div class="date"></div><div class="name"></div></div>'
             f'<div class="prices">{prices}</div><div class="idx"><div class="l">En estas hojas</div><div class="idxl"></div></div>'
             f'<div class="foot"><img src="file://{po.LOGO}"></div></div>')
    sig = (f'<div class="sig" id="sig"><img src="file://{po.LOGO}"><div>Descubre qué comer cerca de&nbsp;ti.</div>'
           f'<div style="color:{INK}">patiosabe.com/fondita-dev</div></div>')
    chat = ('<div><div class="cap">En el chat</div><div class="cs">' + po.nw('Con 4 fotos o más, WhatsApp las junta en un álbum; la portada va primero. Dibujo aproximado.') + '</div>'
            '<div class="phone chat"><div class="bar">‹&nbsp;&nbsp;Fondita Dev</div><div class="bub"><div class="grid">'
            '<div class="tile"></div><div class="tile"></div><div class="tile"></div><div class="tile"><div class="plus"></div></div></div>'
            '<div class="time">13:02</div></div><div class="day">Hoy</div><div class="inp"><div></div></div></div></div>')
    viewer = ('<div><div class="cap">Al tocarlo</div><div class="cs">' + po.nw('Se ven una por una, deslizando de lado. Lo que pone WhatsApp encima cae en el aire de la hoja, también en Estados.') + '</div>'
              '<div class="phone viewer"><div class="z"></div><div class="ov"><b>‹</b>Fondita Dev<span>Hoy, 13:02</span></div></div></div>')
    sub = po.nw('Cada hoja lleva arriba el logo y el nombre del negocio, la fecha y su número en el mismo lugar; el naranja es solo el número de hoja. '
                'La portada dice qué hay en cada una, como el índice de una revista, y la última cierra con Patio. Hojas de 1080 × 1920: en WhatsApp normal llegan a 900 × 1600.')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<div style="font:600 32px/39px NMS">El menú largo en hojas, como una revista</div><div style="font:400 17px/24px NM;color:#4A4843;margin:8px 0 28px;max-width:1240px">{sub}</div>'
            f'<div class="row">{chat}{viewer}<div><div class="cap">Las hojas</div><div class="cs">{po.nw("El menú completo de Fondita Dev, en orden.")}</div><div class="row" id="pages"></div></div></div>'
            f'<div style="margin-top:48px"><div class="cap">Con el nombre más largo y la fecha más larga</div><div class="cs" style="width:auto;min-height:0">{po.nw("Chochilocos de Neza Iztapalapa y Antojitos de la Güera, un miércoles de septiembre: el nombre baja de tamaño en la portada y arriba de cada hoja toma dos renglones.")}</div><div class="row" id="pagesLong"></div></div>'
            f'<div id="src" style="position:absolute;left:-9999px;width:304px">{blocks}{sig}{cover}</div><template id="tpl">{page}</template>'
            f'<script>const N = {json.dumps(NAMES, ensure_ascii=False)};{JS}</script></body></html>')
    page_ = po.WORK / 'poster-hojas-editorial.html'
    page_.write_text(html)
    dom = subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=6000',
                          '--window-size=1800,1000', f'file://{page_}'], capture_output=True, text=True).stdout
    n, h, w = (int(re.search(rf'data-{k}="(\d+)"', dom).group(1)) for k in 'nhw')
    subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={OUT}', f'--window-size={w},{h}', '--virtual-time-budget=6000', f'file://{page_}'], check=True, capture_output=True)
    print(n, 'hojas ·', w, '×', h, '→', OUT)


if __name__ == '__main__':
    main()
