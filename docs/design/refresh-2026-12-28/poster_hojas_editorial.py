#!/usr/bin/env python3
"""28 dic 2026 · Las hojas del menú largo, opción A (tercera vuelta; las dos anteriores están en git). Parco eligió A («cada imagen es
una sección») y pidió: la fecha no debe bailar con el largo del título; la carta no va en Editorial; revisar qué dice el cierre y su
jerarquía; y, si el negocio tiene foto, ponerla en la portada.
- La fecha va arriba del título, como en la portada, y nunca se mueve; el número en naranja, a la derecha del título.
- «La carta» en la letra del menú, como en el póster de la app (menu-poster-card): mismo encabezado que una sección.
- El cierre dice lo que se hace después de leer un menú: dónde y a qué hora (en gris, informa) y su WhatsApp si tiene (en tinta, se
  usa); luego la firma de Patio con el enlace en tinta. Cómo cobra se quitó: está en la ficha, a un toque del enlace.
- Con foto, la portada abre con ella de orilla a orilla; sin logo no lleva recuadro (lib/place-tile).
Uso: python3 poster_hojas_editorial.py"""
import importlib.util
import json
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('pl', HERE / 'poster_largo.py'); pl = importlib.util.module_from_spec(spec); spec.loader.exec_module(pl)
po = pl.po
OUT = po.ROOT / 'docs/design/poster-hojas-editorial-3-2026-12-28.png'
INK, SOFT, MUTE, ORANGE = po.INK, po.SOFT, '#76766F', po.ORANGE
LEANS = ['a', 'al', 'con', 'de', 'del', 'e', 'el', 'en', 'la', 'las', 'lo', 'los', 'mi', 'o', 'por', 'sin', 'su', 'sus', 'tu', 'u', 'un', 'una', 'y']


def headline(text):
    """La regla de lib/typography: sin viuda y ningún renglón termina en «y», «de» o «la»."""
    words = text.split(' ')
    out = words[0] + ''.join(('&nbsp;' if prev.lower() in LEANS else ' ') + w for prev, w in zip(words, words[1:]))
    cut = out.rfind(' ')
    return out[:cut] + '&nbsp;' + out[cut + 1:] if cut > 0 else out


# El menú de Taquería Dev 2 (lib/demo.ts), leído igual que el de Fondita Dev.
_i = pl.SRC.index("name: 'Taquería Dev 2'")
_tq = pl.SRC[_i:pl.SRC.index('devPatio(', _i)]
TQ_MENU = pl.sections(_tq[_tq.index('menu: ['):])
PHOTO = 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=900&q=75'
PLACES = {
    'fd': {'name': 'Fondita Dev', 'date': 'Lunes, 28 de diciembre', 'where': 'Narvarte', 'hours': '8:00 – 22:00', 'whats': 'WhatsApp 55 1234 5678',
           'url': 'patiosabe.com/fondita-dev', 'tile': 'FD', 'photo': '', 'menu': pl.MENU, 'carta': pl.CARTA, 'prices': pl.PRICES},
    'tq': {'name': 'Taquería Dev 2', 'date': 'Martes, 29 de diciembre', 'where': 'San Pedro de los Pinos', 'hours': '13:00 – 23:00', 'whats': '',
           'url': 'patiosabe.com/taqueria-dev-2', 'tile': '', 'photo': PHOTO, 'menu': TQ_MENU, 'carta': [], 'prices': []},
    'long': {'name': 'Chochilocos de Neza Iztapalapa y Antojitos de la Güera', 'date': 'Miércoles, 30 de septiembre', 'where': 'Jardines del Pedregal de San Ángel',
             'hours': '10:30 – 23:30', 'whats': 'WhatsApp 55 1234 5678', 'url': 'patiosabe.com/chochilocos-de-neza-iztapalapa-y-antojitos-de-la-guera',
             'tile': 'CN', 'photo': '', 'menu': pl.MENU, 'carta': pl.CARTA, 'prices': pl.PRICES},
}


