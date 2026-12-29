/* global __dirname */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
function load(relative) {
  const filename = path.resolve(root, relative);
  const module = { exports: {} };
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  new Function('require', 'module', 'exports', output)(
    (id) => load(path.resolve(path.dirname(filename), `${id}.ts`)), module, module.exports,
  );
  return module.exports;
}
const { MIN_REVIEWS_FOR_RATING, showsRating, getPatioCardInfo, patioCardPrice, patioCardOpenState, patioCardAccessibilityLabel } = load('lib/patio-card-info.ts');
const { crearHorarioBase } = load('lib/horario.ts');

function patio(overrides = {}) {
  return {
    name: 'Patio del barrio', categories: ['Fondita'], area: 'Centro',
    price: '$', menu: [], weeklyHours: null, rating: 'Nuevo', ...overrides,
  };
}

test('a grouped card speaks the full identity, availability and independent ratings without missing-data clutter', () => {
  const name = 'Un lugar con un nombre que supera ampliamente las dos líneas de una tarjeta';
  const label = patioCardAccessibilityLabel(patio({ name, rating: '4.7', ratingCount: 12 }), { personalRating: 3, distanceLabel: '450 m' });
  assert.match(label, new RegExp(name));
  assert.match(label, /Sin horario/);
  assert.match(label, /Calificación pública, 4.7 de 5, 12 reseñas/);
  assert.match(label, /Tu calificación, 3.0 de 5/);
  assert.match(label, /Distancia, 450 m/);
  const unknown = patioCardAccessibilityLabel(patio({ area: '', categories: ['Elotes'] }));
  assert.doesNotMatch(unknown, /Elotes|CDMX|Distancia|calificación propia|Menú/);
});

test('every card has a price slot; incomplete and textual amounts do not invent a range', () => {
  for (const price of ['', '$', '$$', 'Consultar', 'Desde $80', '$0']) {
    assert.equal(patioCardPrice(patio({ price })).source, 'missing');
    assert.equal(patioCardPrice(patio({ price })).label, 'Sin precio');
  }
});

// El precio en dos tiempos (Parco, 5 dic 2026): desde el primer día lo que el negocio
// publicó («Menú $85» o el rango de su menú sin bebidas ni extremos: un agua y una
// parrillada para cuatro no dicen lo que cuesta comer ahí, auditoría 2026-11-08); con 5
// reseñas que dicen cuánto gastaron, «$100–200 por persona».
const N = ' ';
test('the menu price (comida corrida) is the place price, said as the menu', () => {
  const menu = [
    { section: 'Comida corrida', price: '$95', items: [{ name: 'Sopa' }, { name: 'Guisado' }] },
    { section: 'Bebidas', items: [{ name: 'Agua', price: '$20' }] },
  ];
  assert.deepEqual(patioCardPrice(patio({ price: '$150–$1,250', menu })), {
    label: `Menú${N}$95`, short: `Menú${N}$95`, source: 'menu-day', value: 95, accessibilityLabel: 'Precio del menú, 95 pesos',
  });
  const forms = patioCardPrice(patio({ menuPrices: [{ label: 'Completo', price: '$95' }, { label: 'Solo guisado', price: '$70' }] }));
  assert.equal(forms.label, `Menú${N}$95`, 'the main way to pay it');
});

