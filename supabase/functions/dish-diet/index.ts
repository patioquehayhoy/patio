import Anthropic from 'npm:@anthropic-ai/sdk@1.17.0';
import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2';
import {
  DIET_RULES,
  DIET_SCHEMA,
  dietHash,
  dietKey,
  dietList,
  dishesOf,
  namesMeat,
  readDietAnswer,
  vegetarianPairs,
  type DietDish,
} from '../_shared/dish-diet.ts';
import { corsHeaders, errorResponse, HttpError, json, readJson } from '../_shared/http.ts';

// Vegetariano automático (5 dic 2026): la base la llama al guardarse un menú
// o una carta (migración 20261205140000) con el secreto de Vault. Lee los
// platillos nuevos, guarda lo leído por negocio (`dish_diet`) y deja en
// `vegetarianos` del renglón los que sí son. Nunca le pregunta nada al negocio.
//
// Prueba sin guardar nada: { "platillos": [{ "nombre": "…", "descripcion": "…" }] }
// y, para comparar, "modelo" (uno de MODELS). Contesta lo leído y los tokens.

// Haiku 5.5 (6 dic 2026): clasificar es su trabajo. En 24 platillos de fonda coincidió con
// Opus y Sonnet en lo claro y fue el más prudente en lo dudoso (marcó 6; Sonnet 7, Opus 8).
// Cuesta ≈ USD 0.001 por lectura (Sonnet 0.007, Opus 0.027). Corre después de guardar:
// nadie espera su respuesta.
const MODEL = 'claude-haiku-5-5';
/** Los que se pueden comparar en la prueba. Haiku no tiene respaldo del servidor. */
const MODELS = ['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5'] as const;
type Model = typeof MODELS[number];
type Usage = { entrada: number; salida: number };
/** Platillos por lectura; las lecturas de un guardado van al mismo tiempo. */
const PER_CALL = 60;
/** Platillos nuevos por guardado: lo que falte se lee con el siguiente. */
const PER_SAVE = 120;
/** Platillos nuevos por negocio en 24 horas. */
const PER_DAY = 400;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Tabla = 'menus' | 'cartas';
type Row = { id: string; negocio_id: string; secciones: unknown; vegetarianos: unknown };

/** Comparación en tiempo constante para el secreto de Vault. */
function sameSecret(a: string, b: string): boolean {
  const left = new TextEncoder().encode(a);
  const right = new TextEncoder().encode(b);
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index++) diff |= left[index] ^ right[index];
  return diff === 0;
}

/** Una lectura: número de platillo (1…n) → vegetariano. Lo que no se pudo leer no viene. */
async function classify(client: Anthropic, dishes: DietDish[], model: Model): Promise<{ answers: Map<number, boolean>; usage: Usage }> {
  const response = await client.beta.messages.create({
    model,
    max_tokens: 16000,
    // Si el modelo declina por política, el servidor reintenta con el de
    // respaldo que Anthropic recomienda, en la misma llamada (Haiku no lo tiene).
    ...(model === 'claude-haiku-5-5' ? {} : { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }),
    output_config: { effort: 'medium', format: { type: 'json_schema', schema: DIET_SCHEMA } },
    system: DIET_RULES,
    messages: [{ role: 'user', content: dietList(dishes) }],
  });
  const usage = { entrada: response.usage.input_tokens, salida: response.usage.output_tokens };
  if (response.stop_reason !== 'end_turn') {
    console.error('dish-diet: lectura incompleta', response.stop_reason);
    return { answers: new Map(), usage };
  }
  const text = response.content.find((block) => block.type === 'text');
  if (!text || text.type !== 'text') return { answers: new Map(), usage };
  try {
    return { answers: readDietAnswer(JSON.parse(text.text), dishes.length), usage };
  } catch {
    console.error('dish-diet: la lectura no es JSON');
    return { answers: new Map(), usage };
  }
}

