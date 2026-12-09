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
const travel = load('lib/travel.ts');
const puntos = load('lib/puntos.ts');
const placeMap = load('lib/place-map.ts');

test('hours read on a 12-hour clock, and the number never leaves its am/pm', () => {
  assert.equal(horario.hourLabel(13 * 60), `1${N}pm`);
  assert.equal(horario.hourLabel(8 * 60 + 30), `8:30${N}am`);
  assert.equal(horario.hourLabel(0), `12${N}am`);
  assert.equal(horario.hourLabel(12 * 60), `12${N}pm`);
  assert.equal(horario.hourLabel(24 * 60 + 60), `1${N}am`, 'past midnight wraps');
  assert.equal(horario.atHour(13 * 60), `a la 1${N}pm`);
  assert.equal(horario.atHour(13 * 60 + 30), `a la 1:30${N}pm`);
  assert.equal(horario.atHour(22 * 60), `a las 10${N}pm`);
  assert.equal(horario.untilHour(13 * 60), `hasta la 1${N}pm`);
  assert.equal(horario.formatHHMM12('19:00'), `7${N}pm`);
  assert.equal(horario.formatHHMM12('bad'), '');
  assert.equal(horario.hoursRange('13:00', '23:00'), `1${N}pm${N}–${N}11${N}pm`);
  assert.equal(horario.hoursRange('13:00', null), '');
  assert.equal(horario.hourSpan(13, 15), `de 1 a 3${N}pm`);
  assert.equal(horario.hourSpan(11, 13), `de 11${N}am a 1${N}pm`);
});

test('the next opening says today, tomorrow or the weekday', () => {
  const week = horario.crearHorarioBase('13:00', '23:00');
  assert.equal(horario.proximaAperturaTexto(week, { dia: 3, minutos: 9 * 60 }), `Hoy abre a la 1${N}pm`);
  assert.equal(horario.proximaAperturaTexto(week, { dia: 3, minutos: 23 * 60 + 30 }), `Mañana abre a la 1${N}pm`);
  week[4] = { dia: 4, cerrado: true, abre: null, cierra: null };
  assert.equal(horario.proximaAperturaTexto(week, { dia: 3, minutos: 23 * 60 + 30 }), `Vie abre a la 1${N}pm`);
  assert.equal(horario.proximaAperturaTexto(null), null);
});

test('minutes are estimated from the distance: on foot up to 2 km, by car beyond', () => {
  assert.equal(travel.travelMinutes(0.65, 'walk'), 11);
  assert.equal(travel.travelMinutes(9.4, 'car'), 37);
  assert.equal(travel.travelMinutes(0.01, 'walk'), 1, 'never zero minutes');
  assert.equal(travel.preferredMode(2), 'walk');
  assert.equal(travel.preferredMode(2.1), 'car');
  assert.equal(travel.travelLine(0.65), `11${N}min a pie · 650${N}m`);
  assert.equal(travel.travelLine(9.4), `37${N}min en auto · 9.4${N}km`);
  assert.equal(travel.travelLine(null), null);
  assert.equal(travel.minutesLabel(65), `1${N}h 5${N}min`);
  assert.equal(travel.minutesLabel(120), `2${N}h`);
  assert.equal(travel.minutesSpoken(65), '1 hora y 5 minutos');
  assert.equal(travel.minutesSpoken(1), '1 minuto');
});

test('the maps app opens with the route on foot or by car', () => {
  const directions = load('lib/directions.ts', {
    'expo-haptics': { impactAsync: async () => {}, ImpactFeedbackStyle: { Light: 'light' } },
    'react-native': { Platform: { OS: 'ios' }, Linking: {}, Alert: {} },
    './typography': { noWidow: (text) => text },
  });
  const point = { latitude: 19.39, longitude: -99.17 };
  assert.equal(directions.directionsUrl(point, 'walk', 'ios'), 'maps://maps.apple.com/?daddr=19.39,-99.17&dirflg=w');
  assert.equal(directions.directionsUrl(point, 'car', 'android'), 'google.navigation:q=19.39,-99.17&mode=d');
  assert.equal(directions.directionsUrl(point, 'walk', 'web'), 'https://www.google.com/maps/dir/?api=1&destination=19.39,-99.17&travelmode=walking');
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

test('above the address: minutes when you are near; when and where when it is not there today', () => {
  const near = { latitude: 19.3945, longitude: -99.17 }; // unos 500 m
  const far = { latitude: 19.48, longitude: -99.17 }; // unos 10 km
  const mark = placeMap.mainMark(base, placeMap.placeMarks(base, 3), 3);
  assert.match(placeMap.arrivalLine(base, near, mark, 3), /^\d+ min a pie · 500 m$/);
  assert.match(placeMap.arrivalLine(base, far, mark, 3), /^\d+\u00A0min en auto · \d+(\.\d)?\u00A0km$/);
  assert.equal(placeMap.arrivalLine(base, null, mark, 3), null, 'without your location, only the address');
  assert.equal(placeMap.miniMapPoints(near, mark).length, 2, 'near: you and the place');
  assert.equal(placeMap.miniMapPoints(far, mark).length, 1, 'far: only the place');
  const tacuba = placeMap.placeMarks(tianguis, 3).find((item) => item.key === 'tacuba');
  assert.equal(placeMap.arrivalLine(tianguis, near, tacuba, 3), 'Mañana: Tianguis de Tacuba');
});

test('the big map bar says how it is today and where the tianguis is', () => {
  const wednesdayNoon = new Date('2026-12-02T19:00:00Z'); // 1 pm en la Ciudad de México
  const mark = placeMap.mainMark(base, placeMap.placeMarks(base, 3), 3);
  assert.match(placeMap.markMeta(base, mark, wednesdayNoon), new RegExp(`^Abierto · cierra a las 5${N}pm`));
  const night = new Date('2026-12-03T04:00:00Z'); // 10 pm
  assert.equal(placeMap.markMeta(base, mark, night).split(' · ').slice(0, 2).join(' · '), `Cerrado · mañana abre a las 8${N}am`);
  const spots = placeMap.placeMarks(tianguis, 3);
  assert.equal(placeMap.markMeta(tianguis, spots[0], wednesdayNoon), `Hoy: Tianguis de la Pensil · hasta las 5${N}pm`);
  assert.equal(placeMap.markMeta(tianguis, spots[1], wednesdayNoon), 'Mañana: Tianguis de Tacuba');
  const branch = { key: 'b', kind: 'place', latitude: 1, longitude: 1, title: 'Sucursal Roma', detail: 'Álvaro Obregón 12' };
  assert.equal(placeMap.markMeta(base, branch, wednesdayNoon), 'Sucursal Roma · Álvaro Obregón 12');
});