test('without a menu price the card shows the menu range, without drinks nor extremes', () => {
  const menu = [
    { section: 'Tacos', items: [{ name: 'Frijol', price: '$12' }, { name: 'Pastor', price: '$24' }, { name: 'Suadero', price: '$26' }, { name: 'Bistec', price: '$38' }] },
    { section: 'Para compartir', items: [{ name: 'Parrillada para cuatro', price: '$420' }] },
    { section: 'BEBIDAS', items: [{ name: 'Refresco', price: '$25' }, { name: 'Agua', price: '$20' }] },
    { section: 'Especiales', items: [{ name: 'Especial', price: 'Desde $10' }, { name: 'Sabores', price: '$20 / $30' }] },
  ];
  assert.deepEqual(patioCardPrice(patio({ menu })), {
    label: '$24–38', short: '$24–38', source: 'menu', value: 26,
    accessibilityLabel: 'En el menú, de 24 a 38 pesos',
  });
  // Con menos de 5 precios no se quita nada: todos son del menú.
  const two = [{ section: 'Comida', items: [{ name: 'Mole', price: '$90' }, { name: 'Agua', price: '$25.50' }] }];
  assert.equal(patioCardPrice(patio({ menu: two })).label, '$25.5–90');
  assert.equal(patioCardPrice(patio({ menu: [{ section: 'Comida', items: [{ name: 'Mole', price: '$90' }] }] })).accessibilityLabel, 'En el menú, 90 pesos');
  // Veinte precios: se van dos de cada lado.
  const many = [{ section: 'Carta', items: Array.from({ length: 20 }, (_, index) => ({ name: 'Platillo ' + index, price: '$' + (index + 1) * 10 })) }];
  assert.equal(patioCardPrice(patio({ menu: many })).label, '$30–180');
});

test('drinks count when they are most of the menu, as in a café', () => {
  const menu = [
    { section: 'Bebidas calientes', items: [{ name: 'Americano', price: '$45' }, { name: 'Latte', price: '$55' }, { name: 'Moka', price: '$60' }] },
    { section: 'Pan', items: [{ name: 'Concha', price: '$25' }] },
  ];
  assert.equal(patioCardPrice(patio({ menu })).label, '$25–60');
});

test('several section prices are per-section prices, not a menu price', () => {
  const menu = [
    { section: 'Desayunos', price: '$75', items: [{ name: 'Chilaquiles' }] },
    { section: 'Comida', price: '$95', items: [{ name: 'Guisado' }] },
    { section: 'Cena', price: '$120', items: [{ name: 'Tacos' }] },
  ];
  assert.equal(patioCardPrice(patio({ menu })).source, 'menu');
  assert.equal(patioCardPrice(patio({ menu })).label, '$75–120');
  assert.equal(patioCardPrice(patio({ menu })).value, 95);
});

test('a published price is the fallback when the menu has no amounts', () => {
  assert.equal(patioCardPrice(patio({ price: '$100–$120' })).label, '$100–120');
  assert.equal(patioCardPrice(patio({ price: '$100–$120' })).value, 110);
  assert.equal(patioCardPrice(patio({ price: '$1,250.50 MXN' })).label, '$1,250.5');
  assert.equal(patioCardPrice(patio({ price: '$95', menu: [{ section: 'Carta', items: [{ name: 'Mole' }] }] })).label, '$95');
});

test('with 5 reviews that say what they spent, the place says it per person', () => {
  const { placeSpend, spendLabel } = load('lib/spend.ts');
  const menu = [{ section: 'Comida corrida', price: '$95', items: [{ name: 'Sopa' }] }];
  assert.equal(placeSpend([1, 2, 1, 0]), null, 'four reports say nothing');
  assert.deepEqual(placeSpend([1, 3, 1, 0]), { bucket: 2, reports: 5 });
  assert.deepEqual(placeSpend([0, 3, 3, 1]), { bucket: 2, reports: 7 }, 'a tie takes the cheaper one');
  const price = patioCardPrice(patio({ menu, spend: { bucket: 2, reports: 12 } }));
  assert.equal(price.source, 'spend');
  assert.equal(price.label, '$100–200 por' + N + 'persona');
  assert.equal(price.short, '$100–200');
  assert.equal(price.accessibilityLabel, 'De 100 a 200 pesos por persona, según 12 reseñas');
  assert.equal(spendLabel(1), 'Hasta' + N + '$100 por' + N + 'persona');
  assert.equal(spendLabel(4), 'Más' + N + 'de' + N + '$400 por' + N + 'persona');
  assert.equal(patioCardPrice(patio({ menu, spend: { bucket: 3, reports: 4 } })).source, 'menu-day', 'under five, the menu still speaks');
});

