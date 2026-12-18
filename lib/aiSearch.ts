import { supabase } from '@/lib/supabase';

export type AiSearchOrder = 'relevancia' | 'mejor' | 'cerca';
export type AiSearchIntent = {
  terminos: string[];
  /** Cómo describe la gente el lugar en sus reseñas («porciones grandes», «buen precio»). */
  resenas: string[];
  /** Colonia o lugar que nombró («Portales»); vacío si no nombró ninguno. */
  zona: string;
  orden: AiSearchOrder;
  /** Solo entre los lugares que sigue («de mis favoritos»). */
  soloGuardados: boolean;
  abiertoAhora: boolean;
  menuDeHoy: boolean;
  nota: string;
};

const strings = (value: unknown) => (Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []);

/** Lo que manda la función; los campos del 16 dic 2026 pueden faltar si responde una versión anterior. */
export function readAiSearchIntent(value: unknown): AiSearchIntent | null {
  if (!value || typeof value !== 'object') return null;
  const result = value as Record<string, unknown>;
  if (!Array.isArray(result.terminos) || typeof result.abiertoAhora !== 'boolean' || typeof result.menuDeHoy !== 'boolean' || typeof result.nota !== 'string') return null;
  return {
    terminos: strings(result.terminos),
    resenas: strings(result.resenas).slice(0, 6),
    zona: typeof result.zona === 'string' ? result.zona.trim() : '',
    orden: result.orden === 'mejor' || result.orden === 'cerca' ? result.orden : 'relevancia',
    soloGuardados: result.soloGuardados === true,
    abiertoAhora: result.abiertoAhora,
    menuDeHoy: result.menuDeHoy,
    nota: result.nota,
  };
}

// Traduce un antojo en lenguaje natural (escrito o dictado por voz — el
// teclado de iOS ya trae micrófono nativo en el campo de búsqueda) a
// términos reales de búsqueda. Nunca decide resultados por sí sola: solo
// alimenta la misma búsqueda determinística (lib/menu.ts::searchLiveMenus)
// que ya corre contra el inventario real de Patio.
export async function fetchAiSearchIntent(query: string, timeoutMs = 6000): Promise<AiSearchIntent | null> {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const { data, error } = await supabase.functions.invoke('search-intent', {
      body: { query: trimmed },
      signal: controller.signal,
    });
    if (error) return null;
    return readAiSearchIntent(data);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