/** Lecturas de a PER_CALL, al mismo tiempo. Una que falle no tumba a las demás. */
async function classifyAll(client: Anthropic, dishes: DietDish[], model: Model = MODEL): Promise<{ answers: Map<number, boolean>; usage: Usage }> {
  const chunks: DietDish[][] = [];
  for (let start = 0; start < dishes.length; start += PER_CALL) chunks.push(dishes.slice(start, start + PER_CALL));
  const results = await Promise.allSettled(chunks.map((chunk) => classify(client, chunk, model)));
  const answers = new Map<number, boolean>();
  const usage: Usage = { entrada: 0, salida: 0 };
  results.forEach((result, chunk) => {
    if (result.status === 'rejected') {
      console.error('dish-diet: no se pudo leer', result.reason instanceof Error ? result.reason.message : result.reason);
      return;
    }
    usage.entrada += result.value.usage.entrada;
    usage.salida += result.value.usage.salida;
    for (const [numero, vegetariano] of result.value.answers) answers.set(chunk * PER_CALL + numero - 1, vegetariano);
  });
  return { answers, usage };
}

async function loadRow(admin: SupabaseClient, tabla: Tabla, id: string): Promise<Row | null> {
  const { data, error } = await admin.from(tabla).select('id, negocio_id, secciones, vegetarianos').eq('id', id).maybeSingle();
  if (error) throw error;
  return data as Row | null;
}

/** Lo ya leído de este negocio, por clave. */
async function loadKnown(admin: SupabaseClient, negocioId: string, claves: string[]): Promise<Map<string, boolean>> {
  const known = new Map<string, boolean>();
  for (let start = 0; start < claves.length; start += 50) {
    const { data, error } = await admin.from('dish_diet').select('clave, vegetariano').eq('negocio_id', negocioId).in('clave', claves.slice(start, start + 50));
    if (error) throw error;
    for (const row of data ?? []) known.set(row.clave as string, row.vegetariano === true);
  }
  return known;
}

/** Los platillos sin hojita a mano, con su clave. */
async function unmarked(secciones: unknown): Promise<{ dish: DietDish; clave: string; texto: string }[]> {
  return Promise.all(dishesOf(secciones)
    .filter((dish) => dish.marcado === undefined)
    .map(async ({ nombre, descripcion }) => {
      const texto = dietKey({ nombre, descripcion });
      return { dish: { nombre, descripcion }, clave: await dietHash(texto), texto };
    }));
}

