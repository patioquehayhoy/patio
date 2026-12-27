"""El cambio de Hoy a Semana, en movimiento: los números ruedan cifra por cifra (como
`contentTransition(.numericText())` de iOS), la selección se desliza y la gráfica se funde.
Se abre en Chrome: cambia sola cada 2.5 s y también se puede tocar. 200 ms, como `Motion.ms`."""
import tablero as T
import tablero2 as T2

t, d = T.LIGHT, T.TIPICO
hoy_chart = T.hour_chart(t, d)
week_chart = T2.line(t, d)

STATES = {
    'Hoy': dict(big=d['views'], lead='abrieron tu ficha hoy', pct='34', vs='contra 64 de un domingo normal'),
    'Semana': dict(big=d['week_total'], lead='abrieron tu ficha esta semana', pct='12', vs='contra 401 la semana pasada'),
}

JS = """
const S = %s;
const digits = (el, value) => {
  // Las cifras de antes, alineadas a la derecha: cada columna rueda desde la suya (o desde 0 si es nueva).
  const before = [...(el.dataset.v || '')].filter((c) => /[0-9]/.test(c));
  const text = value.toLocaleString('es-MX');
  const now = [...text].filter((c) => /[0-9]/.test(c));
  el.innerHTML = '';
  let i = 0;
  for (const ch of text) {
    if (!/[0-9]/.test(ch)) { const s = document.createElement('span'); s.textContent = ch; el.appendChild(s); continue; }
    const from = before[before.length - (now.length - i)] ?? '0';
    const col = document.createElement('span'); col.className = 'col';
    const strip = document.createElement('span'); strip.className = 'strip';
    strip.style.transition = 'none';
    strip.style.transform = `translateY(-${from * 10}%%)`;
    strip.innerHTML = [...'0123456789'].map((n) => `<span>${n}</span>`).join('');
    col.appendChild(strip); el.appendChild(col);
    col.dataset.v = ch; i++;
  }
  el.dataset.v = text;
  el.offsetWidth;
  el.querySelectorAll('.col').forEach((c) => { c.firstChild.style.transition = ''; c.firstChild.style.transform = `translateY(-${c.dataset.v * 10}%%)`; });
};
let mode = 'Hoy';
const big = document.getElementById('big'), pct = document.getElementById('pct');
digits(big, S.Hoy.big); digits(pct, +S.Hoy.pct);
const set = (next) => {
  mode = next;
  const s = S[next];
  digits(big, s.big);
  digits(pct, +s.pct);
  document.querySelectorAll('.swapt').forEach((el) => { el.classList.add('out'); setTimeout(() => { el.textContent = s[el.dataset.k]; el.classList.remove('out'); }, 120); });
  document.getElementById('thumb').style.transform = next === 'Hoy' ? 'translateX(0)' : 'translateX(var(--w))';
  document.querySelectorAll('.segc').forEach((c) => c.classList.toggle('on', c.dataset.k === next));
  document.getElementById('c1').classList.toggle('hide', next !== 'Hoy');
  document.getElementById('c2').classList.toggle('hide', next === 'Hoy');
};
document.querySelectorAll('.segc').forEach((c) => c.onclick = () => { clearInterval(timer); set(c.dataset.k); });
const timer = setInterval(() => set(mode === 'Hoy' ? 'Semana' : 'Hoy'), 2500);
""" % __import__('json').dumps(STATES)

CSS = T2.CSS + """
body{display:flex;justify-content:center;padding:40px}
.seg{position:relative;--w:72px}
.thumb{position:absolute;top:2px;left:2px;width:var(--w);height:40px;border-radius:9px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,0.12);transition:transform 200ms cubic-bezier(.2,.8,.2,1)}
.segc{position:relative;width:72px;text-align:center;padding:10px 0;color:#4A4A47;transition:color 200ms;cursor:pointer}
.segc.on{font-weight:700;color:#111214;box-shadow:none}
.col{display:inline-block;height:1em;line-height:1em;overflow:hidden;vertical-align:top}
.col .strip{display:flex;flex-direction:column;transition:transform 600ms cubic-bezier(.2,.8,.2,1)}
.col .strip span{height:1em;line-height:1em}
#big{display:inline-block;height:72px;line-height:72px;font-size:64px;transition:opacity 120ms,transform 120ms}
#big .col,#big .col .strip span{height:72px;line-height:72px}
#big.swap{opacity:0;transform:translateY(-8px)}
#pct .col,#pct .col .strip span{height:18px;line-height:18px}
.swapt{transition:opacity 120ms}
.swapt.out{opacity:0}
.charts{position:relative;height:360px}
.charts>div{position:absolute;inset:0;transition:opacity 200ms}
.charts>div.hide{opacity:0;pointer-events:none}
"""


def build():
    s = STATES['Hoy']
    seg = (f'<div class="seg" style="background:{t["fill"]}"><div class="thumb" id="thumb"></div>'
           f'<div class="segc on" data-k="Hoy">Hoy</div><div class="segc" data-k="Semana">Semana</div></div>')
    head = f'<div class="head"><div class="kicker" style="color:{t["sec"]}">{d["fecha"]}</div>{seg}</div>'
    pill = (f'<span class="pill" style="background:rgba(242,97,47,0.12);color:{t["accent"]}">{T.ic("arrow-up", 12, t["accent"])}'
            f'<span id="pct"></span>&nbsp;%</span>')
    top = (f'<div class="bigrow"><span class="big" id="big" style="color:{t["text"]}"></span><span class="unit" style="color:{t["mute"]}">personas</span></div>'
           f'<div class="lead swapt" data-k="lead" style="color:{t["text"]}">{s["lead"]}</div>'
           f'<div class="cmp2">{pill}<span class="swapt" data-k="vs" style="color:{t["sec"]}">{s["vs"]}</span></div>')
    inner = head + top + T2.tiles(t, d) + f'<div class="charts"><div id="c1">{hoy_chart}</div><div id="c2" class="hide">{week_chart}</div></div>'
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>Hoy · Semana</title><style>{CSS}</style></head><body>'
            f'<div class="phone" style="background:{t["bg"]};min-height:844px"><div class="sb" style="color:{t["text"]}">9:41</div>'
            f'<div class="content">{inner}</div>{T.tabbar(t)}</div><script>{JS}</script></body></html>')
    out = T.HERE / 'animacion.html'
    out.write_text(html)
    print('ok', out)


if __name__ == '__main__':
    build()
