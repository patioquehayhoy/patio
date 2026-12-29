#!/usr/bin/env python3
"""28 dic 2026 · Las hojas del menú: la fecha fija y la firma (sexta vuelta; las anteriores están en git). Parco: «la fecha no se debe
de mover nunca de la posición, es la que marca el inicio… la firma hasta abajo… innecesario el link… o más bien poner el @… hasta
podríamos bajar a la pura P y el tagline dividido, P | Descubre…».
- La fecha es lo primero de toda hoja, en el mismo lugar: en la portada va antes del logo o la foto, y el número se cuelga a su
  altura, a la derecha (alineados por arriba). Una hoja sola, sin número, la tiene igual.
- La firma, siempre abajo, sin raya ni enlace, en un renglón: 1 · el logo | la frase; 2 · la P | la frase; 3 · el logo | la frase y
  @patiosabe debajo.
Uso: python3 poster_hojas_editorial.py"""
import importlib.util
import json
import re
import subprocess
import unicodedata
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('pl', HERE / 'poster_largo.py'); pl = importlib.util.module_from_spec(spec); spec.loader.exec_module(pl)
po = pl.po
OUT = po.ROOT / 'docs/design/poster-hojas-firma-2026-12-28.png'
PMARK = po.ROOT / 'assets/images/p-mark-negro.png'
INK, SOFT, MUTE, ORANGE = po.INK, po.SOFT, '#76766F', po.ORANGE
LEANS = ['a', 'al', 'con', 'de', 'del', 'e', 'el', 'en', 'la', 'las', 'lo', 'los', 'mi', 'o', 'por', 'sin', 'su', 'sus', 'tu', 'u', 'un', 'una', 'y']
TRIM = 'text-box:trim-both cap alphabetic'


def headline(text):
    """La regla de lib/typography: primero sin viuda (las dos últimas palabras juntas) y luego ningún renglón termina en «y», «de» o «la»."""
    text = '&nbsp;'.join(text.rsplit(' ', 1))
    parts = text.split(' ')
    return parts[0] + ''.join(('&nbsp;' if prev.split('&nbsp;')[-1].lower() in LEANS else ' ') + w for prev, w in zip(parts, parts[1:]))


def slug(name):
    plain = unicodedata.normalize('NFD', name.lower()).encode('ascii', 'ignore').decode()
    return 'patiosabe.com/' + re.sub(r'[^a-z0-9]+', '-', plain).strip('-')


def demo(name):
    """Un lugar de lib/demo.ts: su menú, colonia, horario y foto."""
    i = pl.SRC.index(f"name: '{name}'"); j = pl.SRC.find('devPatio(', i); b = pl.SRC[i:j]
    hours = re.search(r"week\('(\d\d):(\d\d)', '(\d\d):(\d\d)'", b)
    photo = re.search(r"photoUrl: demoPhoto\('([^']+)'\)", b)
    return {'menu': pl.sections(b[b.index('menu: ['):]), 'where': re.search(r"area: '([^']*)'", b).group(1),
            'hours': f'{int(hours[1])}:{hours[2]} – {int(hours[3])}:{hours[4]}',
            'photo': f'https://images.unsplash.com/photo-{photo[1]}?w=900&q=75' if photo else ''}


TQ = demo('Taquería Dev 2')
PLACES = {
    'cafe': {'name': 'Café Dev 3', 'date': 'Lunes, 28 de diciembre', 'tile': '', 'carta': [], 'prices': [], **demo('Café Dev 3')},
    'pas': {'name': 'Pastelería Dev 4', 'date': 'Lunes, 28 de diciembre', 'tile': '', 'carta': [], 'prices': [], **demo('Pastelería Dev 4')},
    'mar': {'name': 'Mariscos y Cocteles Dev Cinco', 'date': 'Lunes, 28 de diciembre', 'tile': '', 'carta': [], 'prices': [], **demo('Mariscos y Cocteles Dev Cinco')},
    'fd': {'name': 'Fondita Dev', 'date': 'Lunes, 28 de diciembre', 'where': 'Narvarte', 'hours': '8:00 – 22:00', 'tile': 'FD', 'photo': '',
           'menu': pl.MENU[:3], 'carta': pl.CARTA[:1], 'prices': pl.PRICES},
    'tq': {'name': 'Taquería Dev 2', 'date': 'Martes, 29 de diciembre', 'tile': '', 'carta': [], 'prices': [], **TQ, 'menu': TQ['menu'][:5]},
    # El caso límite: el nombre y el enlace más largos de lib/demo.ts (demo-patio-3), con su menú tal cual.
    'cho': {'name': 'Chochilocos de Neza Iztapalapa y Antojitos de la Güera', 'date': 'Lunes, 28 de diciembre', 'where': 'San Rafael',
            'hours': '8:00 – 19:00', 'tile': '', 'photo': '', 'carta': [], 'prices': [],
            'menu': [('Especialidades', '', [('Chamorro en adobo', 'Con arroz, frijoles y tortillas', '230'),
                                              ('Chile relleno de picadillo', 'Capeado y servido en caldillo', '175'),
                                              ('Enmoladas de pollo', 'Mole de la casa, crema y queso', '165')])]},
}
for v in PLACES.values():
    v['url'] = slug(v['name'])


