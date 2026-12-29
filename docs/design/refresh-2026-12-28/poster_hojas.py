#!/usr/bin/env python3
"""28 dic 2026 · El menú largo de Fondita Dev partido en hojas de 9:16 (360 × 640, 1080 × 1920 en la imagen), con los pesos de la
opción B. Parco: «si mide 7,000 px… en HD no funciona en lo más mínimo; habría que resolver ahí los menús largos».
WhatsApp en calidad normal deja el lado largo en 1,600 px: una hoja de 1920 llega a 900 × 1600 y se lee; la imagen de 7,000, a 247.
Las hojas se arman en el navegador: cada sección entra entera si cabe y, si no, se parte por platillos y repite su título.
Uso: python3 poster_hojas.py"""
import importlib.util
import re
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('pl', HERE / 'poster_largo.py'); pl = importlib.util.module_from_spec(spec); spec.loader.exec_module(pl)
po = pl.po
OUT = po.ROOT / 'docs/design/poster-hojas-2026-12-28.png'
PRICE = f'font:400 15px/20px NM;color:{po.INK};font-variant-numeric:tabular-nums'
SEC = f'font:600 13px/18px NMS;color:{po.INK}'


def block(name, price, dishes, carta=False):
    head = (f'<div class="hd" style="display:flex;gap:8px;align-items:baseline;margin-bottom:4px"><div style="flex:1;{SEC}">{name}</div>'
            + (f'<div style="{PRICE}">${price}</div>' if price else '') + '</div>')
    rows = ''.join(pl.row(d, x, v, PRICE).replace('<div style="display:flex', '<div class="r" style="display:flex', 1) for d, x, v in dishes)
    lead = f'<div class="ch" style="{SEC};margin-bottom:4px">La carta</div>' if carta else ''
    return f'<div class="blk{" carta" if carta else ""}">{lead}{head}{rows}</div>'


