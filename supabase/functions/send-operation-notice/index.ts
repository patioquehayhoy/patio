import { requireUser } from '../_shared/auth.ts';
import { canAct } from '../_shared/team.ts';
import { pushTargets, sendExpoPush } from '../_shared/expo-push.ts';
import { corsHeaders, errorResponse, HttpError, json, readJson } from '../_shared/http.ts';
import { FRESH_MAX, lettersOver, lineTooLongMessage, OPERATION_KINDS, operationNoticeText, type OperationKind } from '../_shared/operation-notice.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Aviso de operación (gratis): «Hoy abrimos a las 8 pm.», «Hoy no abrimos.»…
// El dueño elige el tipo y la hora y el texto lo arma este servidor; «Recién salido» lo
// escribe el dueño (un renglón de hasta 40 letras, 3 al día; lo que pasa se rechaza con
// 422 y nunca se recorta, 7 dic 2026). Uno al día
// por lugar (día de la Ciudad de México). Llega a quien sigue el lugar con
// avisos encendidos y «Menús y avisos» activado, y se ve en la ficha ese día.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const { admin, user } = await requireUser(req);
    const body = await readJson(req, 1_024) as { fonditaId?: unknown; kind?: unknown; time?: unknown; text?: unknown; dish?: unknown; requestId?: unknown };
    if (typeof body.fonditaId !== 'string' || !UUID.test(body.fonditaId)) return json({ error: 'Valid fonditaId is required' }, 400);
    if (typeof body.kind !== 'string' || !(OPERATION_KINDS as readonly string[]).includes(body.kind)) {
      throw new HttpError(400, 'Elige qué quieres avisar.');
    }
    const kind = body.kind as OperationKind;
    const fresh = kind === 'fresh';
    // «Recién salido» lo escribe el negocio; las versiones anteriores de la app mandan solo el platillo.
    const note = typeof body.text === 'string' ? body.text : typeof body.dish === 'string' ? `Recién salido: ${body.dish}` : null;
    const text = operationNoticeText(kind, typeof body.time === 'string' ? body.time : null, note);
    if (!text) throw new HttpError(400, fresh ? 'Escribe tu aviso.' : 'Elige la hora.');
    // Un renglón (docs/AVISOS_LARGO_2026-12-06.md): antes de guardar nada.
    const over = fresh ? lettersOver(text, FRESH_MAX) : 0;
    if (over) throw new HttpError(422, lineTooLongMessage(over));

    const { data: negocio, error: negocioError } = await admin.from('negocios')
      .select('id,nombre,owner_id').eq('id', body.fonditaId).maybeSingle();
    if (negocioError) throw negocioError;
    if (!negocio || !user.email_confirmed_at || !(await canAct(admin, user.id, negocio))) {
      return json({ error: 'This Patio does not belong to the current user' }, 403);
    }

    // El mismo intento otra vez (se perdió la respuesta): ya salió, no se publica ni se avisa de nuevo.
    const requestId = typeof body.requestId === 'string' && UUID.test(body.requestId) ? body.requestId : null;
    const already = (noticeId: string) => json({ noticeId, text, delivered: null, duplicate: true });
    const sameAttempt = async () => {
      if (!requestId) return null;
      const { data, error } = await admin.from('special_notices')
        .select('id').eq('negocio_id', negocio.id).eq('request_id', requestId).maybeSingle();
      if (error) throw error;
      return data;
    };
    const prior = await sameAttempt();
    if (prior) return already(prior.id);

    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const part = (type: string) => parts.find((value) => value.type === type)?.value;
    // Inicio del día en la Ciudad de México (UTC−6, sin horario de verano).
    const dayStart = new Date(`${part('year')}-${part('month')}-${part('day')}T00:00:00-06:00`).toISOString();
    // «Recién salido» (tandas): hasta 3 al día, aparte del aviso del día. La base revisa el
    // lenguaje de todo aviso (special_notices_moderation).
    const { count, error: countError } = await admin.from('special_notices')
      .select('id', { count: 'exact', head: true })
      .eq('negocio_id', negocio.id).eq('kind', fresh ? 'fresh' : 'operation').gte('created_at', dayStart);
    if (countError) throw countError;
    if (fresh && (count ?? 0) >= 3) throw new HttpError(429, 'Ya avisaste 3 veces hoy. Mañana puedes avisar otra vez.');
    if (!fresh && (count ?? 0) >= 1) {
      // El mismo aviso de hoy (la app se cerró antes de saber que salió): ya está.
      const { data: same, error: sameError } = await admin.from('special_notices')
        .select('id').eq('negocio_id', negocio.id).eq('kind', 'operation').eq('body', text).gte('created_at', dayStart).limit(1).maybeSingle();
      if (sameError) throw sameError;
      if (same) return already(same.id);
      throw new HttpError(429, 'Ya avisaste hoy. Mañana puedes avisar otra vez.');
    }

    const { data: notice, error: insertError } = await admin.from('special_notices')
      .insert({ negocio_id: negocio.id, created_by: user.id, body: text, kind: fresh ? 'fresh' : 'operation', ...(requestId ? { request_id: requestId } : {}) }).select('id').single();
    if (insertError?.code === '23505') {
      const twin = await sameAttempt();
      if (twin) return already(twin.id);
    }
    if (insertError?.message?.includes('CONTENT_REJECTED')) throw new HttpError(422, 'Patio no permite insultos ni lenguaje ofensivo.');
    if (insertError || !notice) throw insertError ?? new Error('Could not save notice');

    // El aviso ya está publicado: si el push falla, la respuesta sigue siendo que salió.
    let delivered: number | null = null;
    try {
      // Al momento, solo a quien tiene este lugar en «Todas»; «Hoy no abrimos» va también en el resumen de los demás.
      const { data: follows, error: followsError } = await admin.rpc('realtime_followers', { target_negocio: negocio.id });
      if (followsError) throw followsError;
      const followerIds = [...new Set((follows ?? []).map((follow) => follow.user_id))].filter((id) => id !== user.id);
      // Va con los menús («Menús y avisos», encendido por defecto).
      const targets = await pushTargets(admin, followerIds, 'patio_publications', true);
      delivered = await sendExpoPush(admin, targets, {
        title: negocio.nombre?.trim() || 'Un Patio',
        body: text,
        data: { type: fresh ? 'fresh_notice' : 'operation_notice', patioId: negocio.id, noticeId: notice.id },
      });
    } catch (pushError) {
      console.error('send-operation-notice push', pushError);
    }
    return json({ noticeId: notice.id, text, delivered });
  } catch (error) {
    return errorResponse(error, 'No pudimos enviar el aviso.');
  }
});