test('a permanent menu and unknown publication state never become a claim of a menu today', () => {
  const withMenu = patio({ menu: [{ section: 'Carta', items: [{ name: 'Mole', price: '$90' }] }] });
  assert.equal(getPatioCardInfo(withMenu).menuLabel, 'Menú sin datos');
  assert.equal(getPatioCardInfo({ ...withMenu, hasTodayMenu: false }).menuLabel, 'Sin menú hoy');
  assert.equal(getPatioCardInfo({ ...withMenu, hasTodayMenu: true }).menuLabel, 'Menú de hoy');
});

test('public and personal ratings are independent, with honest placeholders for invalid data', () => {
  const info = getPatioCardInfo(patio({ rating: '4.7', ratingCount: 213 }), { personalRating: 2 });
  assert.equal(info.publicRating, '4.7 (213)');
  assert.equal(info.personalRating, 'Tu calificación: 2.0');
  assert.match(info.publicRatingAccessibilityLabel, /pública.*213 reseñas/);
  assert.equal(getPatioCardInfo(patio(), { personalRating: 0 }).personalRating, 'Tu calificación: —');
  assert.equal(getPatioCardInfo(patio({ rating: '6' })).publicRating, '—');
  assert.equal(getPatioCardInfo(patio()).distanceAccessibilityLabel, 'Distancia no disponible');
});

test('a place shows its rating from 3 reviews, always with the count; below that it shows and speaks none', () => {
  assert.equal(MIN_REVIEWS_FOR_RATING, 3);
  for (const ratingCount of [undefined, 0, 1, 2]) {
    assert.equal(showsRating(ratingCount), false);
    const place = patio({ rating: '5.0', ratingCount });
    const info = getPatioCardInfo(place, { personalRating: 4 });
    assert.equal(info.publicRatingValue, null);
    assert.equal(info.publicRating, '—');
    assert.equal(info.publicRatingAccessibilityLabel, '');
    assert.doesNotMatch(patioCardAccessibilityLabel(place, { personalRating: 4, includePersonalRating: true }), /alificaci|reseña/);
  }
  for (const [ratingCount, shown] of [[3, '4.6 (3)'], [120, '4.6 (120)']]) {
    assert.equal(showsRating(ratingCount), true);
    const info = getPatioCardInfo(patio({ rating: '4.6', ratingCount }));
    assert.equal(info.publicRatingValue, 4.6);
    assert.equal(info.publicRating, shown);
    assert.equal(info.publicRatingAccessibilityLabel, `Calificación pública, 4.6 de 5, ${ratingCount} reseñas`);
  }
});

test('a personal star never replaces the aggregate; large counts remain exact in accessibility', () => {
  const place = patio({ rating: '4.5', ratingCount: 12543 });
  const rated = getPatioCardInfo(place, { personalRating: 2 });
  assert.equal(rated.publicRating, '4.5 (12.5k)');
  assert.equal(rated.personalRatingValue, 2);
  assert.match(rated.publicRatingAccessibilityLabel, /12543 reseñas/);
  for (const personalRating of [undefined, null, 0, 6, NaN]) {
    const unrated = getPatioCardInfo(place, { personalRating });
    assert.equal(unrated.publicRating, rated.publicRating);
    assert.equal(unrated.personalRatingValue, null);
    assert.match(patioCardAccessibilityLabel(place, { personalRating, includePersonalRating: true }), /Sin calificación propia/);
  }
});

test('missing and incomplete schedules stay unknown; overnight and closed schedules stay distinct', () => {
  const early = new Date('2026-09-19T08:00:00Z'); // Saturday, 02:00 CDMX.
  assert.equal(patioCardOpenState(patio(), early), null);
  assert.equal(patioCardOpenState(patio({ weeklyHours: [] }), early), null);
  const overnight = crearHorarioBase('20:00', '03:00');
  assert.equal(patioCardOpenState(patio({ weeklyHours: overnight, soldOut: true }), early), true);
  assert.equal(patioCardOpenState(patio({ weeklyHours: overnight }), new Date('2026-09-19T16:00:00Z')), false);
  const incomplete = crearHorarioBase('08:00', '16:00');
  incomplete[6].abre = null;
  assert.equal(patioCardOpenState(patio({ weeklyHours: incomplete }), early), null);
});

