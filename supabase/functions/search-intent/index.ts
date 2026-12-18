import { consumeAIRequest } from '../_shared/ai-quota.ts';
import { requireUser } from '../_shared/auth.ts';
import { corsHeaders, errorResponse, readJson } from '../_shared/http.ts';

type UnknownRecord = Record<string, unknown>;

function text(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '';
}

function normalizeResult(value: unknown) {
  const raw = value && typeof value === 'object' ? value as UnknownRecord : {};
  const rawTerms = Array.isArray(raw.terminos) ? raw.terminos : [];
  const rawReviews = Array.isArray(raw.resenas) ? raw.resenas : [];
  return {
    terminos: rawTerms.map((term) => text(term)).filter(Boolean).slice(0, 8),
    resenas: rawReviews.map((term) => text(term)).filter((term) => term && term.length <= 60).slice(0, 6),
    zona: text(raw.zona).slice(0, 60),
    orden: raw.orden === 'mejor' || raw.orden === 'cerca' ? raw.orden : 'relevancia',
    soloGuardados: raw.soloGuardados === true,
    abiertoAhora: raw.abiertoAhora === true,
    menuDeHoy: raw.menuDeHoy === true,
    nota: text(raw.nota),
  };
}

// La búsqueda determinística de Patio (lib/menu.ts::searchLiveMenus) ya sabe
// buscar términos contra nombre/descripción/sección/tags de platillos reales
// publicados. Este endpoint SOLO traduce una frase de antojo en español a esos
// términos — nunca inventa disponibilidad, calificación ni evidencia; eso lo
// aporta después el propio inventario de Patio (ver docs/DISCOVERY_SEARCH_ARCHITECTURE.md).
const REGLAS = `
Traduce un antojo escrito o dictado por voz, en español mexicano, a una intención de
búsqueda estructurada sobre un directorio real de fonditas y menús del día.

REGLA VOCABULARIO: Expande a platillos y preparaciones reales de la cocina mexicana que
coincidan con la textura/sabor/tipo descrito (ej. "algo caldoso" → caldo, consomé, birria,
pancita, menudo, pozole). No inventes platillos que no existan en la cocina mexicana real.
Máximo 8 términos, los más específicos primero.

REGLA PREFERENCIAS SUAVES: Si la persona pide algo "ligero", "que no esté tan pesado" o
similar, PRIORIZA en el orden de términos preparaciones caldosas/claras sobre guisados con
mucha grasa o fritos, pero no inventes una categoría de "ligero" — sigue siendo búsqueda por
término real. Refleja lo que entendiste en "nota", en una frase corta y natural.

REGLA TIEMPO: "abiertoAhora" es true solo si la persona pidió explícitamente que el lugar
esté abierto en este momento. "menuDeHoy" es true si pidió comida del día/de hoy o no
especificó (el menú del día es el caso por defecto en Patio). Si pidió carta/antojo sin
relación al día, deja "menuDeHoy" en false.

REGLA HONESTIDAD: No afirmes que un platillo existe hoy en algún lugar ni que un lugar es
bueno — eso lo deciden la búsqueda real contra el inventario y las reseñas reales, no tú. Tu
única salida son términos de búsqueda, palabras de reseña, una zona, un orden y banderas.

REGLA NOTA: "nota" es una frase breve (máximo 12 palabras), en español natural, que resume
lo que entendiste del antojo — se le muestra a la persona como confirmación, no como
resultado. Ejemplo: "Algo caldoso tipo birria, ligero".

REGLA RESEÑAS: "resenas" son las palabras con que la gente describe un LUGAR en sus reseñas,
solo cuando la persona pide una cualidad del lugar y no un platillo. Ejemplos: "atascado" →
["porciones grandes", "abundante", "llenador"]; "barato" → ["barato", "buen precio",
"económico"]; "rápido" → ["rápido", "atienden rápido"]; "para ir con niños" → ["niños",
"familiar"]. Máximo 6, cada una de 1 a 3 palabras. Vacío si solo pidió platillos.

REGLA ZONA: "zona" es la colonia, barrio o lugar de la ciudad que nombró ("de la Portales" →
"Portales"; "por el metro Zapata" → "Zapata"; "en la Roma" → "Roma"). Solo el nombre, sin
"colonia" ni "metro". Vacío si no nombró ninguno; "cerca de mí" no es zona.

REGLA ORDEN: "orden" es "mejor" si pidió lo mejor, lo más recomendado o lo mejor calificado;
"cerca" si pidió lo más cercano; si no, "relevancia".

REGLA GUARDADOS: "soloGuardados" es true solo si pidió buscar entre sus lugares guardados,
sus favoritos o los que sigue ("de mis favoritos", "de los que sigo").

REGLA SIN PLATILLO: si la persona no pidió ningún platillo ("el mejor lugar de la Portales",
"algo atascado y barato"), "terminos" va vacío: la búsqueda usa zona, reseñas y orden.`;

const INTENT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    terminos: { type: 'array', items: { type: 'string' } },
    resenas: { type: 'array', items: { type: 'string' } },
    zona: { type: 'string' },
    orden: { type: 'string', enum: ['relevancia', 'mejor', 'cerca'] },
    soloGuardados: { type: 'boolean' },
    abiertoAhora: { type: 'boolean' },
    menuDeHoy: { type: 'boolean' },
    nota: { type: 'string' },
  },
  required: ['terminos', 'resenas', 'zona', 'orden', 'soloGuardados', 'abiertoAhora', 'menuDeHoy', 'nota'],
} as const;

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') {
    return Response.json({ error: 'Método no permitido' }, { status: 405, headers: corsHeaders });
  }

  try {
    // Primero lo que subió el teléfono, luego la sesión (ver readJson).
    const body = await readJson(request, 8_192);
    const auth = await requireUser(request);
    const query = text(body.query);
    if (!query || query.length > 500) {
      return Response.json({ error: 'Escribe una búsqueda de hasta 500 caracteres' }, { status: 400, headers: corsHeaders });
    }
    const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
    if (!apiKey) throw new Error('ANTHROPIC_API_KEY no está configurada');

    await consumeAIRequest(auth, 'search-intent');
    const anthropic = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      signal: AbortSignal.timeout(10_000),
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 600,
        output_config: {
          format: {
            type: 'json_schema',
            schema: INTENT_SCHEMA,
          },
        },
        messages: [{
          role: 'user',
          content: [{ type: 'text', text: `${REGLAS}\n\nAntojo: "${query}"` }],
        }],
      }),
    });

    if (!anthropic.ok) {
      const detail = await anthropic.text();
      console.error('Anthropic error', anthropic.status, detail);
      throw new Error('El servicio de búsqueda no respondió');
    }

    const payload = await anthropic.json();
    if (payload?.stop_reason === 'max_tokens' || payload?.stop_reason === 'refusal') {
      throw new Error('La búsqueda no pudo completarse');
    }
    const textOut = payload?.content?.find((item: { type?: string }) => item.type === 'text')?.text ?? '';
    const parsed = JSON.parse(textOut);
    const result = normalizeResult(parsed);
    return Response.json(result, { headers: { ...corsHeaders, 'content-type': 'application/json' } });
  } catch (error) {
    return errorResponse(error, 'No se pudo interpretar la búsqueda');
  }
});
