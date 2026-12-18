import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders, errorResponse, HttpError, json, readJson } from '../_shared/http.ts';
import { appLink, type EmailContent, type EmailScope, hasEmailProvider, renderEmail, sendEmail, unsubscribeUrl } from '../_shared/email.ts';

// Correos de Patio (16 dic 2026; docs/CRECIMIENTO_2026-12-16.md). Los llama pg_cron cada día
// a las 11 am (migración 20261216100000) con el secreto de Vault. Cada correo sale una sola
// vez (email_log) y solo si su llave está encendida (Notificaciones › Correo):
//   tips:   el negocio en su día 1, 3 y 7; «Ganaste un mes de Pro».
//   social: «Se unió con tu invitación»; los lunes, «Sugerencias para ti» y lo que pasó en tus
//           reseñas (solo a quien no abrió Patio esos días).
//   news:   las novedades de email_campaigns, por grupo.
// Sin RESEND_API_KEY no manda nada: cuenta lo que mandaría (`dry`). El texto es provisional:
// la voz la pone Parco.

const MAX_PER_RUN = 800;

function sameSecret(a: string, b: string): boolean {
  const left = new TextEncoder().encode(a);
  const right = new TextEncoder().encode(b);
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let index = 0; index < left.length; index++) diff |= left[index] ^ right[index];
  return diff === 0;
}

const isMonday = (now: Date) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short' }).format(now) === 'Mon';
const cdmxDay = (now: Date) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
const firstName = (name: string | null | undefined) => (name ?? '').trim().split(/\s+/)[0] ?? '';
const plural = (count: number, one: string, many: string) => `${count.toLocaleString('es-MX')} ${count === 1 ? one : many}`;