def block(name, price, dishes, carta=False, first=False):
    head = (f'<div class="hd"><div class="sn">{name}</div>' + (f'<div class="pr">${price}</div>' if price else '') + '</div>')
    rows = ''.join(f'<div class="r"><div style="flex:1"><div class="dn">{po.nw(d)}</div>' + (f'<div class="dd">{po.nw(x)}</div>' if x else '') + '</div>'
                   + (f'<div class="pr">${v}</div>' if v else '') + '</div>' for d, x, v in dishes)
    return (f'<div class="blk{" carta" if first else ""}" data-name="{name}"' + (' data-carta="1"' if carta else '') + '>'
            + ('<div class="hd ch"><div class="sn">La carta</div></div>' if first else '') + f'{head}{rows}</div>')


def tile(text, size):
    return f'<div class="fd" style="width:{size}px;height:{size}px;border-radius:{size / 4}px;font-size:{round(size * .38)}px;line-height:{size}px">{text}</div>'


def source(key, p):
    """Lo de un lugar para armar sus hojas: secciones, las dos portadas y la firma."""
    blocks = ''.join(block(*s) for s in p['menu']) + ''.join(block(*s, carta=True, first=k == 0) for k, s in enumerate(p['carta']))
    prices = ''.join(f'<div class="r"><div class="dn">{n}</div><div class="pr">${v}</div></div>' for n, v in p['prices'])
    prices = f'<div class="prices">{prices}</div>' if prices else ''
    wh = (f'<div class="wh"><span class="w1">{p["where"]}</span><span class="sep"> · </span>'
          f'<span class="w2 nw">{p["hours"].replace(" ", "&nbsp;")}</span></div>')
    run = '<div class="runC"><div class="date"></div><div class="num"></div></div>'
    media = f'<div class="ph" style="background-image:url({p["photo"]})"></div>' if p['photo'] else tile(p['tile'], 56) if p['tile'] else ''
    top = f'{run}{media}<div class="big"><div class="name"></div>{wh}</div>'
    foot = '<div class="foot"></div>'
    covers = (f'<div class="pg cover fl">{top}{prices}<div class="rule"></div><div class="flow"></div>{foot}</div>'
              f'<div class="pg cover ix">{top}{prices}<div class="idx"><div class="l">En estas hojas</div><div class="idxl"></div></div>{foot}</div>')
    lock = lambda img, k: (f'<div class="lk"><img class="{k}" src="file://{img}"><i class="bar"></i>'
                           '<span>Descubre qué comer cerca de&nbsp;ti.</span></div>')
    sig = (f'<div class="sig s1">{lock(po.LOGO, "wm")}</div><div class="sig s2">{lock(PMARK, "pm")}</div>'
           f'<div class="sig s3">{lock(po.LOGO, "wm")}<div class="at">@patiosabe</div></div>')
    return f'<div class="src" id="src-{key}">{blocks}{covers}{sig}</div>'