def main():
    blocks = block('Precios', '', [(n, '', p) for n, p in pl.PRICES])
    blocks += ''.join(block(*s) for s in pl.MENU)
    blocks += ''.join(block(*s, carta=k == 0) for k, s in enumerate(pl.CARTA))
    first, rest = pl.PRICES[0]
    page = (f'<div class="pg"><div class="top"><div class="date">Lunes, 28 de diciembre</div><div class="nm"></div><div class="mp"></div></div>'
            f'<div class="card"><div class="inner"></div></div><div class="foot"><img src="file://{po.LOGO}"><div class="bio"></div><div class="num"></div></div></div>')
    css = (f'@font-face{{font-family:ED;src:url("file://{po.FP / "EditorialNew-Regular.ttf"}")}}@font-face{{font-family:NM;src:url("file://{po.FP / "NeueMontreal-Regular.otf"}")}}'
           f'@font-face{{font-family:NMS;src:url("file://{po.FP / "NeueMontreal-Semibold.otf"}")}}'
           '*{margin:0;padding:0;box-sizing:border-box}body{background:#E8E6E1;padding:48px;width:max-content;-webkit-font-smoothing:antialiased;font-kerning:normal;font-family:NM}'
           '#pages{display:flex;gap:32px;align-items:flex-start}'
           '.pg{width:360px;height:640px;background:#F8F8F5;display:flex;flex-direction:column;padding:72px 0 56px;box-shadow:0 12px 28px rgba(0,0,0,.16)}'
           f'.top{{padding:0 28px 12px}}.date{{font:600 13px/18px NMS;color:{po.ORANGE};margin-bottom:4px}}.nm{{font:400 32px/40px ED;color:{po.INK}}}'
           f'.cont .nm{{font:400 21px/27px ED}}.mp{{display:flex;justify-content:space-between;align-items:baseline;margin-top:8px}}'
           '.card{flex:1 1 auto;min-height:0;overflow:hidden;margin:0 16px;padding:12px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)}'
           '.last .card{flex:0 0 auto}.inner>.blk+.blk{margin-top:16px}.carta .ch{border-top:1px solid rgba(0,0,0,.12);padding-top:16px;margin-top:0}'
           '.inner>.blk+.blk.carta{margin-top:16px}.inner>.blk.carta:first-child .ch{border-top:0;padding-top:0}'
           '.foot{margin-top:auto;padding:12px 28px 0;display:flex;align-items:center;justify-content:space-between}.foot img{height:14px}'
           f'.bio{{font:400 12px/16px NM;color:{po.MUTE}}}.num{{font:400 12px/16px NM;color:{po.MUTE};font-variant-numeric:tabular-nums}}')
    js = r"""
window.onload = () => document.fonts.ready.then(() => {
  const tpl = document.getElementById('tpl').innerHTML, out = document.getElementById('pages');
  const pending = [...document.querySelectorAll('#src > .blk')], pages = [];
  const over = (pg) => pg.inner.offsetHeight > pg.card.clientHeight - 24;
  const make = (first) => {
    const holder = document.createElement('div'); holder.innerHTML = tpl; const el = holder.firstChild; out.appendChild(el);
    el.querySelector('.nm').textContent = NAME;
    if (first) el.querySelector('.mp').innerHTML = MAIN; else el.classList.add('cont');
    return { el, card: el.querySelector('.card'), inner: el.querySelector('.inner'), num: el.querySelector('.num'), bio: el.querySelector('.bio') };
  };
  let guard = 0;
  while (pending.length && guard++ < 40) {
    const pg = make(!pages.length); pages.push(pg); let placed = 0;
    while (pending.length) {
      const blk = pending[0]; pg.inner.appendChild(blk);
      if (!over(pg)) { pending.shift(); placed++; continue; }
      pg.inner.removeChild(blk);
      const rows = [...blk.querySelectorAll('.r')], part = blk.cloneNode(false);
      [...blk.children].filter((c) => !c.classList.contains('r')).forEach((c) => part.appendChild(c.cloneNode(true)));
      pg.inner.appendChild(part); let moved = 0;
      for (const r of rows) { part.appendChild(r); if (over(pg)) { blk.insertBefore(r, blk.querySelector('.r')); break; } moved++; }
      // Ni un platillo solo al pie ni uno solo arriba de la hoja siguiente: con menos de dos de cada lado, la sección pasa entera.
      if (moved && (moved < 2 || rows.length - moved < 2)) {
        if (rows.length - moved === 1 && moved > 2) { const back = part.lastChild; blk.insertBefore(back, blk.querySelector('.r')); moved--; }
        else { [...part.querySelectorAll('.r')].reverse().forEach((r) => blk.insertBefore(r, blk.querySelector('.r'))); moved = 0; }
      }
      if (!moved) pg.inner.removeChild(part); else { placed++; blk.querySelector('.ch')?.remove(); blk.classList.remove('carta'); }
      if (!placed) { pg.inner.appendChild(pending.shift()); }
      break;
    }
  }
  pages.forEach((pg, k) => { pg.num.textContent = `${k + 1}/${pages.length}`; });
  const last = pages[pages.length - 1]; last.el.classList.add('last'); last.bio.textContent = BIO;
  document.body.dataset.n = pages.length; document.body.dataset.h = document.body.scrollHeight; document.body.dataset.w = document.body.scrollWidth;
});"""
    main_price = (f'<div style="font:400 15px/20px NM;color:{po.SOFT}">{first}</div>'
                  f'<div style="font:400 21px/26px NM;color:{po.INK};font-variant-numeric:tabular-nums">${rest}</div>')
    consts = f'const NAME = "Fondita Dev", MAIN = {main_price!r}, BIO = "Descubre qué comer cerca de ti.";'
    sub = po.nw('Cada hoja mide 1080 × 1920. En WhatsApp, en calidad normal, llega a 900 × 1600 y se lee; la imagen de 7,000 llegaba a 247 de ancho. '
                'En una historia o un estado llena la pantalla. Se mandan juntas; cada sección entra entera y, si no cabe, sigue en la hoja de al lado con su título.')
    html = (f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{css}</style></head><body>'
            f'<div style="font:600 32px/39px NMS">El menú largo en hojas de 9:16: Fondita Dev</div>'
            f'<div style="font:400 17px/24px NM;color:#4A4843;margin:8px 0 28px;max-width:1100px">{sub}</div>'
            f'<div id="pages"></div><div id="src" style="position:absolute;left:-9999px;width:304px">{blocks}</div>'
            f'<template id="tpl">{page}</template><script>{consts}{js}</script></body></html>')
    out = po.WORK / 'poster-hojas.html'
    out.write_text(html)
    dom = subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--dump-dom', '--virtual-time-budget=6000',
                          '--window-size=1600,1000', f'file://{out}'], capture_output=True, text=True).stdout
    n, h, w = (int(re.search(rf'data-{k}="(\d+)"', dom).group(1)) for k in 'nhw')
    subprocess.run([po.CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=2',
                    f'--screenshot={OUT}', f'--window-size={w},{h}', '--virtual-time-budget=6000', f'file://{out}'], check=True, capture_output=True)
    print(n, 'hojas ·', w, '×', h, '→', OUT)


if __name__ == '__main__':
    main()