type Prefs = { news: boolean; social: boolean; tips: boolean };
type Draft = Omit<EmailContent, 'to' | 'unsubscribeUrl'> & { subject: string };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  try {
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) throw new HttpError(503, 'El servicio no está disponible');
    const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });

    const token = req.headers.get('Authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1] ?? '';
    const { data: expected, error: secretError } = await admin.rpc('cron_secret');
    if (secretError) throw secretError;
    if (typeof expected !== 'string' || expected.length < 32 || !sameSecret(token, expected)) throw new HttpError(401, 'Unauthorized');
    const body = await readJson(req, 512) as { dry?: unknown };
    const dry = body.dry === true || !hasEmailProvider();
    const now = new Date();
    const counts: Record<string, number> = {};
    let total = 0;

    const prefsCache = new Map<string, Prefs>();
    const prefsOf = async (userId: string): Promise<Prefs> => {
      const cached = prefsCache.get(userId);
      if (cached) return cached;
      const { data } = await admin.from('notification_preferences').select('*').eq('user_id', userId).maybeSingle();
      const prefs = { news: data?.email_news ?? true, social: data?.email_social ?? true, tips: data?.email_tips ?? true };
      prefsCache.set(userId, prefs);
      return prefs;
    };

    // Una persona, un tipo y una referencia: sale una vez. En `dry` solo se cuenta.
    const deliver = async (userId: string, kind: string, ref: string, scope: EmailScope, draft: () => Promise<Draft | null> | Draft | null) => {
      if (total >= MAX_PER_RUN) return;
      if (!(await prefsOf(userId))[scope]) return;
      const { count } = await admin.from('email_log').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('kind', kind).eq('ref', ref);
      if (count) return;
      const content = await draft();
      if (!content) return;
      total += 1;
      counts[kind] = (counts[kind] ?? 0) + 1;
      if (dry) return;
      const { data: userData } = await admin.auth.admin.getUserById(userId);
      const to = userData?.user?.email;
      if (!to || userData.user?.is_anonymous) return;
      const { error: claimError } = await admin.from('email_log').insert({ user_id: userId, kind, ref });
      if (claimError) return; // otra corrida ya lo tomó
      const link = await unsubscribeUrl(userId, scope);
      const { html, text } = renderEmail({ ...content, to, unsubscribeUrl: link });
      const sent = await sendEmail({ to, subject: content.subject, html, text, unsubscribeUrl: link });
      if (!sent) await admin.from('email_log').update({ status: 'error' }).eq('user_id', userId).eq('kind', kind).eq('ref', ref);
    };

    // ── El negocio en su primera semana ──
    const { data: onboarding, error: onboardingError } = await admin.rpc('email_business_onboarding');
    if (onboardingError) throw onboardingError;
    for (const place of (onboarding ?? []) as { user_id: string; negocio_id: string; negocio_name: string; day: number; published: boolean }[]) {
      const name = place.negocio_name;
      if (place.day === 1 && !place.published) {
        await deliver(place.user_id, 'negocio_dia_1', place.negocio_id, 'tips', () => ({
          subject: 'Tu primer menú en Patio, en un minuto',
          preview: 'Tómale foto a tu pizarrón y Patio lo escribe por ti.',
          title: 'Tu primer menú, en un minuto',
          paragraphs: [
            `Toma una foto del pizarrón o de la hoja de ${name} y Patio escribe cada platillo con su precio. Revisas, cambias lo que no hay y publicas.`,
            'Al publicarlo, lo ve quien te sigue y quien busca comer cerca.',
          ],
          button: { label: 'Publicar el menú', url: appLink('hoy') },
          why: 'Te llegó porque abriste tu negocio en Patio esta semana.',
        }));
      } else if (place.day === 3) {
        await deliver(place.user_id, 'negocio_dia_3', place.negocio_id, 'tips', () => ({
          subject: 'Que tus clientes te sigan en Patio',
          preview: 'Comparte tu ficha y te encuentran cada día.',
          title: 'Que tus clientes te sigan',
          paragraphs: [
            `Comparte la ficha de ${name} por WhatsApp o pon la imagen de tu menú en tus estados. Quien te sigue sabe qué hay hoy sin preguntarte.`,
          ],
          button: { label: 'Compartir mi ficha', url: appLink('mi-patio') },
          why: 'Te llegó porque abriste tu negocio en Patio esta semana.',
        }));
      } else if (place.day === 7) {
        await deliver(place.user_id, 'negocio_dia_7', place.negocio_id, 'tips', () => ({
          subject: 'Avisa cuando algo cambie',
          preview: 'Hoy no abres, se acabó algo o tienes promoción: avísalo de un toque.',
          title: 'Avisa cuando algo cambie',
          paragraphs: [
            'Si hoy no abres, si se acabó un platillo o si tienes una promoción, avísalo desde el «+». Les llega a quienes te siguen.',
          ],
          button: { label: 'Abrir Patio', url: appLink('crear') },
          why: 'Te llegó porque abriste tu negocio en Patio hace una semana.',
        }));
      }
    }

    // ── Invitaciones: quien llegó con tu código y los meses de Pro ──
    const since = new Date(now.getTime() - 3 * 86_400_000).toISOString();
    const { data: claimed, error: claimedError } = await admin.from('referrals').select('id,inviter_id,invitee_id').gte('claimed_at', since);
    if (claimedError) throw claimedError;
    // Quien invita gana su mes solo si es dueño principal de un negocio (migración 20261216100000).
    const ownsBusiness = async (userId: string) => {
      const { count } = await admin.from('marcas').select('id', { count: 'exact', head: true }).eq('propietario_principal', userId);
      return !!count;
    };
    for (const referral of (claimed ?? []) as { id: string; inviter_id: string; invitee_id: string }[]) {
      await deliver(referral.inviter_id, 'invitacion_aceptada', referral.id, 'social', async () => {
        const { data: profile } = await admin.from('user_profiles').select('display_name').eq('user_id', referral.invitee_id).maybeSingle();
        const { data: place } = await admin.from('negocios').select('nombre').eq('owner_id', referral.invitee_id).order('created_at').limit(1).maybeSingle();
        const who = place?.nombre?.trim() || profile?.display_name?.trim() || 'Alguien';
        const both = !!place && await ownsBusiness(referral.inviter_id);
        return {
          subject: `${who} se unió a Patio con tu invitación`,
          preview: place ? `Cuando publique su menú tres días, ${both ? 'ganan' : 'gana'} un mes de Pro.` : 'Ya pueden seguirse.',
          title: `${who} se unió con tu invitación`,
          paragraphs: [place
            ? `Cuando publique su menú tres días distintos, ${both ? 'los dos ganan' : 'gana'} un mes de Patio Pro.`
            : 'Ya pueden seguirse y ver los lugares que cada quien recomienda.'],
          button: { label: 'Abrir Patio', url: appLink() },
          why: 'Te llegó porque compartiste tu código de Patio.',
        };
      });
    }
    const { data: rewards, error: rewardsError } = await admin.from('referral_rewards').select('id,user_id,days,referral_id').gte('created_at', since);
    if (rewardsError) throw rewardsError;
    for (const reward of (rewards ?? []) as { id: string; user_id: string; days: number; referral_id: string }[]) {
      await deliver(reward.user_id, 'invitacion_premio', reward.id, 'tips', async () => {
        // El mismo premio llega a los dos lados: a quien usó el código y a quien lo compartió.
        const { data: referral } = await admin.from('referrals').select('invitee_id').eq('id', reward.referral_id).maybeSingle();
        const invited = referral?.invitee_id === reward.user_id;
        const days = plural(reward.days, 'día', 'días');
        return {
          subject: 'Ganaste un mes de Patio Pro',
          preview: invited ? 'Publicaste tu menú tres días: el mes es tuyo.' : 'Gracias por traer a otro negocio a Patio.',
          title: 'Ganaste un mes de Patio Pro',
          paragraphs: [invited
            ? `Publicaste tu menú tres días con el código que te compartieron. Tienes ${days} de Pro: cuándo hay más interés, más lecturas con foto y tus estadísticas completas.`
            : `Un negocio que llegó con tu código ya publica su menú. Tienes ${days} de Pro: cuándo hay más interés, más lecturas con foto y tus estadísticas completas.`],
          button: { label: 'Ver mi plan', url: appLink('plan') },
          why: invited ? 'Te llegó porque usaste un código de Patio.' : 'Te llegó porque compartiste tu código de Patio.',
        };
      });
    }

    // ── Los lunes: lo que pasó en tus reseñas y personas que quizá conozcas ──
    if (isMonday(now)) {
      const week = cdmxDay(now);
      const weekAgo = new Date(now.getTime() - 7 * 86_400_000).toISOString();
      const { data: activity, error: activityError } = await admin.rpc('email_review_activity', { p_since: weekAgo });
      if (activityError) throw activityError;
      for (const item of (activity ?? []) as { user_id: string; likes: number; comments: number }[]) {
        await deliver(item.user_id, 'resenas_semana', week, 'social', () => {
          const parts = [
            item.likes ? `a ${plural(Number(item.likes), 'persona le gustó', 'personas les gustó')} lo que escribiste` : '',
            item.comments ? `tienes ${plural(Number(item.comments), 'comentario nuevo', 'comentarios nuevos')}` : '',
          ].filter(Boolean);
          if (!parts.length) return null;
          const sentence = parts.join(' y ');
          return {
            subject: 'Esta semana en tus reseñas',
            preview: sentence[0].toUpperCase() + sentence.slice(1),
            title: 'Esta semana en tus reseñas',
            paragraphs: [`${sentence[0].toUpperCase()}${sentence.slice(1)}.`],
            button: { label: 'Ver en Patio', url: appLink('notificaciones') },
            why: 'Te llegó porque escribiste reseñas en Patio.',
          };
        });
      }

      const { data: targets, error: targetsError } = await admin.rpc('email_suggestion_targets', { p_limit: 300 });
      if (targetsError) throw targetsError;
      for (const target of (targets ?? []) as { user_id: string }[]) {
        await deliver(target.user_id, 'sugerencias', week, 'social', async () => {
          const { data: suggested } = await admin.rpc('people_you_may_know_for', { p_user: target.user_id, p_limit: 3 });
          const items = (suggested ?? []) as { user_id: string; display_name: string; handle: string | null; avatar_url: string | null; reason: string }[];
          if (!items.length) return null;
          const { data: me } = await admin.from('user_profiles').select('display_name').eq('user_id', target.user_id).maybeSingle();
          const names = items.slice(0, 2).map((person) => firstName(person.display_name)).filter(Boolean);
          const hello = firstName(me?.display_name);
          return {
            subject: names.length > 1 ? `${names[0]}, ${names[1]} y más personas en Patio` : names.length ? `${names[0]} está en Patio` : 'Personas que quizá conozcas en Patio',
            preview: 'Mira qué lugares recomiendan.',
            title: hello ? `${hello}, mira quién está en Patio` : 'Mira quién está en Patio',
            paragraphs: ['Síguelas para ver los lugares que guardan y lo que opinan.'],
            button: { label: 'Abrir Patio', url: appLink('personas') },
            people: {
              label: 'Sugerencias para ti',
              seeAll: { label: 'Ver todo', url: appLink('personas') },
              items: items.map((person) => ({ name: person.display_name, sub: person.reason, avatarUrl: person.avatar_url, url: appLink(`foodie/${person.user_id}`) })),
            },
            why: 'Te llegó porque tienes un perfil en Patio.',
          };
        });
      }
    }

    // ── Novedades por grupo (email_campaigns) ──
    const monthAgo = new Date(now.getTime() - 30 * 86_400_000).toISOString();
    const { data: campaigns, error: campaignsError } = await admin.from('email_campaigns')
      .select('key,subject,title,body,button_label,button_url').lte('send_after', now.toISOString()).gte('send_after', monthAgo);
    if (campaignsError) throw campaignsError;
    for (const campaign of (campaigns ?? []) as { key: string; subject: string; title: string; body: string; button_label: string | null; button_url: string | null }[]) {
      const { data: audience, error: audienceError } = await admin.rpc('email_campaign_audience', { p_key: campaign.key, p_limit: 500 });
      if (audienceError) throw audienceError;
      for (const person of (audience ?? []) as { user_id: string }[]) {
        await deliver(person.user_id, 'campaign', campaign.key, 'news', () => ({
          subject: campaign.subject,
          preview: campaign.body.split('\n')[0].slice(0, 110),
          title: campaign.title,
          paragraphs: campaign.body.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean),
          button: campaign.button_label && campaign.button_url ? { label: campaign.button_label, url: campaign.button_url } : undefined,
          why: 'Te llegó porque tienes cuenta en Patio y las novedades encendidas.',
        }));
      }
    }

    return json({ dry, total, counts });
  } catch (error) {
    return errorResponse(error, 'No pudimos mandar los correos.');
  }
});
