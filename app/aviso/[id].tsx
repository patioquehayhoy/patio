import { useLocalSearchParams } from 'expo-router';
import { useRef } from 'react';

import { CommentsPanel } from '@/components/comments-panel';
import { reportContent } from '@/lib/content-safety';
import { getFonditaId } from '@/lib/menu-store';
import {
  deleteNoticeComment, getNoticeComments, getNoticeForComments, isRealNotice, postNoticeComment, setNoticeCommentLike, type NoticeComment,
} from '@/lib/notice-comments';

// Comentarios del aviso especial (Parco, 3 dic 2026): el panel de comentarios
// (components/comments-panel), a pantalla completa, como Facebook. El negocio responde con su
// nombre y puede quitar comentarios de su aviso. Al llegar desde la notificación
// «Comentó tu aviso» se confirma que el aviso siga vivo.
export default function NoticeCommentsScreen() {
  const params = useLocalSearchParams<{ id: string; lugar: string; nombre?: string; propio?: string }>();
  const noticeId = String(params.id ?? '');
  const placeId = String(params.lugar ?? '');
  // Desde la notificación solo llega el id: el nombre del lugar se lee con el aviso.
  const placeName = useRef(String(params.nombre ?? 'Patio'));
  const own = params.propio === '1' || (!!placeId && getFonditaId() === placeId);
  const real = isRealNotice(noticeId);

  return (
    <CommentsPanel<NoticeComment>
      source={{
        load: async () => {
          if (real && !params.nombre) {
            const head = await getNoticeForComments(noticeId, placeId);
            if (!head) return null;
            placeName.current = head.placeName;
          }
          return getNoticeComments(noticeId, { id: placeId, name: placeName.current });
        },
        post: (body, parentId) => postNoticeComment({ id: noticeId, placeId, placeName: placeName.current }, body, { parentId, asBusiness: own }),
        remove: (comment) => deleteNoticeComment(noticeId, comment.id),
        like: (comment, liked) => setNoticeCommentLike(noticeId, comment.id, liked),
        report: async (comment, reason) => { await reportContent('notice_comment', comment.id, reason); },
        canReply: () => true,
        canDelete: (comment) => comment.mine || own,
        canReport: (comment) => real && !comment.mine,
        returnTo: `/aviso/${noticeId}?lugar=${placeId}`,
        emptyBody: own ? 'Aquí sale lo que te escriban sobre este aviso.' : 'Todavía no hay comentarios.',
        missing: { icon: 'megaphone-outline', title: 'Este aviso ya no está', body: 'Los avisos duran 24 horas en la ficha del lugar.' },
      }}
    />
  );
}