def block(name, price, dishes, carta=False, first=False):
    head = (f'<div class="hd"><div class="sn">{name}</div>' + (f'<div class="pr">${price}</div>' if price else '') + '</div>')
    rows = ''.join(f'<div class="r"><div style="flex:1"><div class="dn">{po.nw(d)}</div>' + (f'<div class="dd">{po.nw(x)}</div>' if x else '') + '</div>'
                   + (f'<div class="pr">${v}</div>' if v else '') + '</div>' for d, x, v in dishes)
    return (f'<div class="blk{" carta" if first else ""}" data-name="{name}"' + (' data-carta="1"' if carta else '') + '>'
            + ('<div class="hd ch"><div class="sn">La carta</div></div>' if first else '') + f'{head}{rows}</div>')


def tile(text, size):
    return f'<div class="fd" style="width:{size}px;height:{size}px;border-radius:{size / 4}px;font-size:{round(size * .38)}px;line-height:{size}px">{text}</div>'


def source(key, p):
    """Lo de un lugar para armar sus hojas: secciones, portada y cierre."""
    blocks = ''.join(block(*s) for s in p['menu']) + ''.join(block(*s, carta=True, first=k == 0) for k, s in enumerate(p['carta']))
    prices = ''.join(f'<div class="r"><div class="dn">{n}</div><div class="pr">${v}</div></div>' for n, v in p['prices'])
    prices = f'<div class="prices">{prices}</div>' if prices else ''
    if p['photo']:
        top = (f'<div class="ph" style="background-image:url({p["photo"]})"></div>'
               '<div class="big"><div class="runC"><div class="date"></div><div class="num"></div></div><div class="name"></div></div>')
    else:
        top = (f'<div class="run">{tile(p["tile"], 56)}<div class="who"></div><div class="num"></div></div>'
               '<div class="big"><div class="date"></div><div class="name"></div></div>')
    cover = (f'<div class="pg cover">{top}{prices}<div class="idx"><div class="l">En estas hojas</div><div class="idxl"></div></div>'
             f'<div class="foot"><img src="file://{po.LOGO}"></div></div>')
    whats = f'<div class="f2 use">{p["whats"]}</div>' if p['whats'] else ''
    sig = (f'<div class="sig"><div class="who2">{tile(p["tile"], 44) if p["tile"] else ""}<div><div class="n2"></div>'
           f'<div class="f2"><span class="nw">{p["where"]}</span> · <span class="nw">{p["hours"].replace(" ", "&nbsp;")}</span></div>{whats}</div></div>'
           f'<div class="pat"><img src="file://{po.LOGO}"><div class="bio">Descubre qué comer cerca de&nbsp;ti.</div><div class="url">{p["url"]}</div></div></div>')
    return f'<div class="src" id="src-{key}">{blocks}{cover}{sig}</div>'


