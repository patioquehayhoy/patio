import { requireUser } from '../_shared/auth.ts';
import { canAct, teamUserIds } from '../_shared/team.ts';
import { pushTargets, sendExpoPush } from '../_shared/expo-push.ts';
import { corsHeaders, errorResponse, json, readJson } from '../_shared/http.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PREFERENCE = 'social_activity';

type Body = { kind?: 'comment' | 'notice_comment' | 'business_reply' | 'follow' | 'list_saved'; commentId?: string; reviewId?: string; followedId?: string; listId?: string };
type Admin = Awaited<ReturnType<typeof requireUser>>['admin'];

function snippet(text: string): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  return clean.length > 90 ? `${clean.slice(0, 89)}…` : clean;
}

async function displayName(admin: Admin, userId: string): Promise<string> {
  const { data } = await admin.from('user_profiles').select('display_name').eq('user_id', userId).maybeSingle();
  return data?.display_name?.trim() || 'Alguien';
}

/** ¿`blocker` bloqueó a `target`? Entonces no le llega nada de esa persona. */
async function blocked(admin: Admin, blocker: string, target: string): Promise<boolean> {
  const { data } = await admin.from('blocked_users').select('blocker_id').eq('blocker_id', blocker).eq('blocked_user_id', target).maybeSingle();
  return !!data;
}

