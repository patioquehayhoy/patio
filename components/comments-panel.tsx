import type { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { BottomContentFade } from '@/components/bottom-content-fade';
import { CommentComposer, CommentItem, CommentList, CommentReplies } from '@/components/comment-thread';
import { EmptyState } from '@/components/empty-state';
import { LoadError } from '@/components/load-error';
import { NavBar } from '@/components/nav-bar';
import { Loading } from '@/components/loading';
import { CommentsShape } from '@/components/placeholder';
import { writeErrorMessage, type ReportReason } from '@/lib/content-safety';
import { CommentSignInRequiredError, commentTimeLabel } from '@/lib/review-comments';
import { Layout, Press, useTheme, type Theme } from '@/lib/theme';
import { useSheetKeyboard } from '@/lib/use-sheet-keyboard';
import { noWidow } from '@/lib/typography';

const isAccountId = (id?: string) => !!id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

/** Un comentario como lo pinta el panel; el del aviso y el de la reseña tienen esta forma. */
export type CommentRow = {
  id: string;
  parentId?: string;
  userId?: string;
  /** El nombre público o el del negocio, nunca «Tú». */
  author: string;
  body: string;
  createdAt?: string;
  timeLabel?: string;
  likes: number;
  liked: boolean;
  mine: boolean;
  byPatio: boolean;
};

export type CommentsSource<C extends CommentRow> = {
  /** La conversación; null si lo que se comenta ya no existe. */
  load: () => Promise<C[] | null>;
  post: (body: string, parentId?: string) => Promise<C>;
  remove: (comment: C) => Promise<void>;
  like: (comment: C, liked: boolean) => Promise<void>;
  report: (comment: C, reason: ReportReason) => Promise<void>;
  canReply: (comment: C) => boolean;
  canDelete: (comment: C) => boolean;
  canReport: (comment: C) => boolean;
  /** A dónde regresar después de entrar con el correo. */
  returnTo: string;
  emptyBody: string;
  missing: { icon: ComponentProps<typeof Ionicons>['name']; title: string; body: string };
};

type Draft = { text: string; replyingTo: { parentId: string; author: string } | null };
// Lo escrito a medias, por publicación, mientras la app siga abierta (28 dic 2026).
const drafts = new Map<string, Draft>();

/**
 * Los comentarios de un post en un panel completo, como Facebook (Parco, 3 dic 2026: «detesto
 * las cards, me late más como paneles completos»; las burbujas se quedan). Arriba
 * «Comentarios» y la ✕; adentro solo la conversación (las piezas de
 * components/comment-thread), sin repetir lo que se comenta; el campo fijo abajo. Cerrar te
 * deja donde estabas. El mismo panel para el aviso especial y para una reseña de un perfil.
 */
export function CommentsPanel<C extends CommentRow>({ source }: { source: CommentsSource<C> }) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const { keyboardVisible } = useSheetKeyboard();
  const [comments, setComments] = useState<C[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'missing'>('loading');
  const draftKey = source.returnTo;
  const [draft, setDraft] = useState(() => drafts.get(draftKey)?.text ?? '');
  const [replyingTo, setReplyingTo] = useState<Draft['replyingTo']>(() => drafts.get(draftKey)?.replyingTo ?? null);
  useEffect(() => {
    if (draft.trim()) drafts.set(draftKey, { text: draft, replyingTo });
    else drafts.delete(draftKey);
  }, [draftKey, draft, replyingTo]);
  const [sending, setSending] = useState(false);
  // Lo que mide lo de abajo (la cápsula y «Respondiendo a…»): la conversación pasa por detrás y
  // termina arriba de eso.
  const [barHeight, setBarHeight] = useState(() => 8 + 44 + Math.max(insets.bottom, 8));
  const scroll = useRef<ScrollView>(null);
  // La pantalla arma su fuente en cada pintada: se lee la última sin volver a cargar.
  const sourceRef = useRef(source);
  sourceRef.current = source;
  const close = () => { if (router.canGoBack()) router.back(); else router.replace('/explorar'); };

  // ── La conversación.
  const load = useCallback(async () => {
    try {
      const loaded = await sourceRef.current.load();
      if (!loaded) { setState('missing'); return; }
      setComments(loaded);
      setState('ready');
    } catch {
      setState((current) => (current === 'ready' ? current : 'error'));
    }
  }, []);
  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const askToSignIn = () => router.push({ pathname: '/comunidad-acceso', params: { returnTo: source.returnTo } });

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const saved = await source.post(body, replyingTo?.parentId);
      // Un reintento puede regresar uno que ya se ve: no se repite.
      setComments((current) => [...current.filter((comment) => comment.id !== saved.id), saved]);
      drafts.delete(draftKey);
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
      Alert.alert(noWidow('No se publicó tu comentario'), noWidow(writeErrorMessage(error, 'Revisa tu conexión e inténtalo otra vez.')));
    } finally {
      setSending(false);
    }
  };

  const toggleLike = (comment: C) => {
    const next = !comment.liked;
    const patch = (liked: boolean) => setComments((current) => current.map((item) => (item.id === comment.id
      ? { ...item, liked, likes: Math.max(0, item.likes + (liked ? 1 : -1)) }
      : item)));
    patch(next);
    source.like(comment, next).catch((error) => {
      patch(!next);
      if (error instanceof CommentSignInRequiredError) askToSignIn();
    });
  };

  const remove = (comment: C) => {
    Alert.alert(noWidow('¿Eliminar comentario?'), noWidow('Se borra para todos, con sus respuestas.'), [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          source.remove(comment)
            .then(() => setComments((current) => current.filter((item) => item.id !== comment.id && item.parentId !== comment.id)))
            .catch(() => Alert.alert(noWidow('No se eliminó'), noWidow('Revisa tu conexión e inténtalo otra vez.')));
        },
      },
    ]);
  };

  const report = (comment: C) => {
    const sendReport = (reason: ReportReason) => {
      source.report(comment, reason)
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

  const renderComment = (comment: C, parentId: string) => (
    <CommentItem
      key={comment.id}
      author={comment.author}
      body={comment.body}
      timeLabel={comment.timeLabel ?? (comment.createdAt ? commentTimeLabel(comment.createdAt) : undefined)}
      mine={comment.mine}
      byPatio={comment.byPatio}
      like={{ count: comment.likes, mine: comment.liked }}
      onLike={() => toggleLike(comment)}
      onOpenAuthor={!comment.mine && !comment.byPatio && isAccountId(comment.userId)
        ? () => router.push({ pathname: '/foodie/[id]', params: { id: comment.userId! } })
        : undefined}
      onReply={source.canReply(comment) ? () => { setReplyingTo({ parentId, author: comment.author }); setDraft(''); } : undefined}
      onDelete={source.canDelete(comment) ? () => remove(comment) : undefined}
      onReport={source.canReport(comment) ? () => report(comment) : undefined}
    />
  );
  const roots = comments.filter((comment) => !comment.parentId);
  const canWrite = state === 'ready';

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <NavBar title="Comentarios" onBack={close} icon="close" backLabel="Cerrar" />
      <View style={[s.body, (state === 'error' || state === 'missing') && { paddingBottom: insets.bottom }, canWrite && roots.length > 0 && { marginBottom: -barHeight }]}>
        {state === 'loading' ? (
          <Loading label="Cargando comentarios" shape={<CommentsShape />} style={s.content} />
        ) : state === 'error' ? (
          <LoadError title="No pudimos abrir los comentarios" onRetry={() => { setState('loading'); void load(); }} />
        ) : state === 'missing' ? (
          <EmptyState icon={source.missing.icon} title={source.missing.title} body={noWidow(source.missing.body)} />
        ) : !roots.length ? (
          <EmptyState icon="chatbubble-outline" title={source.emptyBody} />
        ) : (
          <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="interactive" contentContainerStyle={[s.content, { paddingBottom: Layout.end + barHeight }]}>
            <CommentList>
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
          </ScrollView>
        )}
      </View>
      {canWrite && (
        // Sin barra (Parco, 31 dic 2026: «solo la pleca redonda»): la cápsula flota y la conversación
        // se desvanece detrás, como al pie de toda lista.
        <View style={[s.bar, { paddingBottom: keyboardVisible ? 8 : Math.max(insets.bottom, 8) }]} onLayout={(event) => setBarHeight(Math.round(event.nativeEvent.layout.height))}>
          <BottomContentFade height={barHeight + 16} inset={Layout.screen} lit={!keyboardVisible} />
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
            floating
          />
        </View>
      )}
      </BackLight>
    </KeyboardAvoidingView>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    body: { flex: 1 },
    content: { paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: Layout.end },
    bar: { paddingHorizontal: Layout.screen, paddingTop: 8, gap: 4 },
    replying: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
    replyingText: { flex: 1, minWidth: 0, fontSize: 13, lineHeight: 18, color: t.textSecondary },
    replyingCancel: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: t.textSecondary },
  });
}