CSS = f"""
@font-face{{font-family:ED;src:url("file://{po.FP / 'EditorialNew-Regular.ttf'}")}}@font-face{{font-family:NM;src:url("file://{po.FP / 'NeueMontreal-Regular.otf'}")}}
@font-face{{font-family:NMS;src:url("file://{po.FP / 'NeueMontreal-Semibold.otf'}")}}
*{{margin:0;padding:0;box-sizing:border-box}}body{{background:#E8E6E1;padding:48px;width:max-content;-webkit-font-smoothing:antialiased;font-kerning:normal;font-family:NM;color:{INK}}}
.row{{display:flex;gap:28px;align-items:flex-start}}.cap{{font:600 17px/22px NMS;margin-bottom:4px}}.cs{{font:400 15px/21px NM;color:#5A5852;margin-bottom:16px}}
.src{{position:absolute;left:-9999px;width:304px}}
.pg{{width:360px;height:640px;background:#F8F8F5;display:flex;flex-direction:column;padding:48px 28px 32px;box-shadow:0 12px 28px rgba(0,0,0,.14);overflow:hidden}}
.fd{{background:#1F4E79;color:#fff;font-family:NMS;text-align:center;flex:none}}
.runC{{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex:none}}
.dt,.date{{font:400 13px/18px NM;color:{MUTE};{TRIM}}}
.num{{display:flex;align-items:baseline;gap:2px;font-variant-numeric:tabular-nums;flex:none}}
.num b{{font:400 32px/32px NM;color:{ORANGE};{TRIM}}}.num i{{font:400 15px/20px NM;font-style:normal;color:{MUTE};{TRIM}}}
.ttl{{margin-top:12px;font:600 21px/26px NMS;flex:none;{TRIM}}}.sec{{display:inline-block}}
.rule{{height:1px;background:rgba(17,18,20,.12);margin:16px 0;flex:none}}.cover.compact .rule{{margin:12px 0}}
.flow{{flex:1 1 auto;min-height:0;overflow:hidden}}.va .flow{{flex:0 1 auto}}.flow>.blk+.blk{{margin-top:16px}}
.hd{{display:flex;align-items:baseline;gap:8px;margin-bottom:4px}}.sn{{flex:1;font:600 13px/18px NMS}}
.r{{display:flex;gap:12px;justify-content:space-between;padding:4px 0}}.dn{{font:600 15px/20px NMS}}.dd{{font:400 13px/18px NM;color:{SOFT}}}
.pr{{font:400 15px/20px NM;font-variant-numeric:tabular-nums}}
.flow>.blk.carta{{border-top:1px solid rgba(17,18,20,.12);padding-top:16px}}.flow>.blk.carta:first-child{{border-top:0;padding-top:0}}
.foot{{padding-top:24px;flex:none}}.vb .foot{{margin-top:auto}}.compact .foot{{padding-top:16px}}.foot:empty{{display:none}}
.lk{{display:flex;align-items:baseline;gap:8px;font:400 13px/18px NM;color:{MUTE}}}.lk>span{{{TRIM}}}.lk img{{height:13px;display:block}}.bar{{width:1px;height:12px;background:rgba(17,18,20,.28);display:block}}.at{{margin-top:8px;font:400 13px/18px NM;color:{MUTE};{TRIM}}}.nw{{white-space:nowrap}}
.cover .big{{flex:none;margin-top:12px}}.cover .ph+.big,.cover .fd+.big{{margin-top:24px}}.cover .fd{{margin-top:24px}}
.cover .ph{{margin-top:24px;height:190px;border-radius:12px;background-size:cover;background-position:center;flex:none}}
.cover .name{{font:400 44px/54px ED;{TRIM}}}.cover .wh{{margin-top:16px;font:400 15px/20px NM;color:{MUTE};{TRIM}}}
.cover .prices{{margin-top:24px;flex:none}}.cover .prices .r{{padding:5px 0}}.cover .prices .dn,.cover .prices .pr{{font-size:17px;line-height:22px}}
.idx{{margin-top:24px}}.idx .l{{font:600 13px/18px NMS;color:{SOFT};margin-bottom:6px}}.idx .e{{display:flex;gap:12px;padding:2px 0;font:400 15px/20px NM}}
.idx .e b{{font:400 15px/20px NM;color:{ORANGE};width:18px;font-variant-numeric:tabular-nums}}
"""