CSS = f"""
@font-face{{font-family:ED;src:url("file://{po.FP / 'EditorialNew-Regular.ttf'}")}}@font-face{{font-family:NM;src:url("file://{po.FP / 'NeueMontreal-Regular.otf'}")}}
@font-face{{font-family:NMS;src:url("file://{po.FP / 'NeueMontreal-Semibold.otf'}")}}
*{{margin:0;padding:0;box-sizing:border-box}}body{{background:#E8E6E1;padding:48px;width:max-content;-webkit-font-smoothing:antialiased;font-kerning:normal;font-family:NM;color:{INK}}}
.row{{display:flex;gap:28px;align-items:flex-start}}.cap{{font:600 17px/22px NMS;margin-bottom:4px}}.cs{{font:400 15px/21px NM;color:#5A5852;margin-bottom:16px}}
.src{{position:absolute;left:-9999px;width:304px}}
.pg{{width:360px;height:640px;background:#F8F8F5;display:flex;flex-direction:column;padding:48px 28px 32px;box-shadow:0 12px 28px rgba(0,0,0,.14);overflow:hidden}}
.fd{{background:#1F4E79;color:#fff;font-family:NMS;text-align:center;flex:none}}
.num{{display:flex;align-items:baseline;gap:2px;font-variant-numeric:tabular-nums;flex:none}}.num b{{font:400 32px/32px NM;color:{ORANGE}}}.num i{{font:400 15px/20px NM;font-style:normal;color:{MUTE}}}
.pg>.dt{{font:400 12px/16px NM;color:{MUTE};margin-bottom:2px}}
.runA{{display:flex;align-items:baseline;gap:12px}}.ttl{{flex:1;min-width:0;font:600 21px/26px NMS}}.sec{{display:inline-block}}
.rule{{height:1px;background:rgba(17,18,20,.12);margin:12px 0 16px}}
.flow{{flex:1 1 auto;min-height:0;overflow:hidden}}.flow>.blk+.blk{{margin-top:16px}}
.hd{{display:flex;align-items:baseline;gap:8px;margin-bottom:4px}}.sn{{flex:1;font:600 13px/18px NMS}}
.r{{display:flex;gap:12px;justify-content:space-between;padding:4px 0}}.dn{{font:600 15px/20px NMS}}.dd{{font:400 13px/18px NM;color:{SOFT}}}
.pr{{font:400 15px/20px NM;font-variant-numeric:tabular-nums}}
.flow>.blk.carta{{border-top:1px solid rgba(17,18,20,.12);padding-top:16px}}.flow>.blk.carta:first-child{{border-top:0;padding-top:0}}
.foot{{margin-top:auto;padding-top:12px}}.foot:empty{{display:none}}.foot>img{{height:13px;display:block}}
.sig{{border-top:1px solid rgba(17,18,20,.12);padding-top:16px}}.who2{{display:flex;gap:12px;align-items:flex-start}}.who2>div:last-child{{flex:1;min-width:0}}
.n2{{font:400 21px/27px ED;margin-bottom:4px}}.f2{{font:400 13px/18px NM;color:{SOFT}}}.f2.use{{color:{INK}}}.nw{{white-space:nowrap}}
.pat{{margin-top:24px}}.pat img{{height:13px;display:block}}.bio{{font:400 13px/18px NM;color:{SOFT};margin-top:8px}}.url{{font:400 13px/18px NM}}
.run{{display:flex;align-items:center;gap:8px}}.run .who{{flex:1}}
.cover .ph{{margin:-48px -28px 0;height:220px;background-size:cover;background-position:center;flex:none}}
.runC{{display:flex;align-items:baseline;justify-content:space-between;gap:12px}}
.cover .big{{margin-top:32px}}.cover .date{{font:400 15px/20px NM;color:{MUTE}}}.cover .name{{font:400 44px/54px ED;margin-top:2px}}
.cover .ph+.big{{margin-top:24px}}
.cover .prices{{margin-top:24px}}.cover .prices .r{{padding:5px 0}}.cover .prices .dn,.cover .prices .pr{{font-size:17px;line-height:22px}}
.idx{{margin-top:24px}}.idx .l{{font:600 13px/18px NMS;color:{SOFT};margin-bottom:6px}}.idx .e{{display:flex;gap:12px;padding:2px 0;font:400 15px/20px NM}}
.idx .e b{{font:400 15px/20px NM;color:{ORANGE};width:18px;font-variant-numeric:tabular-nums}}
"""

