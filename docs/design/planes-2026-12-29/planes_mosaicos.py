"""Plan con mosaicos (la que eligió Parco, 29 dic 2026), con la información en el orden de la oferta irresistible
(docs/research/VIDEO_OFERTA_IRRESISTIBLE_2026-11-08.md): promesa → qué te llevas, contable → precio con garantía →
cómo se cobra → bono real → preguntas → escasez honesta. Los mosaicos y el interruptor se quedan pegados arriba al
bajar (Krea) y el botón abajo, así nunca se pierde qué elegiste ni cuánto cuesta."""
import re
import subprocess

import planes_tarjetas as pt
from planes_tarjetas import T, ic, badge, button, legal
from planes_movil import switch, timeline, bar, TL_YEAR, TL_SEASON, CSS as CSS_MOVIL

OUT = pt.ROOT / 'docs/design/planes-mosaicos-2026-12-29.png'
WIDTH = 1788
S = T['sec']
P = f'file://{pt.P_ICON}'


def tile(name, price, sub, on=False):
    return f'<div class="tile{" on" if on else ""}"><b>{name}</b><span class="tp">{price}</span><span class="ts">{sub}</span></div>'


def picker(pick='pro', annual=True, pro_price=None):
    pro = pro_price or (('$890', 'al año') if annual else ('$89', 'al mes'))
    return (switch(annual) + '<div class="tiles">' + tile('Gratis', '$0', 'siempre', pick == 'free') + tile('Pro', *pro, on=pick == 'pro')
            + tile('3 promos', '$49', 'una vez', pick == 'pack') + '</div>')


def notice(name, text):
    """Como le llega al comensal: el aviso del sistema, con la P, el nombre del negocio y su promoción."""
    return (f'<div class="ntc"><img src="{P}"><div class="nb"><div class="nh"><b>{name}</b><span>ahora</span></div>'
            f'<div class="nx">{text}</div></div></div>')


def gets(items):
    return '<div class="rch">' + ''.join(f'<div><b>{a}</b><span>{b}</span></div>' for a, b in items) + '</div>'


def faq():
    qa = [('¿Me cobran en la prueba?', 'No. El primer cobro es el 28 de enero y te avisamos 5 días&nbsp;antes.'),
          ('¿Y si cancelo?', 'Tu menú, tus seguidores y tus reseñas se quedan. Cancelas desde tu&nbsp;tienda.'),
          ('¿Mis clientes pagan algo?', 'Nunca. A cada quien le llega, a lo más, una promoción al&nbsp;día.'),
          ('¿Cuándo no me conviene?', 'Si mandas una promoción al mes, con Gratis te&nbsp;alcanza.')]
    return ('<div class="glabel">Antes de elegir</div><div class="box pad">'
            + ''.join(f'<div class="qa"><b>{q}</b><span>{a}</span></div>' for q, a in qa) + '</div>')


def founders_bonus():
    return ('<div class="glabel">De regalo</div><div class="box pad"><div class="qa"><b>Te damos de alta en persona</b>'
            '<span>Tu menú y tu ficha, contigo, en tu negocio. Para los Fundadores, 6 meses de Pro sin costo para los primeros 10 negocios de'
            ' Ampliación&nbsp;Granada.</span></div></div>')


PLANS = {
    'pro': dict(promise='Llena tus mesas en los días&nbsp;flojos.',
                gets=[('8 al mes', 'promociones'), ('312', 'te siguen'), ('1,240', 'comen cerca')],
                more=['Un platillo recomendado en tu ficha', '10 lecturas con foto al día'],
                bar=('Pro · $890 al año · hoy no pagas nada', 'Probar 30 días gratis')),
    'pack': dict(promise='Para un día que quieres&nbsp;lleno.',
                 gets=[('3', 'promociones'), ('312', 'te siguen'), ('$16', 'cada una')],
                 more=['Sin mensualidad: las usas cuando quieras'],
                 bar=('3 promociones · $49 una vez', 'Comprar 3 promociones')),
}


def screen(pick='pro', name='Fonda Poblana', text='Hoy el café va gratis con la comida', follow='312', near='1,240', seasonal=False):
    p = PLANS[pick]
    gets_items = [(a if b != 'te siguen' else follow, b) for a, b in p['gets']]
    gets_items = [(near if b == 'comen cerca' else a, b) for a, b in gets_items]
    pro_price = ('$690', 'primer año') if seasonal else None
    season = ('<div class="ssn"><div><b>Año Nuevo, hasta el 6 de enero</b><span>Tu primer año de Pro a $690.</span></div>'
              '<span class="sw">$890</span></div>') if seasonal else ''
    top = f'<div class="stick">{picker(pick, pro_price=pro_price)}</div>'
    body = ('<div class="prom">' + p['promise'] + '</div>' + season + top
            + '<div class="glabel">Así les llega tu promoción</div>' + notice(name, text)
            + '<div class="glabel">Lo que te llevas</div>' + gets(gets_items)
            + '<div class="bfs">' + ''.join(f'<div class="bf">{ic("checkmark", 20, T["accent"])}<span>{x}</span></div>' for x in p['more'])
            + '</div>' + (timeline(TL_SEASON if seasonal else TL_YEAR) if pick == 'pro' else '')
            + founders_bonus() + faq() + legal() + '<div style="height:130px"></div>')
    line, label = p['bar']
    if seasonal:
        line, label = 'Pro · <s>$890</s> $690 el primer año', 'Empezar por $690'
    return body, bar(line, label), top