// Avisos de comunidad: comentario en tu reseña o en el aviso de tu negocio, respuesta a
// tu comentario, respuesta del negocio a tu reseña, seguidores o solicitudes y cuántas
// personas guardaron tu lista (por cantidad, nunca quién). Solo quien
// hizo la acción puede dispararlo, una vez y en los minutos siguientes.
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const { admin, user } = await requireUser(req);
    const body = await readJson(req, 1_024) as Body;
    const since = new Date(Date.now() - 10 * 60_000).toISOString();
    const now = new Date().toISOString();

    if (body.kind === 'comment') {
      if (typeof body.commentId !== 'string' || !UUID.test(body.commentId)) return json({ error: 'Valid commentId is required' }, 400);
      const { data: comment, error } = await admin.from('review_comments')
        .update({ notified_at: now })
        .eq('id', body.commentId).eq('user_id', user.id).eq('status', 'published')
        .is('notified_at', null).gte('created_at', since)
        .select('review_id,parent_id,body').maybeSingle();
      if (error) throw error;
      if (!comment) return json({ delivered: 0, deduplicated: true });

      const { data: review, error: reviewError } = await admin.from('reviews')
        .select('user_id,negocio_id').eq('id', comment.review_id).maybeSingle();
      if (reviewError) throw reviewError;
      if (!review) return json({ delivered: 0 });
      const { data: fondita } = await admin.from('negocios').select('id,nombre,owner_id').eq('id', review.negocio_id).maybeSingle();
      // Quien comenta en nombre del negocio (dueño o equipo) firma con el negocio.
      const author = fondita && await canAct(admin, user.id, fondita) ? (fondita.nombre?.trim() || 'El Patio') : await displayName(admin, user.id);

      let parentAuthor: string | null = null;
      if (comment.parent_id) {
        const { data: parent } = await admin.from('review_comments').select('user_id').eq('id', comment.parent_id).maybeSingle();
        parentAuthor = parent?.user_id ?? null;
      }
      // Quien te bloqueó no recibe tus respuestas (28 dic 2026).
      if (parentAuthor && await blocked(admin, parentAuthor, user.id)) parentAuthor = null;
      let delivered = 0;
      if (parentAuthor && parentAuthor !== user.id) {
        delivered += await sendExpoPush(admin, await pushTargets(admin, [parentAuthor], PREFERENCE, true), {
          title: author,
          body: `Te respondió: ${snippet(comment.body)}`,
          data: { type: 'review_comment', patioId: review.negocio_id },
        });
      }
      if (review.user_id !== user.id && review.user_id !== parentAuthor) {
        delivered += await sendExpoPush(admin, await pushTargets(admin, [review.user_id], PREFERENCE, true), {
          title: author,
          body: `Comentó tu reseña: ${snippet(comment.body)}`,
          data: { type: 'review_comment', patioId: review.negocio_id },
        });
      }
      return json({ delivered });
    }

    // Comentario en un aviso especial: al negocio (dueño y equipo) y, si es respuesta, a
    // quien escribió el comentario. Tocarlo abre los comentarios del aviso.
    if (body.kind === 'notice_comment') {
      if (typeof body.commentId !== 'string' || !UUID.test(body.commentId)) return json({ error: 'Valid commentId is required' }, 400);
      const { data: comment, error } = await admin.from('notice_comments')
        .update({ notified_at: now })
        .eq('id', body.commentId).eq('user_id', user.id).eq('status', 'published')
        .is('notified_at', null).gte('created_at', since)
        .select('notice_id,parent_id,body').maybeSingle();
      if (error) throw error;
      if (!comment) return json({ delivered: 0, deduplicated: true });

      const { data: notice } = await admin.from('special_notices').select('negocio_id').eq('id', comment.notice_id).maybeSingle();
      if (!notice) return json({ delivered: 0 });
      const { data: fondita } = await admin.from('negocios').select('id,nombre,owner_id').eq('id', notice.negocio_id).maybeSingle();
      if (!fondita) return json({ delivered: 0 });
      const byBusiness = await canAct(admin, user.id, fondita);
      const author = byBusiness ? (fondita.nombre?.trim() || 'El Patio') : await displayName(admin, user.id);
      const data = { type: 'notice_comment', patioId: notice.negocio_id, noticeId: comment.notice_id };

      let parentAuthor: string | null = null;
      if (comment.parent_id) {
        const { data: parent } = await admin.from('notice_comments').select('user_id').eq('id', comment.parent_id).maybeSingle();
        parentAuthor = parent?.user_id ?? null;
      }
      // Quien te bloqueó no recibe tus respuestas (28 dic 2026).
      if (parentAuthor && await blocked(admin, parentAuthor, user.id)) parentAuthor = null;
      let delivered = 0;
      if (parentAuthor && parentAuthor !== user.id) {
        delivered += await sendExpoPush(admin, await pushTargets(admin, [parentAuthor], PREFERENCE, true), {
          title: author,
          body: `Te respondió: ${snippet(comment.body)}`,
          data,
        });
      }
      const team = byBusiness ? [] : (await teamUserIds(admin, fondita)).filter((id) => id !== user.id && id !== parentAuthor);
      if (team.length) {
        delivered += await sendExpoPush(admin, await pushTargets(admin, team, PREFERENCE, true), {
          title: author,
          body: `Comentó tu aviso: ${snippet(comment.body)}`,
          data,
        });
      }
      return json({ delivered });
    }

    if (body.kind === 'business_reply') {
      if (typeof body.reviewId !== 'string' || !UUID.test(body.reviewId)) return json({ error: 'Valid reviewId is required' }, 400);
      const { data: target, error: targetError } = await admin.from('reviews')
        .select('negocio_id').eq('id', body.reviewId).maybeSingle();
      if (targetError) throw targetError;
      if (!target) return json({ delivered: 0 });
      const { data: fondita, error: fonditaError } = await admin.from('negocios')
        .select('id,nombre,owner_id').eq('id', target.negocio_id).maybeSingle();
      if (fonditaError) throw fonditaError;
      if (!fondita || !(await canAct(admin, user.id, fondita))) return json({ error: 'This Patio does not belong to the current user' }, 403);

      const { data: review, error } = await admin.from('reviews')
        .update({ reply_notified_at: now })
        .eq('id', body.reviewId).not('business_reply', 'is', null)
        .is('reply_notified_at', null).gte('business_replied_at', since)
        .select('user_id,business_reply').maybeSingle();
      if (error) throw error;
      if (!review) return json({ delivered: 0, deduplicated: true });
      if (review.user_id === user.id) return json({ delivered: 0 });
      const delivered = await sendExpoPush(admin, await pushTargets(admin, [review.user_id], PREFERENCE, true), {
        title: fondita.nombre?.trim() || 'El Patio',
        body: `Respondió tu reseña: ${snippet(review.business_reply ?? '')}`,
        data: { type: 'business_reply', patioId: target.negocio_id },
      });
      return json({ delivered });
    }

    if (body.kind === 'follow') {
      if (typeof body.followedId !== 'string' || !UUID.test(body.followedId)) return json({ error: 'Valid followedId is required' }, 400);
      const { data: follow, error } = await admin.from('profile_follows')
        .update({ notified_at: now })
        .eq('follower_id', user.id).eq('followed_id', body.followedId)
        .is('notified_at', null).gte('created_at', since)
        .select('status').maybeSingle();
      if (error) throw error;
      if (!follow) return json({ delivered: 0, deduplicated: true });
      const name = await displayName(admin, user.id);
      const pending = follow.status === 'pending';
      const delivered = await sendExpoPush(admin, await pushTargets(admin, [body.followedId], PREFERENCE, true), {
        title: name,
        body: pending ? 'Quiere seguirte.' : 'Empezó a seguirte.',
        data: { type: pending ? 'follow_request' : 'new_follower', profileId: user.id },
      });
      return json({ delivered });
    }

    // «50 personas guardaron tu lista»: a las 10, 50, 100, 500… y una sola vez (la base
    // aparta la cantidad). Guardar es privado: nunca dice quién (Parco, 8 dic 2026).
    if (body.kind === 'list_saved') {
      if (typeof body.listId !== 'string' || !UUID.test(body.listId)) return json({ error: 'Valid listId is required' }, 400);
      const { data, error } = await admin.rpc('claim_list_milestone', { p_collection_id: body.listId, p_saver: user.id });
      if (error) throw error;
      const reached = Array.isArray(data) ? data[0] : data;
      if (!reached) return json({ delivered: 0 });
      const delivered = await sendExpoPush(admin, await pushTargets(admin, [reached.owner_id], PREFERENCE, true), {
        title: reached.title,
        body: `${Number(reached.milestone).toLocaleString('es-MX')} personas guardaron tu lista.`,
        data: { type: 'list_milestone', listId: body.listId },
      });
      return json({ delivered });
    }

    return json({ error: 'Unsupported notification kind' }, 400);
  } catch (error) {
    return errorResponse(error, 'No pudimos enviar el aviso.');
  }
});