JS = r"""
const LEAN = new Set(L);
// El título de la hoja: dos renglones de 21 o, si no caben, 17 (nunca el 15 de un platillo); todas las hojas de un menú van en el mismo.
const TITLE = [[21, 26], [17, 22]];
const hl = (t) => { const w = t.split(' '); let o = w[0]; for (let i = 1; i < w.length; i++) o += (LEAN.has(w[i - 1].toLocaleLowerCase('es-MX')) ? '\u00A0' : ' ') + w[i];
  const c = o.lastIndexOf(' '); return c > 0 ? `${o.slice(0, c)}\u00A0${o.slice(c + 1)}` : o; };
const join = (a) => { const u = [...new Set(a)]; return u.map((n, i) => `<span class="sec">${hl(n.charAt(0).toLocaleUpperCase('es-MX') + n.slice(1))}${i < u.length - 1 ? '\u00A0·' : ''}</span>`).join(' '); };
// Arma las hojas de un lugar: portada, hojas y cierre; el índice y el título de cada hoja salen de lo que cupo en ella.
const build = (out, key) => {
  const P = N[key], src = document.getElementById(`src-${key}`);
  const fill = (el) => {
    el.querySelectorAll('.name,.n2').forEach((n) => { n.innerHTML = P.cover; });
    el.querySelectorAll('.dt,.date').forEach((d) => { d.textContent = P.date; });
  };
  const tpl = document.getElementById('tplA');
  const over = (pg) => pg.flow.scrollHeight > pg.flow.clientHeight + 0.5;
  const make = () => { const el = tpl.content.firstElementChild.cloneNode(true); fill(el); el.querySelector('.num').innerHTML = '<b>0</b><i>/0</i>'; out.appendChild(el); return { el, flow: el.querySelector('.flow'), ttl: el.querySelector('.ttl'), names: [] }; };
  const title = (pg, extra) => {
    const t = pg.ttl; t.innerHTML = join([...pg.names, ...extra]); pg.step = 0; t.style.font = '';
    while (pg.step < TITLE.length - 1 && t.offsetHeight > TITLE[pg.step][1] * 2 + 1) { pg.step++; t.style.font = `600 ${TITLE[pg.step][0]}px/${TITLE[pg.step][1]}px NMS`; }
  };
  const cover = { el: src.querySelector('.cover').cloneNode(true) }; fill(cover.el); out.appendChild(cover.el);
  const pages = [cover], pending = [...src.querySelectorAll(':scope > .blk')].map((b) => b.cloneNode(true));
  const label = (b) => (b.dataset.carta ? 'la carta' : b.dataset.name);
  let guard = 0;
  while (pending.length && guard++ < 40) {
    const pg = make(); pages.push(pg); let placed = 0;
    while (pending.length) {
      const blk = pending[0];
      // El título de la hoja ya dice «La carta»: la hoja que empieza con la carta no lo repite adentro.
      if (!pg.flow.children.length) blk.querySelector('.ch')?.remove();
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
  const sig = src.querySelector('.sig').cloneNode(true); fill(sig);
  const foot = (pg) => pg.el.querySelector('.foot');
  let last = pages[pages.length - 1]; foot(last).replaceChildren(sig);
  if (over(last)) { foot(last).replaceChildren(); last = make(); pages.push(last); foot(last).replaceChildren(sig); }
  const worst = Math.max(0, ...pages.slice(1).map((pg) => pg.step ?? 0));
  pages.slice(1).forEach((pg) => { pg.ttl.style.font = worst ? `600 ${TITLE[worst][0]}px/${TITLE[worst][1]}px NMS` : ''; });
  const total = pages.length;
  pages.forEach((pg, k) => { pg.el.querySelector('.num').innerHTML = `<b>${k + 1}</b><i>/${total}</i>`; });
  cover.el.querySelector('.idxl').innerHTML = pages.slice(1).filter((pg) => pg.names.length).map((pg) => `<div class="e"><b>${pages.indexOf(pg) + 1}</b><span>${join(pg.names)}</span></div>`).join('');
  // La portada cabe: el nombre en tres renglones como mucho, luego menos aire (o menos foto) y, si hace falta, otro paso de letra.
  const nm = cover.el.querySelector('.name'), steps = [[32, 40], [26, 33]];
  const coverOver = () => cover.el.querySelector('.foot').getBoundingClientRect().bottom > cover.el.getBoundingClientRect().bottom - parseFloat(getComputedStyle(cover.el).paddingBottom) + 0.5;
  const step = () => { const [a, b] = steps.shift(); nm.style.font = `400 ${a}px/${b}px ED`; };
  while (steps.length && nm.offsetHeight > parseFloat(getComputedStyle(nm).lineHeight) * 3 + 1) step();
  if (coverOver()) { const ph = cover.el.querySelector('.ph'); if (ph) ph.style.height = '176px'; else cover.el.querySelector('.big').style.marginTop = '16px'; }
  while (steps.length && coverOver()) step();
  return pages;
};
window.onload = () => document.fonts.ready.then(() => {
  const a = build(document.getElementById('pagesFd'), 'fd');
  build(document.getElementById('pagesTq'), 'tq');
  const long = build(document.getElementById('pagesLong'), 'long');
  long.forEach((pg, k) => { if (k && k < long.length - 1) pg.el.style.display = 'none'; });
  document.body.dataset.n = a.length; document.body.dataset.h = document.body.scrollHeight; document.body.dataset.w = document.body.scrollWidth;
});"""