const samePairs = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** Lee los platillos nuevos de un renglón y deja sus `vegetarianos` al día. */
async function readRow(admin: SupabaseClient, client: Anthropic, tabla: Tabla, id: string) {
  const row = await loadRow(admin, tabla, id);
  if (!row) return { tabla, leidos: 0, vegetarianos: 0 };
  const negocioId = row.negocio_id;

  // Lo que nombra carne nunca lleva la hojita: no se lee.
  const dishes = (await unmarked(row.secciones)).filter(({ dish }) => !namesMeat(dish));
  const known = await loadKnown(admin, negocioId, [...new Set(dishes.map((item) => item.clave))]);
  const seen = new Set<string>();
  const pending = dishes.filter((item) => {
    if (known.has(item.clave) || seen.has(item.clave)) return false;
    seen.add(item.clave);
    return true;
  });

  let read = 0;
  if (pending.length) {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const { count, error: countError } = await admin.from('dish_diet').select('clave', { count: 'exact', head: true }).eq('negocio_id', negocioId).gte('creado', since);
    if (countError) throw countError;
    const batch = pending.slice(0, Math.max(0, Math.min(PER_SAVE, PER_DAY - (count ?? 0))));
    if (batch.length < pending.length) console.warn('dish-diet: tope de lecturas', { negocioId, pendientes: pending.length, leidos: batch.length });
    if (batch.length) {
      const { answers, usage } = await classifyAll(client, batch.map((item) => item.dish));
      // El costo queda en los registros de la función: tokens por guardado.
      console.log('dish-diet: uso', { tabla, platillos: batch.length, ...usage });
      const rows = batch.flatMap((item, index) => answers.has(index)
        ? [{ negocio_id: negocioId, clave: item.clave, platillo: item.texto, vegetariano: answers.get(index) === true }]
        : []);
      read = rows.length;
      if (rows.length) {
        const { error } = await admin.from('dish_diet').upsert(rows, { onConflict: 'negocio_id,clave', ignoreDuplicates: true });
        if (error) throw error;
      }
    }
  }

  // Con el renglón y lo leído más recientes: otro guardado pudo llegar mientras se leía.
  const fresh = await loadRow(admin, tabla, id);
  if (!fresh) return { tabla, leidos: read, vegetarianos: 0 };
  const current = (await unmarked(fresh.secciones)).filter(({ dish }) => !namesMeat(dish));
  const latest = await loadKnown(admin, negocioId, [...new Set(current.map((item) => item.clave))]);
  const pairs = vegetarianPairs(current.filter((item) => latest.get(item.clave) === true).map((item) => item.dish));
  if (!samePairs(pairs, fresh.vegetarianos)) {
    const { error } = await admin.from(tabla).update({ vegetarianos: pairs }).eq('id', id);
    if (error) throw error;
  }
  return { tabla, leidos: read, vegetarianos: pairs.length };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    // El cuerpo se lee antes de cualquier respuesta (_shared/http.ts).
    const body = await readJson(req, 64_000);
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
    if (!url || !key || !apiKey) throw new HttpError(503, 'El servicio no está disponible');
    const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

    const token = req.headers.get('Authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1] ?? '';
    const { data: expected, error: secretError } = await admin.rpc('cron_secret');
    if (secretError) throw secretError;
    if (typeof expected !== 'string' || expected.length < 32 || !sameSecret(token, expected)) throw new HttpError(401, 'Unauthorized');
    const client = new Anthropic({ apiKey, maxRetries: 2, timeout: 100_000 });

    // Prueba sin guardar: lo que leería de estos platillos.
    if (Array.isArray(body.platillos)) {
      const model = MODELS.find((item) => item === body.modelo) ?? MODEL;
      const dishes = dishesOf({ secciones: [{ platillos: body.platillos }] }).slice(0, PER_CALL).map(({ nombre, descripcion }) => ({ nombre, descripcion }));
      const started = Date.now();
      const { answers, usage } = await classifyAll(client, dishes, model);
      return json({
        uso: { modelo: model, ...usage, segundos: Math.round((Date.now() - started) / 100) / 10 },
        platillos: dishes.map((dish, index) => ({
          ...dish,
          lectura: answers.get(index) ?? null,
          carne: namesMeat(dish),
          hojita: answers.get(index) === true && !namesMeat(dish),
        })),
      });
    }

    const tabla: Tabla | null = body.tabla === 'menus' || body.tabla === 'cartas' ? body.tabla : null;
    const id = typeof body.id === 'string' && UUID.test(body.id) ? body.id : null;
    if (!tabla || !id) throw new HttpError(400, 'tabla must be menus or cartas and id a uuid');

    // Un tropiezo pasajero (la base recién cambiada, la red) se reintenta dos
    // veces: lo que ya quedó guardado en `dish_diet` no se vuelve a leer.
    for (let attempt = 0; ; attempt++) {
      try {
        return json(await readRow(admin, client, tabla, id));
      } catch (error) {
        if (attempt >= 2) throw error;
        console.warn('dish-diet: reintento', attempt + 1, error instanceof Error ? error.message : error);
        await new Promise((resolve) => setTimeout(resolve, 3000 * (attempt + 1)));
      }
    }
  } catch (error) {
    return errorResponse(error, 'No pudimos leer los platillos.');
  }
});