JS = r"""
const LEAN = new Set(L);
// El título de la hoja: dos renglones de 21 o, si no caben, 17 (nunca el 15 de un platillo); todas las hojas de un menú van en el mismo.
const TITLE = [[21, 26], [17, 22]];
const hl = (t) => { const w = t.split(' '); let o = w[0]; for (let i = 1; i < w.length; i++) o += (LEAN.has(w[i - 1].toLocaleLowerCase('es-MX')) ? '\u00A0' : ' ') + w[i];
  const c = o.lastIndexOf(' '); return c > 0 ? `${o.slice(0, c)}\u00A0${o.slice(c + 1)}` : o; };
// Cada sección entera en su renglón: el título y el índice solo se parten después de un «·».
const join = (a) => { const u = [...new Set(a)]; return u.map((n, i) => `<span class="sec">${hl(n.charAt(0).toLocaleUpperCase('es-MX') + n.slice(1))}${i < u.length - 1 ? '\u00A0·' : ''}</span>`).join(' '); };
// Renglones de un texto recortado a sus mayúsculas y su línea base: se cuentan, ya no se deducen del alto.
const lineCount = (el) => { const r = document.createRange(); r.selectNodeContents(el); const lh = parseFloat(getComputedStyle(el).lineHeight); let n = 0, last = -1e9;
  [...r.getClientRects()].filter((q) => q.width > 0.5).map((q) => q.bottom).sort((a, b) => a - b).forEach((b) => { if (b - last > lh / 2) { n++; last = b; } }); return n; };
// Si la hora no cabe junto a la colonia, baja a su renglón sin el punto.
const fixWh = (root) => root.querySelectorAll('.wh').forEach((w) => { const a = [...w.querySelector('.w1').getClientRects()].pop(), b = w.querySelector('.w2');
  if (b.getBoundingClientRect().top > a.top + 1) { w.querySelector('.sep').style.display = 'none'; b.style.display = 'block'; } });
const build = (out, key, withIndex, smaller = false) => {
  const P = N[key], src = document.getElementById(`src-${key}`);
  const fill = (el) => {
    el.querySelectorAll('.name').forEach((n) => { n.innerHTML = P.cover; });
    el.querySelectorAll('.dt,.date').forEach((d) => { d.textContent = P.date; });
  };
  const tpl = document.getElementById('tplA');
  const over = (pg) => pg.flow.scrollHeight > pg.flow.clientHeight + 0.5;
  const make = () => { const el = tpl.content.firstElementChild.cloneNode(true); fill(el); el.querySelector('.num').innerHTML = '<b>0</b><i>/0</i>'; if (smaller) el.classList.add('compact'); out.appendChild(el); return { el, flow: el.querySelector('.flow'), ttl: el.querySelector('.ttl'), names: [] }; };
  const title = (pg, extra) => {
    if (!pg.ttl) return;
    const t = pg.ttl; t.innerHTML = join([...pg.names, ...extra]); pg.step = 0; t.style.font = '';
    while (pg.step < TITLE.length - 1 && lineCount(t) > 2) { pg.step++; t.style.font = `600 ${TITLE[pg.step][0]}px/${TITLE[pg.step][1]}px NMS`; }
  };
  const coverEl = src.querySelector(withIndex ? '.cover.ix' : '.cover.fl').cloneNode(true); fill(coverEl); out.appendChild(coverEl); fixWh(coverEl);
  coverEl.querySelector('.num').innerHTML = '<b>0</b><i>/0</i>';
  const cover = { el: coverEl, flow: coverEl.querySelector('.flow'), names: [] };
  // El nombre en 44, 32 o 26: con índice, tres renglones como mucho; si la hoja empieza el menú, dos.
  const nm = coverEl.querySelector('.name'), steps = [[32, 40], [26, 33]], lines = withIndex ? 3 : 2;
  const step = () => { const [a, b] = steps.shift(); nm.style.font = `400 ${a}px/${b}px ED`; };
  if (smaller) { step(); coverEl.classList.add('compact'); }
  while (steps.length && lineCount(nm) > lines) step();
  const pages = [cover], pending = [...src.querySelectorAll(':scope > .blk')].map((b) => b.cloneNode(true));
  const label = (b) => (b.dataset.carta ? 'la carta' : b.dataset.name);
  const fillPage = (pg) => {
    let placed = 0;
    while (pending.length) {
      const blk = pending[0];
      // El título de la hoja ya dice «La carta»: la hoja que empieza con la carta no lo repite adentro.
      if (pg.ttl && !pg.flow.children.length) blk.querySelector('.ch')?.remove();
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
      if (!placed && pg !== cover) { const b = pending.shift(); pg.flow.appendChild(b); pg.names.push(label(b)); title(pg, []); }
      break;
    }
  };
  if (!withIndex) fillPage(cover);
  let guard = 0;
  while (pending.length && guard++ < 40) { const pg = make(); pages.push(pg); fillPage(pg); }
  // La firma de Patio en la última hoja. Si no cabe, se lleva la última sección.
  const freshSig = () => src.querySelector(`.sig.s${out.dataset.sig}`).cloneNode(true);
  const foot = (pg) => pg.el.querySelector('.foot');
  let last = pages[pages.length - 1]; const keep = foot(last).innerHTML;
  foot(last).replaceChildren(freshSig());
  if (over(last)) {
    foot(last).innerHTML = keep;
    const next = make(); pages.push(next);
    const kids = [...last.flow.children];
    if (kids.length > 1) {
      const b = kids[kids.length - 1], lb = label(b); next.flow.appendChild(b); b.querySelector('.ch')?.remove(); next.names.push(lb);
      if (![...last.flow.children].some((c) => label(c) === lb)) last.names = last.names.filter((n) => n !== lb);
      title(last, []); title(next, []);
    }
    foot(next).replaceChildren(freshSig()); last = next;
  }
  const total = pages.length;
  pages.forEach((pg, k) => { pg.el.querySelector('.num').innerHTML = total > 1 ? `<b>${k + 1}</b><i>/${total}</i>` : ''; });
  pages.forEach((pg) => {
    const first = pg.flow?.firstElementChild;
    if (pg.ttl && new Set(pg.names).size === 1 && first && label(first) === pg.names[0] && !first.dataset.carta) {
      const head = first.querySelector(':scope > .hd:not(.ch)'); if (head && !head.querySelector('.pr')) head.remove();
    }
  });
  const worst = Math.max(0, ...pages.filter((pg) => pg.ttl).map((pg) => pg.step ?? 0));
  pages.forEach((pg) => { if (pg.ttl) pg.ttl.style.font = worst ? `600 ${TITLE[worst][0]}px/${TITLE[worst][1]}px NMS` : ''; });
  if (withIndex) {
    coverEl.querySelector('.idxl').innerHTML = pages.slice(1).filter((pg) => pg.names.length).map((pg) => `<div class="e"><b>${pages.indexOf(pg) + 1}</b><span>${join(pg.names)}</span></div>`).join('');
    const coverOver = () => coverEl.querySelector('.foot').getBoundingClientRect().bottom > coverEl.getBoundingClientRect().bottom - parseFloat(getComputedStyle(coverEl).paddingBottom) + 0.5;
    if (coverOver()) { const ph = coverEl.querySelector('.ph'); if (ph) ph.style.height = '176px'; else coverEl.querySelector('.big').style.marginTop = '16px'; }
    while (steps.length && coverOver()) step();
  }
  return pages;
};
// Hasta tres hojas, la primera empieza el menú; con cuatro o más (un álbum en WhatsApp), la portada se queda sola con el índice.
// Si con el nombre un paso más chico cabe en una hoja menos, va así (baja de tamaño antes que gastar una imagen).
const sheets = (out, key) => {
  let pages = build(out, key, false);
  if (pages.length > 1 && pages.length <= 4) { const alt = build(out, key, false, true); if (alt.length < pages.length) { pages.forEach((pg) => pg.el.remove()); pages = alt; } else alt.forEach((pg) => pg.el.remove()); }
  if (pages.length > 3) { pages.forEach((pg) => pg.el.remove()); pages = build(out, key, true); }
  return pages;
};
window.onload = () => document.fonts.ready.then(() => {
  const counts = [];
  document.querySelectorAll('[data-key]').forEach((out) => {
    const pages = sheets(out, out.dataset.key), n = pages.length;
    const keep = out.dataset.keep === 'last' ? [n - 1] : out.dataset.keep.split(',').map(Number);
    pages.forEach((pg, i) => { if (!keep.includes(i)) pg.el.remove(); });
    const which = n === 1 ? 'una hoja' : keep.length > 1 ? `hojas ${keep.map((i) => i + 1).join(' y ')} de ${n}` : `hoja ${keep[0] + 1} de ${n}`;
    document.getElementById(out.id.replace('pages', 'cap')).textContent = `${out.dataset.label} · ${which}`;
    counts.push(`${out.dataset.key}:${n}`);
  });
  document.body.dataset.n = counts.join(' ') + (CSS.supports('text-box', 'trim-both cap alphabetic') ? ' trim' : ' SIN-TRIM');
  document.body.dataset.h = document.body.scrollHeight; document.body.dataset.w = document.body.scrollWidth;
});"""


