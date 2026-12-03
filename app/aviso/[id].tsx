import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CommentComposer, CommentItem, CommentList, CommentReplies } from '@/components/comment-thread';
import { EmptyState } from '@/components/empty-state';
import { Group } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { NavBar } from '@/components/nav-bar';
import { reportContent, writeErrorMessage, type ReportReason } from '@/lib/content-safety';
import { getFonditaId } from '@/lib/menu-store';
import {
  deleteNoticeComment, getNoticeComments, getNoticeForComments, isRealNotice, postNoticeComment, setNoticeCommentLike, type NoticeComment,
} from '@/lib/notice-comments';
import { CommentSignInRequiredError, commentTimeLabel } from '@/lib/review-comments';
import { Layout, Press, useTheme, type Theme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

const isAccountId = (id?: string) => !!id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

// Comentarios del aviso especial, como los de un post (Parco, 3 dic 2026): arriba el aviso
// con el nombre del lugar, debajo la conversación (la misma pieza que en las reseñas) y el
// campo fijo abajo. El negocio responde con su nombre y puede quitar comentarios de su aviso.
export default function NoticeCommentsScreen() {
  const params = useLocalSearchParams<{ id: string; lugar: string; nombre?: string; texto?: string; hora?: string; propio?: string }>();
  const noticeId = String(params.id ?? '');
  const placeId = String(params.lugar ?? '');
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const own = params.propio === '1' || (!!placeId && getFonditaId() === placeId);
  const [caption, setCaption] = useState<{ body: string; createdAt: string; placeName: string } | null>(
    params.texto ? { body: String(params.texto), createdAt: String(params.hora ?? new Date().toISOString()), placeName: String(params.nombre ?? 'Patio') } : null,
  );
  const [comments, setComments] = useState<NoticeComment[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'missing'>('loading');
  const [draft, setDraft] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ parentId: string; author: string } | null>(null);
  const [sending, setSending] = useState(false);
  const scroll = useRef<ScrollView>(null);
  const captionRef = useRef(caption);
  captionRef.current = caption;
  const placeName = caption?.placeName ?? String(params.nombre ?? 'Patio');

  const load = useCallback(async () => {
    const known = captionRef.current;
    try {
      const [head, list] = await Promise.all([
        known || !isRealNotice(noticeId) ? Promise.resolve(known) : getNoticeForComments(noticeId, placeId),
        getNoticeComments(noticeId, { id: placeId, name: known?.placeName ?? String(params.nombre ?? 'Patio') }),
      ]);
      if (!head) { setState('missing'); return; }
      setCaption(head);
      setComments(list);
      setState('ready');
    } catch {
      setState((current) => (current === 'ready' ? current : 'error'));
    }
  }, [noticeId, placeId, params.nombre]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const askToSignIn = () => router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/aviso/${noticeId}?lugar=${placeId}` } });

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const saved = await postNoticeComment({ id: noticeId, placeId, placeName }, body, { parentId: replyingTo?.parentId, asBusiness: own });
      setComments((current) => [...current, saved]);
      setDraft('');
      setReplyingTo(null);
      if (!saved.parentId) requestAnimationFrame(() => scroll.current?.scrollToEnd({ animated: true }));
    } catch (error) {
      if (error instanceof CommentSignInRequiredError) { askToSignIn(); return; }
      if ((error as { code?: string })?.code === '42501') {
        Alert.alert(noWidow('Completa tu perfil para comentar'), noWidow('Tu nombre aparece junto a lo que publicas en Patio.'), [
          { text: 'Ahora no', style: 'cancel' },
          { text: 'Completar', onPress: () => router.push('/perfil-comunidad') },
        ]);
        return;
      }
      Alert.alert(noWidow('No se publicó tu comentario'), noWidow(writeErrorMessage(error, 'Revisa tu conexión e inténtalo de nuevo.')));
    } finally {
      setSending(false);
    }
  };

  const toggleLike = (comment: NoticeComment) => {
    const next = !comment.liked;
    const patch = (liked: boolean) => setComments((current) => current.map((item) => (item.id === comment.id
      ? { ...item, liked, likes: Math.max(0, item.likes + (liked ? 1 : -1)) }
      : item)));
    patch(next);
    setNoticeCommentLike(noticeId, comment.id, next).catch((error) => {
      patch(!next);
      if (error instanceof CommentSignInRequiredError) askToSignIn();
    });
  };

  const remove = (comment: NoticeComment) => {
    Alert.alert(noWidow('¿Eliminar comentario?'), noWidow('Se borra para todos, con sus respuestas.'), [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          deleteNoticeComment(noticeId, comment.id)
            .then(() => setComments((current) => current.filter((item) => item.id !== comment.id && item.parentId !== comment.id)))
            .catch(() => Alert.alert(noWidow('No se eliminó'), noWidow('Revisa tu conexión e inténtalo de nuevo.')));
        },
      },
    ]);
  };

  const report = (comment: NoticeComment) => {
    const sendReport = (reason: ReportReason) => {
      reportContent('notice_comment', comment.id, reason)
        .then(() => Alert.alert(noWidow('Gracias por avisarnos'), noWidow('Revisaremos este comentario.')))
        .catch((error: Error) => {
          if (/Inicia sesión/.test(error.message)) askToSignIn();
          else Alert.alert(noWidow('No se envió el reporte'), noWidow(error.message));
        });
    };
    Alert.alert(noWidow('Reportar comentario'), noWidow('¿Qué tiene de malo?'), [
      { text: 'Ofensivo o abuso', onPress: () => sendReport('abuse') },
      { text: 'Spam o publicidad', onPress: () => sendReport('spam') },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const real = isRealNotice(noticeId);
  const renderComment = (comment: NoticeComment, parentId: string) => (
    <CommentItem
      key={comment.id}
      author={comment.author}
      body={comment.body}
      timeLabel={commentTimeLabel(comment.createdAt)}
      mine={comment.mine}
      byPatio={comment.byPatio}
      like={{ count: comment.likes, mine: comment.liked }}
      onLike={() => toggleLike(comment)}
      onOpenAuthor={!comment.mine && !comment.byPatio && isAccountId(comment.userId)
        ? () => router.push({ pathname: '/foodie/[id]', params: { id: comment.userId } })
        : undefined}
      onReply={() => { setReplyingTo({ parentId, author: comment.author }); setDraft(''); }}
      onDelete={comment.mine || own ? () => remove(comment) : undefined}
      onReport={real && !comment.mine ? () => report(comment) : undefined}
    />
  );
  const roots = comments.filter((comment) => !comment.parentId);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar title="Comentarios" onBack={() => router.back()} icon="close" backLabel="Cerrar" />
      {state === 'error' ? (
        <LoadError title="No pudimos abrir los comentarios" onRetry={() => { setState('loading'); void load(); }} />
      ) : state === 'missing' ? (
        <EmptyState icon="megaphone-outline" title="Este aviso ya no está" body={noWidow('Los avisos duran 24 horas en la ficha del lugar.')} />
      ) : (
        <>
          <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
            {!!caption && (
              <Group padded>
                <Text style={s.place} allowFontScaling={true}>{noWidow(caption.placeName)}</Text>
                <Text style={s.body} allowFontScaling={true}>{noWidow(caption.body)}</Text>
                <Text style={s.time} allowFontScaling={true}>{commentTimeLabel(caption.createdAt)}</Text>
                {!!roots.length && (
                  <CommentList style={s.thread}>
                    {roots.map((root) => {
                      const children = comments.filter((comment) => comment.parentId === root.id);
                      return (
                        <View key={root.id}>
                          {renderComment(root, root.id)}
                          {!!children.length && <CommentReplies>{children.map((child) => renderComment(child, root.id))}</CommentReplies>}
                        </View>
                      );
                    })}
                  </CommentList>
                )}
              </Group>
            )}
            {state === 'ready' && !roots.length && (
              <EmptyState icon="chatbubble-outline" title="Todavía no hay comentarios" body={noWidow(own ? 'Aquí aparece lo que te escriban sobre este aviso.' : 'Escribe el primero.')} minHeight={240} />
            )}
          </ScrollView>
          <View style={[s.bar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
            {!!replyingTo && (
              <View style={s.replying}>
                <Text style={s.replyingText} numberOfLines={1} allowFontScaling={true}>{`Respondiendo a ${replyingTo.author}`}</Text>
                <TouchableOpacity activeOpacity={Press.control} hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }} onPress={() => setReplyingTo(null)} accessibilityRole="button" accessibilityLabel="Cancelar respuesta">
                  <Text style={s.replyingCancel} allowFontScaling={true}>Cancelar</Text>
                </TouchableOpacity>
              </View>
            )}
            <CommentComposer
              // Responder abre el teclado: el campo se vuelve a montar con el foco.
              key={replyingTo?.parentId ?? 'comment'}
              value={draft}
              onChangeText={setDraft}
              placeholder={replyingTo ? `Responder a ${replyingTo.author}` : 'Escribe un comentario'}
              sending={sending}
              onSend={() => { void send(); }}
              sendLabel={replyingTo ? 'Publicar respuesta' : 'Publicar comentario'}
              autoFocus={!!replyingTo}
              style={s.composer}
            />
          </View>
        </>
      )}
    </KeyboardAvoidingView>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    content: { paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: Layout.end },
    // Nombre y texto: una unidad (2 de aire), como el nombre y la reseña.
    place: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: t.text },
    body: { marginTop: 2, fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.text },
    time: { marginTop: 4, fontSize: 13, lineHeight: 18, color: t.textSecondary },
    thread: { marginTop: 12 },
    // La orilla de una barra fija lleva su filo.
    bar: { paddingHorizontal: Layout.screen, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border, backgroundColor: t.bg },
    replying: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
    replyingText: { flex: 1, minWidth: 0, fontSize: 13, lineHeight: 18, color: t.textSecondary },
    replyingCancel: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: t.textSecondary },
    composer: { marginTop: 0, marginBottom: 0 },
  });
}