def phone(parts, offset=0, sticky=False):
    body, fixed, top = parts
    html = pt.phone(body, offset)
    pinned = f'<div class="pin">{top}</div>' if sticky else ''
    return html[:-len('</div>')] + pinned + fixed + '</div>'


CAPS1 = [
    ('Al entrar', 'Arriba, la promesa. Luego eliges: el anual ya viene puesto y los mosaicos dicen cuánto. Abajo, cómo le llega tu promoción a tus clientes y lo que te llevas, en números.'),
    ('Al bajar', 'El interruptor y los mosaicos se quedan pegados arriba, y el precio con el botón, abajo. Al bajar: cómo se cobra, lo de regalo y las preguntas.'),
    ('Al tocar «3 promos»', 'Cambian la promesa, los números y el botón. La línea de tiempo no sale, porque es un solo pago.'),
    ('En temporada, con nombre largo', 'La oferta va entre la promesa y los mosaicos, con fecha y sin reloj. El tachado es el precio que sí se cobra.'),
]


def page():
    pro, pack = screen(), screen('pack')
    long = screen(name='Cocina Económica Doña Mary de San Pedro de los Pinos', text='Hoy hay chiles en nogada y agua de jamaica',
                  follow='12,480', near='3,215', seasonal=True)
    cap = ''.join(f'<div class="cap"><b>{t}</b>{d}</div>' for t, d in CAPS1)
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>{pt.CSS}{CSS_MOVIL}{CSS}</style></head><body>
<h1>Plan · mosaicos, con la información en orden</h1>
<p class="intro">El orden de la oferta irresistible: promesa, qué te llevas en números, precio con garantía, cómo se cobra, lo de regalo, preguntas y, en temporada, la fecha límite. Para el comensal, lo que se ve es el aviso tal como le llega.</p>
<div class="grid">{cap}{phone(pro)}{phone(pro, 470, True)}{phone(pack)}{phone(long)}</div>
<script>document.fonts.ready.then(()=>{{document.body.dataset.h=Math.ceil(document.documentElement.scrollHeight)}})</script>
</body></html>"""


CSS = f"""
.prom{{font-size:26px;line-height:32px;font-weight:700;margin-bottom:16px}}
.stick .tiles{{margin-top:8px}}
.pin{{position:absolute;left:0;right:0;top:106px;padding:4px 16px 12px;background:rgba(10,11,13,.92);backdrop-filter:blur(16px);
border-bottom:0.5px solid {T['line']};z-index:3}}
.ntc{{display:flex;gap:10px;align-items:center;padding:12px;border-radius:22px;background:rgba(118,118,128,.32)}}
.ntc img{{width:38px;height:38px;border-radius:9px}}.nb{{flex:1;min-width:0}}
.nh{{display:flex;gap:8px;align-items:baseline}}.nh b{{flex:1;min-width:0;font-size:15px;line-height:20px;font-weight:700;
white-space:nowrap;overflow:hidden;text-overflow:ellipsis}}.nh span{{font-size:13px;line-height:18px;color:{S}}}
.nx{{font-size:15px;line-height:20px}}
.rch{{margin-top:0}}.bfs{{margin-top:12px}}
.qa{{padding:12px 0;font-size:15px;line-height:20px}}.qa b{{display:block;font-weight:700}}.qa span{{color:{S}}}
.ssn{{margin:0 0 16px}}
"""

if __name__ == '__main__':
    html = pt.HERE / 'planes_mosaicos.html'
    html.write_text(page(), encoding='utf-8')
    dom = subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--virtual-time-budget=5000', f'--window-size={WIDTH},1200',
                          '--dump-dom', f'file://{html}'], capture_output=True, text=True).stdout
    found = re.search(r'data-h="(\d+)"', dom)
    height = int(found.group(1)) if found else 1300
    subprocess.run([pt.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2',
                    '--virtual-time-budget=6000', f'--window-size={WIDTH},{height}', f'--screenshot={OUT}', f'file://{html}'],
                   capture_output=True)
    print(OUT, height)
