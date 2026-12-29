/* global __dirname */
// El mapa de un lugar y la hora (Parco, 5 dic 2026): los minutos estimados, qué enseña el
// mapita de la ficha, qué dice la barra del mapa en grande y el reloj de 12 horas.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
const cache = new Map();
function load(relative, mocks = {}) {
  const filename = path.resolve(root, relative);
  if (!Object.keys(mocks).length && cache.has(filename)) return cache.get(filename);
  const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  if (!Object.keys(mocks).length) cache.set(filename, module.exports);
  new Function('require', 'module', 'exports', output)((id) => {
    if (Object.hasOwn(mocks, id)) return mocks[id];
    if (id.startsWith('./')) return load(path.join(path.dirname(relative), `${id}.ts`));
    return {};
  }, module, module.exports);
  return module.exports;
}

const N = ' ';
const horario = load('lib/horario.ts');
const puntos = load('lib/puntos.ts');
const placeMap = load('lib/place-map.ts');

test('hours read on a 24-hour clock, and the hours of a day never split (Parco, 18 dic 2026)', () => {
  assert.equal(horario.hourLabel(13 * 60), '13:00');
  assert.equal(horario.hourLabel(8 * 60 + 30), '8:30');
  assert.equal(horario.hourLabel(0), '0:00');
  assert.equal(horario.hourLabel(12 * 60), '12:00');
  assert.equal(horario.hourLabel(24 * 60 + 60), '1:00', 'past midnight wraps');
  assert.equal(horario.atHour(13 * 60), 'a las 13:00');
  assert.equal(horario.atHour(60), 'a la 1:00');
  assert.equal(horario.atHour(13 * 60 + 30), 'a las 13:30');
  assert.equal(horario.atHour(22 * 60), 'a las 22:00');
  assert.equal(horario.untilHour(13 * 60), 'hasta las 13:00');
  assert.equal(horario.formatHHMM12('19:00'), '19:00');
  assert.equal(horario.formatHHMM12('bad'), '');
  assert.equal(horario.hoursRange('13:00', '23:00'), `13:00${N}–${N}23:00`);
  assert.equal(horario.hoursRange('13:00', null), '');
  assert.equal(horario.hourSpan(13, 15), 'de 13:00 a 15:00');
  assert.equal(horario.hourSpan(11, 13), 'de 11:00 a 13:00');
  for (const minute of [0, 9 * 60, 13 * 60 + 30, 23 * 60 + 59]) assert.doesNotMatch(horario.hourLabel(minute), /am|pm/);
});

test('the next opening says today, tomorrow or the weekday', () => {
  const week = horario.crearHorarioBase('13:00', '23:00');
  assert.equal(horario.proximaAperturaTexto(week, { dia: 3, minutos: 9 * 60 }), 'Hoy abre 13:00');
  assert.equal(horario.proximaAperturaTexto(week, { dia: 3, minutos: 23 * 60 + 30 }), 'Mañana abre 13:00');
  week[4] = { dia: 4, cerrado: true, abre: null, cierra: null };
  assert.equal(horario.proximaAperturaTexto(week, { dia: 3, minutos: 23 * 60 + 30 }), 'Vie abre 13:00');
  assert.equal(horario.proximaAperturaTexto(null), null);
});

test('the mapita opens the maps app with the route, and the maps app picks how you go', () => {
  const directions = load('lib/directions.ts', {
    'expo-haptics': { impactAsync: async () => {}, ImpactFeedbackStyle: { Light: 'light' } },
    'react-native': { Platform: { OS: 'ios' }, Linking: {}, Alert: {} },
    './typography': { noWidow: (text) => text, headline: (text) => text },
  });
  const point = { latitude: 19.39, longitude: -99.17 };
  assert.equal(directions.placeUrl(point, 'ios'), 'maps://maps.apple.com/?daddr=19.39,-99.17');
  assert.equal(directions.placeUrl(point, 'android'), 'https://www.google.com/maps/dir/?api=1&destination=19.39,-99.17');
});