test('closing-soon status follows the actual closing time, including overnight hours', () => {
  const overnight = patio({ weeklyHours: crearHorarioBase('20:00', '03:00') });
  assert.equal(getPatioCardInfo(overnight, { now: new Date('2026-09-19T08:29:00Z') }).closingSoon, false);
  const soon = getPatioCardInfo(overnight, { now: new Date('2026-09-19T08:30:00Z') });
  assert.equal(soon.closingSoon, true);
  assert.equal(soon.openLabel, 'Cierra pronto');
  assert.equal(getPatioCardInfo(overnight, { now: new Date('2026-09-19T09:00:00Z') }).closingSoon, false);
  assert.equal(getPatioCardInfo(patio()).closingSoon, false);
});

test('closing labels use published hours, including midnight, and omit unknown or closed places', () => {
  const day = patio({ weeklyHours: crearHorarioBase('08:00', '18:00') });
  const afternoon = new Date('2026-10-10T21:00:00Z'); // 15:00 CDMX.
  assert.equal(getPatioCardInfo(day, { now: afternoon }).closingLabel, 'Cierra 18:00');
  assert.match(patioCardAccessibilityLabel(day, { now: afternoon }), /Horario publicado, cierra a las 18:00/);
  assert.equal(getPatioCardInfo(day, { now: new Date('2026-10-11T01:00:00Z') }).closingLabel, null);
  assert.equal(getPatioCardInfo(patio(), { now: afternoon }).closingLabel, null);
  const overnight = patio({ weeklyHours: crearHorarioBase('20:00', '03:00') });
  assert.equal(getPatioCardInfo(overnight, { now: new Date('2026-10-11T08:00:00Z') }).closingLabel, 'Cierra 3:00');
  const allDay = patio({ weeklyHours: crearHorarioBase('00:00', '00:00') });
  assert.equal(getPatioCardInfo(allDay, { now: afternoon }).closingLabel, 'Abierto 24 h');
  const overlapping = crearHorarioBase('08:00', '18:00');
  overlapping[5] = { dia: 5, cerrado: false, abre: '12:00', cierra: '12:00' };
  assert.equal(getPatioCardInfo(patio({ weeklyHours: overlapping }), { now: new Date('2026-10-10T16:00:00Z') }).closingLabel, 'Cierra 18:00');
});


test('a row says the closing time only in its last two hours; VoiceOver always does', () => {
  const day = patio({ weeklyHours: crearHorarioBase('08:00', '18:00') });
  const at = (iso) => getPatioCardInfo(day, { now: new Date(iso) }).rowClosingLabel;
  assert.equal(at('2026-10-10T21:59:00Z'), null); // 15:59 CDMX
  assert.equal(at('2026-10-10T22:00:00Z'), 'Cierra 18:00');
  assert.equal(at('2026-10-10T23:50:00Z'), 'Cierra 18:00');
  assert.equal(at('2026-10-11T01:00:00Z'), null); // ya cerró
  assert.match(patioCardAccessibilityLabel(day, { now: new Date('2026-10-10T18:00:00Z') }), /cierra a las 18:00/);
  const late = patio({ weeklyHours: crearHorarioBase('20:00', '01:00') });
  assert.equal(getPatioCardInfo(late, { now: new Date('2026-10-11T05:30:00Z') }).rowClosingLabel, 'Cierra 1:00');
  const allDay = patio({ weeklyHours: crearHorarioBase('00:00', '00:00') });
  assert.equal(getPatioCardInfo(allDay, { now: new Date('2026-10-11T05:30:00Z') }).rowClosingLabel, null);
});

