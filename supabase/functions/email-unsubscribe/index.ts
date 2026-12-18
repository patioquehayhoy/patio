import { createClient } from 'npm:@supabase/supabase-js@2';
import { SCOPE_COLUMN, type EmailScope, validUnsubscribe } from '../_shared/email.ts';

// «Dejar de recibir estos correos» (16 dic 2026): el enlace del pie de cada correo y el botón
// de baja de Gmail y Yahoo (List-Unsubscribe-Post, RFC 8058). Sin sesión: el enlace va firmado
// (_shared/email.ts). Apaga solo ese tipo de correo; se vuelve a encender en Patio ›
// Notificaciones › Correo. Supabase no sirve páginas desde sus funciones: responde texto.

const NAMES: Record<EmailScope, string> = { news: 'Novedades de Patio', social: 'Amigos y sugerencias', tips: 'Consejos para tu negocio' };

function text(body: string, status = 200): Response {
  return new Response(body, { status, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
}

Deno.serve(async (req) => {
  if (req.method !== 'GET' && req.method !== 'POST') return text('Método no permitido', 405);
  // El cuerpo de la baja de un toque se lee completo antes de contestar.
  if (req.method === 'POST') await req.text().catch(() => '');
  try {
    const params = new URL(req.url).searchParams;
    const userId = params.get('u') ?? '';
    const scope = params.get('t') ?? '';
    const signature = params.get('s') ?? '';
    if (!(await validUnsubscribe(userId, scope, signature))) return text('Este enlace no es válido. Puedes apagar los correos en Patio › Notificaciones.', 400);

    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return text('No pudimos hacer el cambio. Inténtalo más tarde.', 503);
    const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
    const column = SCOPE_COLUMN[scope as EmailScope];
    const { error } = await admin.from('notification_preferences')
      .upsert({ user_id: userId, [column]: false, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    if (error) {
      console.error('email-unsubscribe', error.message);
      return text('No pudimos hacer el cambio. Inténtalo más tarde.', 500);
    }
    return text(`Listo: ya no te mandaremos «${NAMES[scope as EmailScope]}». Puedes volver a encenderlos en Patio › Notificaciones › Correo.`);
  } catch (error) {
    console.error('email-unsubscribe', error instanceof Error ? error.message : error);
    return text('No pudimos hacer el cambio. Inténtalo más tarde.', 500);
  }
});