def main():
    tpl = ('<div class="pg"><div class="runC"><div class="dt"></div><div class="num"></div></div><div class="ttl"></div>'
           '<div class="rule"></div><div class="flow"></div><div class="foot"></div></div>')
    names = {k: {'cover': headline(v['name']), 'date': v['date']} for k, v in PLACES.items()}
    def group(cap, text, cells, row):
        html = ''.join(f'<div><div class="cs" style="margin-bottom:8px" id="cap-{row}-{k}-{n}"></div>'
                       f'<div class="row vb" id="pages-{row}-{k}-{n}" data-key="{k}" data-keep="{keep}" data-sig="{n}" data-label="{lab}"></div></div>'
                       for k, keep, n, lab in cells)
        return f'<div style="margin-bottom:48px"><div class="cap">{cap}</div><div class="cs">{po.nw(text)}</div><div class="row">{html}</div></div>'

    near = ''.join(f'<div style="background:#F8F8F5;padding:28px 32px;box-shadow:0 12px 28px rgba(0,0,0,.14)"><div class="cs" style="margin-bottom:20px">{t}</div>'
                   f'<div style="zoom:2.5">{sig}</div></div>' for t, sig in [('1 · El logo | la frase', '<div class="sig s1">LK1</div>'),
                                                                        ('2 · La P | la frase', '<div class="sig s2">LK2</div>'),
                                                                        ('3 · El logo | la frase, y @patiosabe', '<div class="sig s3">LK1<div class="at">@patiosabe</div></div>')])
    near = near.replace('LK1', f'<div class="lk"><img class="wm" src="file://{po.LOGO}"><i class="bar"></i><span>Descubre qué comer cerca de&nbsp;ti.</span></div>')
    near = near.replace('LK2', f'<div class="lk"><img class="pm" src="file://{PMARK}"><i class="bar"></i><span>Descubre qué comer cerca de&nbsp;ti.</span></div>')
    sub = po.nw('La fecha es lo primero de toda hoja y no se mueve: en la portada va antes del logo o la foto, y el número se cuelga a su altura, '
                'a la derecha. La firma va siempre abajo, sin raya y sin el enlace: el enlace viaja en el texto del mensaje, donde sí se toca.')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{CSS}</style></head><body>'
            f'<div style="font:600 32px/39px NMS">La fecha fija y la firma</div><div style="font:400 17px/24px NM;color:#4A4843;margin:8px 0 32px;max-width:1240px">{sub}</div>'
            + group('La fecha arriba, siempre en el mismo lugar', 'Con logo, con foto, en las de adentro y en una hoja sola: la fecha a 48 de la orilla y '
                    'el número alineado con ella por arriba.', [('fd', '0', 1, 'Fondita Dev'), ('tq', '0,1', 1, 'Taquería Dev 2'), ('cafe', 'last', 1, 'Café Dev 3')], 'f')
            + group('La firma abajo, sin el enlace', 'Un renglón a 32 de la orilla de abajo, igual en todos los menús. Jev (60 personas): sin enlace ni @, 72 % llega más fácil a '
                    'Patio y 78 % de los negocios lo manda más a gusto; con el nombre, 96 % sabe de qué app es (con la P sola, 4 %).',
                    [('cafe', 'last', 1, '1 · El logo | la frase'), ('cafe', 'last', 2, '2 · La P | la frase'), ('cafe', 'last', 3, '3 · Con @patiosabe')], 's')
            + f'<div style="margin-bottom:48px"><div class="cap">De cerca</div><div class="cs">Las tres firmas al doble y medio de su tamaño.</div><div class="row">{near}</div></div>'
            + ''.join(source(k, v) for k, v in PLACES.items())
            + f'<template id="tplA">{tpl}</template>'
            f'<script>const N = {json.dumps(names, ensure_ascii=False)};const L = {json.dumps(LEANS)};{JS}</script></body></html>')
    page = po.WORK / 'poster-hojas-firma.html'
    page.write_text(html)
    dom = subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=10000',
                          '--window-size=1800,1000', f'file://{page}'], capture_output=True, text=True).stdout
    n = re.search(r'data-n="([^"]+)"', dom).group(1)
    h, w = (re.search(rf'data-{k}="(\d+)"', dom).group(1) for k in 'hw')
    subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={OUT}', f'--window-size={w},{h}', '--virtual-time-budget=10000', f'file://{page}'], check=True, capture_output=True)
    print('hojas por lugar:', n, '·', w, '×', h, '→', OUT)


if __name__ == '__main__':
    main()
