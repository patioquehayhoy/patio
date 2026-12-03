import { useLocalSearchParams } from 'expo-router';

import { CaptionText, CommentsCaption, CommentsScreen } from '@/components/comments-screen';
import { reportContent } from '@/lib/content-safety';
import { getFonditaId } from '@/lib/menu-store';
import {
  deleteNoticeComment, getNoticeComments, getNoticeForComments, isRealNotice, postNoticeComment, setNoticeCommentLike, type NoticeComment,
} from '@/lib/notice-comments';
import { commentTimeLabel } from '@/lib/review-comments';

// Comentarios del aviso especial, como los de un post (Parco, 3 dic 2026): arriba el aviso
// con el nombre del lugar, debajo la conversación y el campo fijo abajo
// (components/comments-screen, la misma pantalla que los de una reseña). El negocio
// responde con su nombre y puede quitar comentarios de su aviso.
export default function NoticeCommentsScreen() {
  const params = useLocalSearchParams<{ id: string; lugar: string; nombre?: string; texto?: string; hora?: string; propio?: string }>();
  const noticeId = String(params.id ?? '');
  const placeId = String(params.lugar ?? '');
  const own = params.propio === '1' || (!!placeId && getFonditaId() === placeId);
  const known = params.texto
    ? { body: String(params.texto), createdAt: String(params.hora ?? new Date().toISOString()), placeName: String(params.nombre ?? 'Patio') }
    : null;
  const placeName = known?.placeName ?? String(params.nombre ?? 'Patio');
  const real = isRealNotice(noticeId);
  const captionOf = (notice: { body: string; createdAt: string; placeName: string }) => (
    <CommentsCaption title={notice.placeName}>
      <CaptionText body={notice.body} meta={commentTimeLabel(notice.createdAt)} />
    </CommentsCaption>
  );

  return (
    <CommentsScreen<NoticeComment>
      initialCaption={known ? captionOf(known) : null}
      source={{
        load: async () => {
          const [head, comments] = await Promise.all([
            known || !real ? Promise.resolve(known) : getNoticeForComments(noticeId, placeId),
            getNoticeComments(noticeId, { id: placeId, name: placeName }),
          ]);
          return head ? { caption: captionOf(head), comments } : null;
        },
        post: (body, parentId) => postNoticeComment({ id: noticeId, placeId, placeName }, body, { parentId, asBusiness: own }),
        remove: (comment) => deleteNoticeComment(noticeId, comment.id),
        like: (comment, liked) => setNoticeCommentLike(noticeId, comment.id, liked),
        report: (comment, reason) => reportContent('notice_comment', comment.id, reason),
        canReply: () => true,
        canDelete: (comment) => comment.mine || own,
        canReport: (comment) => real && !comment.mine,
        returnTo: `/aviso/${noticeId}?lugar=${placeId}`,
        emptyBody: own ? 'Aquí aparece lo que te escriban sobre este aviso.' : 'Escribe el primero.',
        missing: { icon: 'megaphone-outline', title: 'Este aviso ya no está', body: 'Los avisos duran 24 horas en la ficha del lugar.' },
      }}
    />
  );
}