const base = {
  id: 'p1', name: 'Cocina Doña Mary', area: 'Nápoles', address: 'Pensilvania 112, Nápoles', categories: ['Fondita'], price: '$', menu: [], rating: 'Nuevo',
  latitude: 19.39, longitude: -99.17, weeklyHours: horario.crearHorarioBase('08:00', '17:00'),
};
const tianguis = {
  ...base, id: 'p2', name: 'Tacos Don Beto', modalidad: 'itinerante', latitude: 0, longitude: 0,
  puntos: [
    { id: 'pensil', nombre: 'Tianguis de la Pensil', direccion: 'Lago Ginebra esquina Lago Iseo', latitude: 19.45, longitude: -99.18, dias: [3] },
    { id: 'tacuba', nombre: 'Tianguis de Tacuba', direccion: 'Calzada México-Tacuba', latitude: 19.46, longitude: -99.19, dias: [4] },
    { id: 'portales', nombre: 'Portales', latitude: 19.37, longitude: -99.15, dias: [6, 0] },
  ],
};

test('a place shows its drop; a tianguis, only where it is today or next', () => {
  const marks = placeMap.placeMarks(base, 3);
  assert.deepEqual(marks.map((mark) => [mark.kind, mark.main]), [['place', true]]);
  assert.equal(placeMap.mainMark(base, marks, 3).key, 'main');
  assert.deepEqual(placeMap.placeMarks({ ...base, modalidad: 'domicilio' }, 3), [], 'delivery only: never on a map');

  const spots = placeMap.placeMarks(tianguis, 3);
  assert.deepEqual(spots.map((mark) => [mark.key, mark.today, mark.days]), [['pensil', true, 'mié'], ['tacuba', false, 'jue'], ['portales', false, 'sáb y dom']]);
  assert.equal(placeMap.mainMark(tianguis, spots, 3).key, 'pensil');
  const thursday = placeMap.placeMarks(tianguis, 5);
  assert.equal(placeMap.mainMark(tianguis, thursday, 5).key, 'portales', 'Friday: the next day it sells');
  assert.equal(placeMap.spotWhen(tianguis, thursday.find((mark) => mark.key === 'portales'), 5), 'Mañana: Portales');
  assert.equal(placeMap.spotWhen(tianguis, spots.find((mark) => mark.key === 'tacuba'), 3), 'Mañana: Tianguis de Tacuba');
  assert.equal(placeMap.spotWhen(tianguis, spots.find((mark) => mark.key === 'pensil'), 3), null);
  assert.equal(puntos.spotDays({ id: 'x', nombre: 'x', latitude: 1, longitude: 1, dias: [1, 3, 5] }), 'lun, mié y vie');
});

test('the mapita: you and the place when you are near; only the place when you are far', () => {
  const near = { latitude: 19.3945, longitude: -99.17 }; // unos 500 m
  const far = { latitude: 19.48, longitude: -99.17 }; // unos 10 km
  const mark = placeMap.mainMark(base, placeMap.placeMarks(base, 3), 3);
  assert.equal(placeMap.miniMapPoints(near, mark).length, 2, 'near: you and the place');
  assert.equal(placeMap.miniMapPoints(far, mark).length, 1, 'far: only the place');
});

test('pulling a chained ficha down closes every ficha opened in a row, «‹» still goes back one', () => {
  const { fichasOnTop } = load('lib/ficha-chain.ts');
  const ficha = { name: 'patio/[id]' };
  assert.equal(fichasOnTop([{ name: '(tabs)' }, ficha, ficha, ficha]), 3);
  assert.equal(fichasOnTop([{ name: '(tabs)' }, ficha, { name: 'foodie/[id]' }, ficha]), 1, 'a profile in between stays');
  assert.equal(fichasOnTop([{ name: '(tabs)' }]), 0);
  assert.equal(fichasOnTop(undefined), 0);
  const screen = fs.readFileSync(path.join(root, 'app/patio/[id].tsx'), 'utf8');
  assert.match(screen, /StackActions\.pop\(count\)/);
  assert.match(screen, /closeChain\(\);/);
});