def main():
    tpl = '<div class="pg"><div class="dt"></div><div class="runA"><div class="ttl"></div><div class="num"></div></div><div class="rule"></div><div class="flow"></div><div class="foot"></div></div>'
    names = {k: {'cover': headline(v['name']), 'date': v['date']} for k, v in PLACES.items()}

    def row(cap, text, rid, top=0):
        return f'<div style="margin-top:{top}px"><div class="cap">{cap}</div><div class="cs">{po.nw(text)}</div><div class="row" id="{rid}"></div></div>'

    sub = po.nw('La fecha va arriba del título, como en la portada, y no se mueve. El título nombra las secciones de la hoja, separadas por «·», en dos renglones de 21 o, si no caben, en 17, igual en todas las hojas del menú. «La carta», en la letra del menú. El cierre dice dónde y a qué '
                'hora, en gris, y lo que se usa, en tinta: su WhatsApp si tiene y el enlace de Patio. Si el negocio tiene foto, la portada abre con ella.')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<div style="font:600 32px/39px NMS">El menú largo en hojas, opción A</div><div style="font:400 17px/24px NM;color:#4A4843;margin:8px 0 32px;max-width:1240px">{sub}</div>'
            + row('Fondita Dev, con su logo', 'Menú del día con precios y la carta al final.', 'pagesFd')
            + row('Taquería Dev 2, con su foto', 'Sin logo, la portada no lleva recuadro; sin precios del día, el índice sube; sin WhatsApp, el cierre no lo pone.', 'pagesTq', 48)
            + row('Con el nombre más largo, la fecha y la colonia más largas', 'Portada y cierre: el nombre baja de tamaño, la colonia y la hora bajan de renglón enteras y el enlace se parte en sus guiones.', 'pagesLong', 48)
            + ''.join(source(k, v) for k, v in PLACES.items())
            + f'<template id="tplA">{tpl}</template>'
            f'<script>const N = {json.dumps(names, ensure_ascii=False)};const L = {json.dumps(LEANS)};{JS}</script></body></html>')
    page = po.WORK / 'poster-hojas-editorial-3.html'
    page.write_text(html)
    dom = subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=10000',
                          '--window-size=1800,1000', f'file://{page}'], capture_output=True, text=True).stdout
    n, h, w = (int(re.search(rf'data-{k}="(\d+)"', dom).group(1)) for k in 'nhw')
    subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={OUT}', f'--window-size={w},{h}', '--virtual-time-budget=10000', f'file://{page}'], check=True, capture_output=True)
    print(n, 'hojas ·', w, '×', h, '→', OUT, '· taquería:', [s[0] for s in TQ_MENU])


if __name__ == '__main__':
    main()
