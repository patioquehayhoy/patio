// A dónde lleva tocar un aviso. Solo destinos conocidos: un aviso nunca abre
// una ruta arbitraria.
export type NotificationRoute =
  | { pathname: '/patio/[id]'; params: { id: string } }
  | { pathname: '/foodie/[id]'; params: { id: string } }
  | { pathname: '/coleccion-publica/[id]'; params: { id: string } }
  | { pathname: '/resena/[id]'; params: { id: string } }
  | { pathname: '/aviso/[id]'; params: { id: string; lugar: string } }
  | { pathname: '/menu-editar'; params: { desde: 'ultimo' } }
  | { pathname: '/avisar'; params: { tipo: 'closed'; auto: '1' } }
  | { pathname: '/notificaciones' | '/historial' | '/explorar' | '/hoy' | '/resenas' | '/favoritos' | '/mi-patio' };

// `/favoritos`: el resumen de los lugares que sigues (varios lugares).
const ROUTES = new Set(['/notificaciones', '/historial', '/explorar', '/hoy', '/resenas', '/favoritos', '/mi-patio']);

export function routeForNotification(data: Record<string, unknown> | null | undefined): NotificationRoute | null {
  if (!data) return null;
  if (data.type === 'follow_request') return { pathname: '/notificaciones' };
  // Negocio (2026-11-21): cada aviso lleva a donde se hace lo que pide, sin
  // pasos de más. «¿Ya publicaste?» abre el editor con tu último menú listo
  // (cambias lo que no hay y «Publicar»); «Nueva reseña · Toca para
  // responder» abre Actividad, donde se responde, no tu ficha.
  if (data.type === 'publish_reminder') return { pathname: '/menu-editar', params: { desde: 'ultimo' } };
  // Carta fija, «¿Siguen igual tus precios?»: abre el menú con su carta para ajustarla.
  if (data.type === 'prices_check') return { pathname: '/menu-editar', params: { desde: 'ultimo' } };
  if (data.type === 'review_received') return { pathname: '/resenas' };
  // «¿Qué te pareció?» después de una visita real: abre la reseña del lugar.
  if (data.type === 'visit_review' && typeof data.patioId === 'string' && data.patioId) {
    return { pathname: '/resena/[id]', params: { id: data.patioId } };
  }
  // Un comentario en el aviso especial (o una respuesta): abre sus comentarios.
  if (data.type === 'notice_comment' && typeof data.noticeId === 'string' && data.noticeId && typeof data.patioId === 'string' && data.patioId) {
    return { pathname: '/aviso/[id]', params: { id: data.noticeId, lugar: data.patioId } };
  }
  if (data.type === 'new_follower' && typeof data.profileId === 'string' && data.profileId) {
    return { pathname: '/foodie/[id]', params: { id: data.profileId } };
  }
  // «50 personas guardaron tu lista»: abre tu lista como la ven los demás, con cuántos la guardaron.
  if (data.type === 'list_milestone' && typeof data.listId === 'string' && data.listId) {
    return { pathname: '/coleccion-publica/[id]', params: { id: data.listId } };
  }
  if (typeof data.patioId === 'string' && data.patioId) return { pathname: '/patio/[id]', params: { id: data.patioId } };
  if (typeof data.route === 'string' && ROUTES.has(data.route)) return { pathname: data.route as '/notificaciones' | '/historial' | '/explorar' | '/hoy' | '/favoritos' };
  return null;
}
