const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');
function load(file, deps = {}) {
  const code = ts.transpileModule(fs.readFileSync(path.join(root, file), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  const req = (id) => {
    if (id in deps) return deps[id];
    if (id === './horario') return load('lib/horario.ts');
    if (id === './sha256') return load('lib/sha256.ts');
    throw new Error(`unexpected require ${id}`);
  };
  new Function('require', 'module', 'exports', code)(req, module, module.exports);
  return module.exports;
}
const visitsDeps = {
  '@react-native-async-storage/async-storage': { default: {} },
  'expo-modules-core': { requireOptionalNativeModule: () => null },
  'react-native': { Platform: { OS: 'ios' } },
};
const V = () => load('lib/visits.ts', visitsDeps);

// 2026-11-06 es viernes. 14:00 CDMX = 20:00 UTC.
const at = (hh, mm = 0, day = 6) => Date.UTC(2026, 10, day, hh + 6, mm);
const open9to18 = Array.from({ length: 7 }, (_, dia) => ({ dia, cerrado: false, abre: '09:00', cierra: '18:00' }));
const place = { id: '11111111-1111-4111-8111-111111111111', name: 'Tacos Juan', latitude: 19.4, longitude: -99.16, weeklyHours: open9to18 };

test('sha256 matches node crypto', () => {
  const { sha256Hex } = load('lib/sha256.ts');
  for (const text of ['', 'abc', 'Tacos Juan · ¿Qué te pareció?', 'x'.repeat(200)]) {
    assert.equal(sha256Hex(text), crypto.createHash('sha256').update(text, 'utf8').digest('hex'));
  }
});

test('stays: 3+ minutes count for busyness, 8+ minutes to ask, inside opening hours, never 4+ hours', () => {
  const { isVisit, isRealVisit, REPORT_MIN_MS } = V();
  assert.equal(isVisit(place, at(14, 0), at(14, 2), REPORT_MIN_MS), false, 'passing by does not count');
  assert.equal(isVisit(place, at(14, 0), at(14, 5), REPORT_MIN_MS), true);
  assert.equal(isRealVisit(place, at(14, 0), at(14, 5)), false, '5 minutes is not enough to ask');
  assert.equal(isRealVisit(place, at(14, 0), at(14, 20)), true);
  assert.equal(isRealVisit(place, at(20, 0), at(20, 30)), false, 'closed');
  assert.equal(isRealVisit({ ...place, weeklyHours: null }, at(20, 0), at(20, 30)), true, 'unknown hours do not block');
  assert.equal(isRealVisit(place, at(9, 0), at(14, 0)), false, 'more than 4 hours is not a visit');
});

test('home or work: 5 of the last 7 days', () => {
  const { isFrequentPlace, cdmxDay } = V();
  const now = at(14, 0);
  const days = (n) => Array.from({ length: n }, (_, i) => cdmxDay(now - i * 86_400_000));
  assert.equal(isFrequentPlace(days(4), now), false);
  assert.equal(isFrequentPlace(days(5), now), true);
  assert.equal(isFrequentPlace(['2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04', '2026-09-05'], now), false, 'old days do not count');
});

test('ask once: not reviewed, not own place, 30-day cooldown, one per day, never at night', () => {
  const { shouldAskOpinion, cdmxDay } = V();
  const base = { place, enteredAt: at(14, 0), exitedAt: at(14, 20), now: at(14, 20), lastPromptDay: null, reviewed: false, ownPlaceId: null };
  assert.equal(shouldAskOpinion(base), true);
  assert.equal(shouldAskOpinion({ ...base, reviewed: true }), false);
  assert.equal(shouldAskOpinion({ ...base, ownPlaceId: place.id }), false);
  assert.equal(shouldAskOpinion({ ...base, askedAt: at(14, 0, 1) }), false, 'asked 5 days ago');
  assert.equal(shouldAskOpinion({ ...base, lastPromptDay: cdmxDay(base.now) }), false);
  const late = { ...base, enteredAt: at(17, 30), exitedAt: at(17, 55), now: at(21, 30) };
  assert.equal(shouldAskOpinion({ ...late, place: { ...place, weeklyHours: null } }), false, 'would arrive after 22 h');
});

test('regions: 19 nearest within 5 km plus the refresh region', () => {
  const { regionsFor, REFRESH_REGION_ID, VISIT_RADIUS_M } = V();
  const places = Array.from({ length: 30 }, (_, i) => ({ ...place, id: `p${i}`, latitude: 19.4 + i * 0.001, longitude: -99.16 }));
  places.push({ ...place, id: 'far', latitude: 19.6, longitude: -99.16 });
  const regions = regionsFor(places, { latitude: 19.4, longitude: -99.16 });
  assert.equal(regions.length, 20);
  assert.equal(regions[0].identifier, 'p0');
  assert.equal(regions[0].radius, VISIT_RADIUS_M);
  assert.equal(VISIT_RADIUS_M, 100, 'Android geofencing guide: 100–150 m minimum');
  assert.ok(!regions.some((region) => region.identifier === 'far'));
  assert.equal(regions[19].identifier, REFRESH_REGION_ID);
});

test('geofence events: enter then exit reports the visit and asks once', async () => {
  const { handleGeofenceEvent, VISIT_KEYS } = V();
  const store = { [VISIT_KEYS.places]: [place], [VISIT_KEYS.ownPlace]: null };
  let now = at(14, 0);
  const calls = { report: 0, ask: 0, refresh: 0, inside: 0, outside: 0 };
  const deps = {
    now: () => now,
    read: async (key, fallback) => (key in store ? JSON.parse(JSON.stringify(store[key])) : fallback),
    write: async (key, value) => { store[key] = JSON.parse(JSON.stringify(value)); },
    isReviewed: async () => false,
    report: async () => { calls.report++; },
    presence: async (_place, inside) => { if (inside) calls.inside++; else calls.outside++; },
    ask: async () => { calls.ask++; },
    refresh: async () => { calls.refresh++; },
  };
  assert.equal(await handleGeofenceEvent({ type: 'enter', id: place.id }, deps), 'entered');
  now = at(14, 2);
  assert.equal(await handleGeofenceEvent({ type: 'exit', id: place.id }, deps), 'ignored', '2 minutes is passing by');
  now = at(14, 10);
  await handleGeofenceEvent({ type: 'enter', id: place.id }, deps);
  now = at(14, 40);
  assert.equal(await handleGeofenceEvent({ type: 'exit', id: place.id }, deps), 'visit');
  assert.deepEqual(calls, { report: 1, ask: 1, refresh: 0, inside: 2, outside: 2 });
  now = at(15, 0);
  await handleGeofenceEvent({ type: 'enter', id: place.id }, deps);
  now = at(15, 30);
  await handleGeofenceEvent({ type: 'exit', id: place.id }, deps);
  assert.equal(calls.ask, 1, 'never twice the same day');
  assert.equal(calls.report, 2);
  assert.equal(await handleGeofenceEvent({ type: 'exit', id: 'patio-refresh' }, deps), 'refreshed');
});

test('a visit that could not reach the server is sent with the next event, while the server still takes it', async () => {
  const { handleGeofenceEvent, resendVisits, VISIT_KEYS } = V();
  const store = { [VISIT_KEYS.places]: [place], [VISIT_KEYS.ownPlace]: null };
  let now = at(14, 0);
  let online = false;
  const sent = [];
  const deps = {
    now: () => now,
    read: async (key, fallback) => (key in store ? JSON.parse(JSON.stringify(store[key])) : fallback),
    write: async (key, value) => { store[key] = JSON.parse(JSON.stringify(value)); },
    isReviewed: async () => true,
    report: async (visitPlace, enteredAt, exitedAt) => {
      if (!online) throw new Error('Network request failed');
      sent.push([visitPlace.id, enteredAt, exitedAt]);
    },
    presence: async () => {},
    ask: async () => {},
    refresh: async () => {},
  };
  await handleGeofenceEvent({ type: 'enter', id: place.id }, deps);
  now = at(14, 30);
  assert.equal(await handleGeofenceEvent({ type: 'exit', id: place.id }, deps), 'visit');
  assert.deepEqual(sent, []);
  assert.deepEqual(store[VISIT_KEYS.pending], [{ id: place.id, enteredAt: at(14, 0), exitedAt: at(14, 30) }], 'kept, not lost');
  online = true;
  now = at(16, 0);
  await handleGeofenceEvent({ type: 'enter', id: place.id }, deps);
  assert.deepEqual(sent, [[place.id, at(14, 0), at(14, 30)]], 'the next event sends it with its own times');
  assert.deepEqual(store[VISIT_KEYS.pending], []);
  // A day later the server no longer takes it: it is dropped, not retried forever.
  store[VISIT_KEYS.pending] = [{ id: place.id, enteredAt: at(14, 0) - 86_400_000, exitedAt: at(14, 30) - 86_400_000 }];
  await resendVisits(deps);
  assert.equal(sent.length, 1);
  assert.deepEqual(store[VISIT_KEYS.pending], []);
});

test('own business never counts as a visit', async () => {
  const { handleGeofenceEvent, VISIT_KEYS } = V();
  const store = { [VISIT_KEYS.places]: [place], [VISIT_KEYS.ownPlace]: place.id };
  let now = at(14, 0);
  let reported = 0;
  const deps = {
    now: () => now,
    read: async (key, fallback) => (key in store ? store[key] : fallback),
    write: async (key, value) => { store[key] = value; },
    isReviewed: async () => false,
    report: async () => { reported++; },
    presence: async () => { reported++; },
    ask: async () => {},
    refresh: async () => {},
  };
  await handleGeofenceEvent({ type: 'enter', id: place.id }, deps);
  now = at(15, 0);
  assert.equal(await handleGeofenceEvent({ type: 'exit', id: place.id }, deps), 'ignored');
  assert.equal(reported, 0);
});

test('busyness: bars inside opening hours, when it fills up and live only with enough recent visits', () => {
  const B = load('lib/busyness.ts', { './supabase': { supabase: {} } });
  const N = ' ';
  const rows = [
    { weekday: 5, hour_of_day: 13, level: 60, present_now: null, usual_present: null },
    { weekday: 5, hour_of_day: 14, level: 100, present_now: 6, usual_present: '2.5' },
    { weekday: 5, hour_of_day: 15, level: 40, present_now: null, usual_present: null },
    { weekday: 2, hour_of_day: 14, level: 80, present_now: null, usual_present: null },
  ];
  const hours = Array.from({ length: 7 }, (_, dia) => ({ dia, cerrado: false, abre: '13:00', cierra: '17:00' }));
  const now = new Date(at(14, 20));
  const shaped = B.shapeBusyness(rows, now, hours);
  assert.deepEqual(shaped.hours.map((h) => h.hour), [13, 14, 15, 16]);
  assert.equal(shaped.currentHour, 14);
  assert.equal(shaped.live, 'more');
  assert.equal(shaped.liveLevel, 100, 'the live bar grows from the usual one and stops at the top of the chart');
  assert.equal(B.liveStatus(shaped), 'más lleno que de costumbre');
  assert.deepEqual(shaped.peak, { from: 14, to: 15 });
  const calm = B.shapeBusyness(rows.map((r) => (r.present_now ? { ...r, present_now: 1 } : r)), now, hours);
  assert.equal(calm.live, 'less');
  assert.equal(calm.liveLevel, 40);
  assert.equal(B.liveStatus(calm), 'menos lleno que de costumbre');
  const unknown = B.shapeBusyness(rows.map((r) => ({ ...r, present_now: null })), now, hours);
  assert.equal(unknown.live, null, 'the server sends nobody inside when there are too few');
  assert.equal(unknown.liveLevel, null);
  assert.equal(B.liveStatus(unknown), null);
  assert.equal(B.shapeBusyness(rows, new Date(at(14, 0, 8)), hours), null, 'no data for Sunday');
  assert.equal(B.axisHour(13), '13:00');
  assert.equal(B.axisHour(12), '12:00');
  // Cada 3 horas, sin la primera ni la última barra (se saldrían de la tarjeta).
  const day = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map((hour) => ({ hour }));
  assert.deepEqual(day.filter((_, i) => B.axisLabelAt(day, i)).map((h) => B.axisHour(h.hour)), ['9:00', '12:00', '15:00', '18:00', '21:00'].map((x) => x.replace(' ', N)));

  // El titular, como el de «A qué hora te abren» (22 dic 2026): el dato en seminegrita (**) o en
  // acento ([]) y, debajo, cuándo se llena. Sin dato en vivo, cuándo ir: antes, durante y después.
  const said = (text) => ({
    title: text.title.map((part) => (typeof part === 'string' ? part : part.accent ? `[${part.b}]` : `**${part.b}**`)).join('').replace(/\u00A0/g, ' '),
    detail: text.detail.replace(/\u00A0/g, ' '),
  });
  assert.deepEqual(said(B.busyHeadline(shaped)), { title: '[En vivo:] más lleno que de costumbre', detail: 'Se llena de 14:00 a 15:00' });
  assert.deepEqual(said(B.busyHeadline({ ...unknown, currentHour: 12 })), { title: 'Con lugar antes de las **14:00**', detail: 'Se llena de 14:00 a 15:00' });
  assert.deepEqual(said(B.busyHeadline(unknown)), { title: 'Suele estar lleno hasta las **15:00**', detail: '' });
  assert.deepEqual(said(B.busyHeadline({ ...unknown, currentHour: 16 })), { title: 'Ya pasó lo más lleno', detail: 'Suele ser de 14:00 a 15:00' });
  const opening = B.busyHeadline({ ...unknown, peak: { from: 13, to: 15 }, currentHour: 11 });
  assert.deepEqual(said(opening), { title: 'Se llena de **13:00 a 15:00**', detail: '' }, 'full from opening: no «before»');
  assert.equal(opening.title[1].b, '13:00\u00A0a\u00A015:00', 'a range of hours never breaks across lines');
  const morning = { ...unknown, hours: [9, 10, 11, 12, 13].map((hour) => ({ hour, level: 50 })), peak: { from: 11, to: 13 }, currentHour: 9 };
  assert.deepEqual(said(B.busyHeadline(morning)), { title: 'Con lugar antes de las **11:00**', detail: 'Se llena de 11:00 a 13:00' });
  assert.equal(said(B.busyHeadline({ ...morning, peak: { from: 13, to: 14 } })).title, 'Con lugar antes de las **13:00**');
  assert.equal(said(B.busyHeadline({ ...morning, hours: [0, 1, 2].map((hour) => ({ hour, level: 50 })), peak: { from: 1, to: 2 }, currentHour: 0 })).title, 'Con lugar antes de la **1:00**');

  // Con el dedo en una hora: lleno desde 3/4 de la más llena (la vara de «se llena»); si no, lugar.
  assert.deepEqual(said(B.busyReadout(unknown, 14)), { title: 'De 14:00 a 15:00 suele estar **lleno**', detail: 'Se llena de 14:00 a 15:00' });
  assert.deepEqual(said(B.busyReadout(unknown, 13)), { title: 'De 13:00 a 14:00 suele haber **lugar**', detail: 'Se llena de 14:00 a 15:00' });
  assert.equal(said(B.busyReadout(unknown, 16)).title, 'De 16:00 a 17:00 suele haber **lugar**', 'open and empty');
  assert.equal(B.busyChartLabel(unknown), 'Gráfica de barras: qué tan lleno suele estar cada hora, de 13:00 a 17:00.');

  // «Se llena»: la hora más llena y sus vecinas con al menos 3/4 de ella, hasta 3 horas.
  const wide = B.shapeBusyness([20, 80, 100, 90, 30].map((level, i) => ({ weekday: 5, hour_of_day: 12 + i, level, present_now: null, usual_present: null })), now, null);
  assert.deepEqual(wide.peak, { from: 13, to: 16 });
  assert.equal(said(B.busyReadout(wide, 15)).title, 'De 15:00 a 16:00 suele estar **lleno**', '90 of 100');
  assert.equal(said(B.busyReadout(wide, 12)).title, 'De 12:00 a 13:00 suele haber **lugar**');
});

test('a place you are at almost every day stops counting and asking', async () => {
  const { handleGeofenceEvent, VISIT_KEYS, cdmxDay } = V();
  let now = at(14, 0);
  const pastDays = Array.from({ length: 5 }, (_, i) => cdmxDay(now - (i + 1) * 86_400_000));
  const store = { [VISIT_KEYS.places]: [place], [VISIT_KEYS.ownPlace]: null, [VISIT_KEYS.days]: { [place.id]: pastDays } };
  const calls = { report: 0, ask: 0, inside: 0 };
  const deps = {
    now: () => now,
    read: async (key, fallback) => (key in store ? store[key] : fallback),
    write: async (key, value) => { store[key] = value; },
    isReviewed: async () => false,
    report: async () => { calls.report++; },
    presence: async (_p, inside) => { if (inside) calls.inside++; },
    ask: async () => { calls.ask++; },
    refresh: async () => {},
  };
  await handleGeofenceEvent({ type: 'enter', id: place.id }, deps);
  now = at(14, 30);
  assert.equal(await handleGeofenceEvent({ type: 'exit', id: place.id }, deps), 'ignored');
  assert.deepEqual(calls, { report: 0, ask: 0, inside: 0 });
});