test('price and distance ordering keep missing data last and ties stable', () => {
  const { patioTypicalPrice, sortPatiosByMetric } = load('lib/patio-sort.ts');
  const { placeWhere } = load('lib/place-map.ts');
  const expensive = patio({ id: 'expensive', price: '$120–180' });
  // A $12 taco no longer makes a $420-platter place sort as the cheapest.
  const tacos = patio({ id: 'tacos', menu: [{ section: 'Tacos', items: [{ name: 'Frijol', price: '$12' }, { name: 'Pastor', price: '$95' }, { name: 'Parrillada', price: '$420' }] }] });
  const same = patio({ id: 'same', price: '$45' });
  const unknown = patio({ id: 'unknown' });
  const entries = [unknown, expensive, tacos, same];
  assert.equal(patioTypicalPrice(expensive), 150);
  assert.equal(patioTypicalPrice(tacos), 95);
  assert.equal(patioTypicalPrice(unknown), null);
  assert.deepEqual(sortPatiosByMetric(entries, patioTypicalPrice).map(x => x.id), ['same', 'tacos', 'expensive', 'unknown']);
  assert.deepEqual(entries.map(x => x.id), ['unknown', 'expensive', 'tacos', 'same']);
  const origin = { latitude: 19.4, longitude: -99.1 };
  const km = (here, at) => placeWhere(patio(at), here).km;
  assert.equal(km(null, origin), null);
  assert.equal(km(origin, { latitude: 0, longitude: 0 }), null);
  assert.equal(km(origin, { latitude: 91, longitude: -99 }), null);
  assert.equal(km(origin, origin), 0);
  const nearby = patio({ id: 'nearby', ...origin });
  const farther = patio({ id: 'farther', latitude: 19.5, longitude: -99.1 });
  const absent = patio({ id: 'absent', latitude: 0, longitude: 0 });
  assert.deepEqual(sortPatiosByMetric([absent, farther, nearby], x => placeWhere(x, origin).km).map(x => x.id), ['nearby', 'farther', 'absent']);
});

test('the row says what there is today, in every case', () => {
  const { patioTodayLine } = load('lib/patio-card-info.ts');
  const now = new Date('2026-11-28T13:05:00-06:00'); // sábado
  const dishes = (...names) => [{ section: 'Comida', items: names.map((name) => ({ name })) }];
  const line = (over) => patioTodayLine(patio(over), now);
  assert.deepEqual(line({ hasTodayMenu: true, menu: dishes('Sopa de fideo') }), { kind: 'menu', text: 'Sopa de fideo' });
  assert.deepEqual(line({ hasTodayMenu: true, menu: dishes('Sopa de fideo', 'Mole con pollo', 'Arroz', 'Agua', 'Flan') }), { kind: 'menu', text: 'Sopa de fideo, mole con pollo y 3 más' });
  assert.equal(line({ hasTodayMenu: true, menu: [...dishes('Sopa'), { section: 'CARTA', items: [{ name: 'Filete' }] }] }).text, 'Sopa');
  assert.deepEqual(line({ hasTodayMenu: true, menu: [{ section: 'Menú', price: '$90', items: [] }] }), { kind: 'menu', text: null });
  assert.deepEqual(line({ menu: dishes('Café de olla', 'Conchas', 'Chilaquiles') }), { kind: 'carta', text: 'Carta · café de olla, conchas y chilaquiles' });
  assert.deepEqual(line({}), { kind: 'none', text: 'Todavía no publica hoy' });
  const closed = crearHorarioBase().map((day) => ({ ...day, cerrado: true }));
  assert.deepEqual(line({ weeklyHours: closed, menu: dishes('Sopa') }), { kind: 'closed', text: 'Hoy no abre' });
  assert.equal(line({ weeklyHours: closed, hasTodayMenu: true, menu: dishes('Sopa') }).kind, 'menu', 'what was published today wins');
  const spoken = patioCardAccessibilityLabel(patio({ hasTodayMenu: true, menu: dishes('Sopa de fideo') }), { now });
  assert.match(spoken, /Sopa de fideo/);
  assert.doesNotMatch(patioCardAccessibilityLabel(patio(), { now, includeToday: false }), /no publica hoy/);
});
