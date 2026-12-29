import { requireUser } from '../_shared/auth.ts';
import { canAct } from '../_shared/team.ts';
import { pushTargets, sendExpoPush } from '../_shared/expo-push.ts';
import { corsHeaders, errorResponse, HttpError, json, readJson } from '../_shared/http.ts';
import { noticePushImage, pushImageFields } from '../_shared/push-image.ts';
import {
  cleanNoticeText, detailsTooLongMessage, lettersOver, lineTooLongMessage, NOTICE_LINE_MAX, PROMO_DETAILS_MAX,
} from '../_shared/operation-notice.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MONTHLY_NOTICES = 8;

// Aviso especial de Pro, en dos partes (Parco, 7 dic 2026; docs/AVISOS_LARGO_2026-12-06.md):
// el renglón (hasta 40 letras) es lo único que va en la notificación y en el resumen; los
// detalles, opcionales y de hasta 140, se ven con la imagen en la ficha durante 24 horas.
// Lo que pasa se rechaza (422), nunca se recorta. Se guarda (la base revisa el lenguaje de
// las dos partes) y llega a quien guardó el lugar y activó Promociones. Cupo de 8 por mes
// calendario de la Ciudad de México.
// Imagen opcional (2 dic 2026): la sube la app a `notice-images/<quien la sube>/`;
// aquí solo se acepta de esa carpeta y si de verdad existe.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const { admin, user } = await requireUser(req);
    const body = await readJson(req, 2_048) as { fonditaId?: unknown; text?: unknown; details?: unknown; imagePath?: unknown; requestId?: unknown };
    if (typeof body.fonditaId !== 'string' || !UUID.test(body.fonditaId)) return json({ error: 'Valid fonditaId is required' }, 400);
    const text = typeof body.text === 'string' ? cleanNoticeText(body.text) : '';
    if (!text) throw new HttpError(400, 'Escribe tu aviso.');
    const over = lettersOver(text, NOTICE_LINE_MAX);
    if (over) throw new HttpError(422, lineTooLongMessage(over));
    // Opcionales: las versiones de antes no los mandan y el aviso sale como siempre.
    const details = typeof body.details === 'string' ? cleanNoticeText(body.details) || null : null;
    const detailsOver = lettersOver(details, PROMO_DETAILS_MAX);
    if (detailsOver) throw new HttpError(422, detailsTooLongMessage(detailsOver));
    const imagePath = typeof body.imagePath === 'string' && body.imagePath ? body.imagePath : null;
    if (imagePath && !new RegExp(`^${user.id}/[0-9a-f-]{36}\\.jpg$`).test(imagePath)) throw new HttpError(400, 'La imagen se sube desde Patio.');

    const { data: negocio, error: negocioError } = await admin.from('negocios')
      .select('id,nombre,owner_id').eq('id', body.fonditaId).maybeSingle();
    if (negocioError) throw negocioError;
    if (!negocio || !user.email_confirmed_at || !(await canAct(admin, user.id, negocio))) {
      return json({ error: 'This Patio does not belong to the current user' }, 403);
    }
    const { data: pro, error: proError } = await admin.rpc('has_pro', { p_user: user.id });
    if (proError) throw proError;
    if (pro !== true) throw new HttpError(402, 'Las promociones son parte de Pro.');

    // El mismo intento otra vez (se perdió la respuesta): ya salió; no gasta otra ni avisa de nuevo.
    const requestId = typeof body.requestId === 'string' && UUID.test(body.requestId) ? body.requestId : null;
    const sameAttempt = async () => {
      if (!requestId) return null;
      const { data, error } = await admin.from('special_notices')
        .select('id').eq('negocio_id', negocio.id).eq('request_id', requestId).maybeSingle();
      if (error) throw error;
      return data;
    };
    const prior = await sameAttempt();
    if (prior) return json({ noticeId: prior.id, delivered: null, duplicate: true });

    const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit' }).formatToParts(new Date());
    const part = (type: string) => parts.find((value) => value.type === type)?.value;
    // Inicio del mes en la Ciudad de México (UTC−6, sin horario de verano).
    const monthStart = new Date(`${part('year')}-${part('month')}-01T00:00:00-06:00`).toISOString();
    const { count, error: countError } = await admin.from('special_notices')
      .select('id', { count: 'exact', head: true }).eq('negocio_id', negocio.id).eq('kind', 'promo').gte('created_at', monthStart);
    if (countError) throw countError;
    if ((count ?? 0) >= MONTHLY_NOTICES) throw new HttpError(429, 'Ya enviaste tus 8 promociones de este mes.');

    if (imagePath) {
      const [folder, file] = imagePath.split('/');
      const { data: found, error: findError } = await admin.storage.from('notice-images').list(folder, { search: file, limit: 1 });
      if (findError) throw findError;
      if (!found?.some((item) => item.name === file)) throw new HttpError(400, 'No encontramos la imagen. Vuelve a elegirla.');
    }

    // Sin detalles no se escribe la columna: una promoción sin ellos sale igual que antes.
    const { data: notice, error: insertError } = await admin.from('special_notices')
      .insert({ negocio_id: negocio.id, created_by: user.id, body: text, ...(details ? { details } : {}), kind: 'promo', image_path: imagePath, ...(requestId ? { request_id: requestId } : {}) }).select('id').single();
    if (insertError?.code === '23505') {
      const twin = await sameAttempt();
      if (twin) return json({ noticeId: twin.id, delivered: null, duplicate: true });
    }
    if (insertError?.message?.includes('CONTENT_REJECTED')) throw new HttpError(422, 'Patio no permite insultos ni lenguaje ofensivo.');
    if (insertError || !notice) throw insertError ?? new Error('Could not save notice');

    // La promoción ya está guardada: si el push falla, la respuesta sigue siendo que salió.
    let delivered: number | null = null;
    try {
      // Al momento, solo a quien tiene este lugar en «Todas»; los demás la ven en su resumen (61 % de Foodies, Jev 2026-11-21).
      const { data: follows, error: followsError } = await admin.rpc('realtime_followers', { target_negocio: negocio.id });
      if (followsError) throw followsError;
      const followerIds = [...new Set((follows ?? []).map((follow) => follow.user_id))].filter((id) => id !== user.id);
      // Promociones viene apagado por defecto (App Review 4.5.4).
      const targets = await pushTargets(admin, followerIds, 'special_notices', false);
      // Solo el renglón: los detalles se leen en la ficha. Con su imagen de miniatura, si tiene
      // (29 dic 2026; _shared/push-image.ts).
      delivered = await sendExpoPush(admin, targets, {
        title: negocio.nombre?.trim() || 'Un Patio',
        body: text,
        data: { type: 'special_notice', patioId: negocio.id, noticeId: notice.id },
        ...pushImageFields(noticePushImage(imagePath, Deno.env.get('SUPABASE_URL') ?? '')),
      });
    } catch (pushError) {
      console.error('send-special-notice push', pushError);
    }
    return json({ noticeId: notice.id, delivered });
  } catch (error) {
    return errorResponse(error, 'No pudimos enviar el aviso.');
  }
});
