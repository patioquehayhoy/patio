// «Me gusta» y conversaciones de ejemplo de las reseñas «Dev» (solo en desarrollo): los
// mismos números en la ficha y en las reseñas del perfil de esa persona.

export type DemoThreadReply = {
  id: string;
  author: string;
  body: string;
  likes: number;
  patio?: boolean;
  parentId?: string;
  timeLabel?: string;
};

const isDemoAuthor = (userId: string) => userId.startsWith('demo-');

export function demoReviewLikes(review: { userId: string; stars: number; photos?: { url: string }[] }): number {
  // Caso límite de «me gusta» en una foto (Cocina Grande Dev 6).
  if (review.photos?.[0]?.url.endsWith('v=dev6-0')) return 12480;
  if (review.userId === 'demo-critical-1') return 14;
  if (review.userId === 'demo-critical-2') return 6;
  if (!isDemoAuthor(review.userId)) return 0;
  // Muchos «me gusta» en las buenas y pocos en las demás (21 dic 2026), siempre los mismos por persona.
  const hash = [...review.userId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return review.stars >= 4 ? 18 + (hash % 47) : 2 + (hash % 9);
}

const SYNTHETIC_THREAD_NAMES = ['Mariana L.', 'Diego M.', 'Sofía R.', 'Carlos N.', 'Pilar N.', 'Jorge A.'];
const SYNTHETIC_THREAD_COMMENTS = {
  positive: [
    'También nos gustó mucho; las porciones estuvieron muy bien.',
    '¿Ese platillo está disponible todos los días?',
    'Fuimos el fin de semana y mantuvieron la misma calidad.',
    'Lo guardé para regresar con mi familia.',
  ],
  critical: [
    'Nos pasó algo parecido con el tiempo de espera.',
    'Cuando fuimos ya habían corregido ese detalle.',
    'Ojalá actualicen el menú antes de abrir.',
    'La última visita estuvo mejor que la anterior.',
  ],
};

function syntheticThreadFor(userId: string, patioName: string, stars: number): DemoThreadReply[] {
  const hash = [...userId].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const count = 2 + (hash % 4);
  const comments = stars >= 4 ? SYNTHETIC_THREAD_COMMENTS.positive : SYNTHETIC_THREAD_COMMENTS.critical;
  const thread: DemoThreadReply[] = [];
  for (let index = 0; index < count; index += 1) {
    const patioReply = index === 1 && hash % 3 !== 1;
    thread.push({
      id: `${userId}-generated-${index}`,
      author: patioReply ? patioName : SYNTHETIC_THREAD_NAMES[(hash + index) % SYNTHETIC_THREAD_NAMES.length],
      body: patioReply
        ? (stars >= 4 ? 'Gracias por compartirlo. Confirmamos disponibilidad cada mañana en el menú.' : 'Gracias por avisarnos. Ya revisamos este punto con el equipo y estamos dando seguimiento.')
        : comments[(hash + index) % comments.length],
      likes: (hash + index * 5) % 17,
      patio: patioReply,
      timeLabel: index === 0 ? '35 min' : `${index + 1} h`,
    });
  }
  return thread;
}

/** La conversación de ejemplo de una reseña (sin la respuesta oficial del negocio). */
export function demoReviewThread(review: { userId: string; stars: number }, key: string, patioName: string): DemoThreadReply[] {
  if (review.userId === 'demo-critical-1') return [
    { id: `${key}-1`, author: 'Mariana L.', body: 'El domingo el caldo también llegó tibio.', likes: 5 },
    { id: `${key}-2`, author: 'Carlos N.', body: 'La carne estaba más dura que otras veces.', likes: 3 },
    { id: `${key}-3`, author: patioName, body: 'Gracias por avisarnos. Revisamos temperatura y cocción con cocina.', likes: 11, patio: true },
    { id: `${key}-4`, author: 'Sofía R.', body: 'Fuimos el martes y ya estaba caliente otra vez.', likes: 8 },
  ];
  if (review.userId === 'demo-critical-2') return [
    { id: `${key}-1`, author: 'Diego M.', body: 'Nos ofrecieron dos platos distintos a los publicados.', likes: 2 },
    { id: `${key}-2`, author: patioName, body: 'Ya corregimos el menú publicado para que coincida con cocina.', likes: 7, patio: true },
    { id: `${key}-3`, author: 'Ana P.', body: 'Por la tarde ya aparecía actualizado.', likes: 4 },
  ];
  if (review.userId === 'demo-established-1') return [
    { id: `${key}-1`, author: 'Jorge A.', body: 'El chamorro también es lo que más pedimos.', likes: 12 },
    { id: `${key}-2`, author: 'Pilar N.', body: '¿Lo sirven todos los días o sólo el fin de semana?', likes: 6 },
    { id: `${key}-3`, author: 'Fernanda T.', body: 'Yo lo he visto de jueves a domingo; el domingo todavía alcanzamos a las tres.', likes: 9, parentId: `${key}-2` },
    { id: `${key}-4`, author: patioName, body: 'Confirmamos: está en la carta de jueves a domingo, sujeto a disponibilidad.', likes: 18, patio: true, parentId: `${key}-2` },
    { id: `${key}-5`, author: 'Mariana L.', body: 'Las enmoladas también valen mucho la pena.', likes: 7 },
  ];
  return isDemoAuthor(review.userId) ? syntheticThreadFor(review.userId, patioName, review.stars) : [];
}
