(() => {
  const V = '__V__';
  const dark = localStorage.getItem('@lafondita_dark_mode') === 'true';
  const rect = (el) => el.getBoundingClientRect();
  const same = (a, b) => Math.abs(a.left - b.left) < 1.5 && Math.abs(a.top - b.top) < 1.5 && Math.abs(a.width - b.width) < 1.5 && Math.abs(a.height - b.height) < 1.5;
  const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
  const all = [...document.querySelectorAll('div,span,a,button')];
  const log = { mapa: 0, vidrio: 0, boton: 0, caja: 0, brillo: 0 };

  // El mapa del navegador es una caja gris: se pinta liso, igual en las tres columnas.
  for (const el of all) {
    const r = rect(el); const c = rgb(getComputedStyle(el).backgroundColor);
    if (r.width >= 390 && r.height >= 600 && c[0] === 217 && c[1] === 214 && c[2] === 207) {
      el.dataset.mapa = '1'; el.style.backgroundColor = dark ? '#1A1C20' : '#ECEAE4';
      const st = dark ? 'rgba(255,255,255,.075)' : 'rgba(255,255,255,.95)'; const av = dark ? 'rgba(255,255,255,.14)' : '#FFFFFF';
      const park = dark ? 'rgba(84,128,96,.28)' : 'rgba(150,196,140,.45)'; const water = dark ? 'rgba(70,110,160,.25)' : 'rgba(150,190,230,.55)';
      el.style.backgroundImage = [
        `linear-gradient(28deg, transparent 47%, ${av} 47% 49.2%, transparent 49.2%)`,
        `linear-gradient(118deg, transparent 61%, ${av} 61% 63%, transparent 63%)`,
        `radial-gradient(70px 54px at 72% 34%, ${park} 0 98%, transparent 100%)`,
        `radial-gradient(90px 40px at 18% 78%, ${water} 0 98%, transparent 100%)`,
        `repeating-linear-gradient(28deg, transparent 0 34px, ${st} 34px 37px)`,
        `repeating-linear-gradient(118deg, transparent 0 46px, ${st} 46px 49px)`].join(',');
      log.mapa++;
      for (const dot of el.querySelectorAll('div')) {
        const d = rect(dot); const dc = rgb(getComputedStyle(dot).backgroundColor);
        if (d.width < 24 && dc.length >= 3 && dc[0] > 200 && dc[1] > 200) dot.style.backgroundColor = dark ? 'rgba(248,248,245,.55)' : '#FFFFFF';
      }
    }
  }
  if (V === 'HOY') return JSON.stringify(log);

  const RIM = 'inset 1px 1px 1px -1px rgba(255,255,255,.55), inset -1px -1px 1px -1px rgba(255,255,255,.42)';
  const RIM_PHOTO = 'inset 1px 1px 1px -1px rgba(255,255,255,.95), inset -1px -1px 1px -1px rgba(255,255,255,.6)';
  const RIM_SOFT = 'inset 1px 1px 1px -1px rgba(255,255,255,.32), inset -1px -1px 1px -1px rgba(255,255,255,.18)';
  const LIFT = '0 1px 2px rgba(8,12,18,.08), 0 10px 28px -16px rgba(8,12,18,.28)';
  const SHEEN = 'linear-gradient(180deg, rgba(255,255,255,.20), rgba(255,255,255,0) 55%)';

  // 1. Lo que flota: el filo de vidrio en vez del contorno plano, y el desenfoque más hondo.
  for (const blur of all) {
    const s = getComputedStyle(blur);
    if (!s.backdropFilter || s.backdropFilter === 'none') continue;
    const box = blur.parentElement; if (!box) continue;
    const br = rect(box); const onPhoto = rgb(s.backgroundColor)[0] > 240;
    blur.style.backdropFilter = onPhoto ? 'blur(14px) saturate(1.5)' : 'blur(24px) saturate(1.5)';
    blur.style.webkitBackdropFilter = blur.style.backdropFilter;
    for (const sib of box.parentElement ? [...box.parentElement.querySelectorAll('div')] : []) {
      const ss = getComputedStyle(sib);
      if (parseFloat(ss.borderTopWidth) >= 0.5 && rgb(ss.backgroundColor)[3] === 0 && same(rect(sib), br)) {
        blur.style.borderRadius = ss.borderTopLeftRadius; blur.style.overflow = 'hidden';
        sib.style.borderColor = 'transparent';
        sib.style.boxShadow = onPhoto ? RIM_PHOTO : dark ? RIM : RIM + ', inset 0 0 0 0.5px rgba(8,12,18,.10)';
      }
    }
    if (!dark && !onPhoto) box.style.boxShadow = LIFT;
    log.vidrio++;
  }

  // 2. La acción que destaca: luz en la orilla y un brillo arriba (B: además, encendido).
  for (const el of all) {
    const s = getComputedStyle(el); const c = rgb(s.backgroundColor); const r = rect(el);
    const accent = c.length >= 3 && (c[3] === undefined || c[3] === 1) && ((c[0] === 255 && c[1] === 106 && c[2] === 61) || (c[0] === 242 && c[1] === 97 && c[2] === 47));
    if (!accent || r.height < 30 || parseFloat(s.borderTopLeftRadius) < 6) continue;
    el.style.backgroundImage = V === 'B' ? 'linear-gradient(180deg, rgba(255,255,255,.26), rgba(255,255,255,0) 60%)' : SHEEN;
    el.style.boxShadow = V === 'B'
      ? `${RIM}, inset 0 0 16px rgba(255,190,150,.45), 0 8px 22px -10px ${dark ? 'rgba(255,106,61,.75)' : 'rgba(242,97,47,.6)'}`
      : RIM;
    log.boton++;
  }
  if (V === 'A') return JSON.stringify(log);

  // 3. B · Las cajas sin contorno: un velo de luz (mirra) en oscuro, papel con sombra suave (askstudio) en claro.
  const surface = dark ? [27, 28, 32] : [255, 255, 255];
  for (const el of all) {
    const s = getComputedStyle(el); const c = rgb(s.backgroundColor); const r = rect(el);
    if (r.width < 200 || Math.round(parseFloat(s.borderTopLeftRadius)) !== 18) continue;
    if (!(c[0] === surface[0] && c[1] === surface[1] && c[2] === surface[2] && (c[3] === undefined || c[3] === 1))) continue;
    if (dark) {
      el.style.backgroundColor = 'rgba(255,255,255,.045)';
      el.style.backgroundImage = 'radial-gradient(120% 90% at 0% 0%, rgba(255,255,255,.07), rgba(255,255,255,0) 55%)';
    } else {
      el.style.boxShadow = '0 1px 2px rgba(8,12,18,.05), 0 12px 30px -18px rgba(8,12,18,.22)';
    }
    for (const sib of el.parentElement ? [...el.parentElement.querySelectorAll('div')] : []) {
      const ss = getComputedStyle(sib);
      if (parseFloat(ss.borderTopWidth) >= 0.5 && rgb(ss.backgroundColor)[3] === 0 && same(rect(sib), r)) {
        sib.style.borderColor = 'transparent'; if (dark) sib.style.boxShadow = RIM_SOFT;
      }
    }
    log.caja++;
  }

  // 4. B · Un brillo naranja arriba, solo donde no hay foto ni mapa.
  const top = document.elementsFromPoint(60, 140);
  const photo = top.some((e) => e.tagName === 'IMG' || getComputedStyle(e).backgroundImage.includes('url('));
  if (dark && !photo && !log.mapa && !document.querySelector('[data-mapa]') && !document.getElementById('patio-brillo')) {
    const glow = document.createElement('div'); glow.id = 'patio-brillo';
    glow.style.cssText = 'position:fixed;left:-140px;top:-160px;width:560px;height:440px;pointer-events:none;z-index:9999;'
      + `background:radial-gradient(closest-side, ${dark ? 'rgba(255,106,61,.16)' : 'rgba(242,97,47,.10)'}, rgba(255,106,61,0));`
      + (dark ? 'mix-blend-mode:screen' : 'mix-blend-mode:multiply');
    document.body.appendChild(glow); log.brillo++;
  }
  return JSON.stringify(log);
})()
