import type { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CommentComposer, CommentItem, CommentList, CommentReplies } from '@/components/comment-thread';
import { EmptyState } from '@/components/empty-state';
import { Group } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { NavBar } from '@/components/nav-bar';
import { writeErrorMessage, type ReportReason } from '@/lib/content-safety';
import { CommentSignInRequiredError, commentTimeLabel } from '@/lib/review-comments';
import { Layout, Press, useTheme, type Theme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

const isAccountId = (id?: string) => !!id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

/** Un comentario como lo pinta la pantalla; el del aviso y el de la reseña tienen esta forma. */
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
  /** Lo que se comenta (arriba) y la conversación; null si ya no existe. */
  load: () => Promise<{ caption: ReactNode; comments: C[] } | null>;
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

/**
 * Los comentarios de un post (Parco, 3 dic 2026), la misma pantalla para el aviso especial
 * y para una reseña abierta desde un perfil: arriba lo que se comenta, debajo la
 * conversación (las piezas de components/comment-thread) y el campo fijo abajo.
 */
export function CommentsScreen<C extends CommentRow>({ source, initialCaption = null }: { source: CommentsSource<C>; initialCaption?: ReactNode }) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const [caption, setCaption] = useState<ReactNode>(initialCaption);
  const [comments, setComments] = useState<C[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'missing'>('loading');
  const [draft, setDraft] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ parentId: string; author: string } | null>(null);
  const [sending, setSending] = useState(false);
  const scroll = useRef<ScrollView>(null);
  // La pantalla arma su fuente en cada pintada: se lee la última sin volver a cargar.
  const sourceRef = useRef(source);
  sourceRef.current = source;

  const load = useCallback(async () => {
    try {
      const loaded = await sourceRef.current.load();
      if (!loaded) { setState('missing'); return; }
      setCaption(loaded.caption);
      setComments(loaded.comments);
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
            .catch(() => Alert.alert(noWidow('No se eliminó'), noWidow('Revisa tu conexión e inténtalo de nuevo.')));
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

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar title="Comentarios" onBack={() => router.back()} icon="close" backLabel="Cerrar" />
      {state === 'error' ? (
        <LoadError title="No pudimos abrir los comentarios" onRetry={() => { setState('loading'); void load(); }} />
      ) : state === 'missing' ? (
        <EmptyState icon={source.missing.icon} title={source.missing.title} body={noWidow(source.missing.body)} />
      ) : (
        <>
          <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
            {!!caption && (
              <Group padded>
                {caption}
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
              <EmptyState icon="chatbubble-outline" title="Todavía no hay comentarios" body={noWidow(source.emptyBody)} minHeight={240} />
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

/** Lo que se comenta, arriba: quién (en negritas) y, debajo, lo que dice. */
export function CommentsCaption({ title, children }: { title: string; children: ReactNode }) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  return (
    <>
      <Text style={s.captionTitle} allowFontScaling={true}>{noWidow(title)}</Text>
      {children}
    </>
  );
}

/** El texto de lo que se comenta y su segundo renglón (cuándo, dónde). */
export function CaptionText({ body, meta }: { body?: string; meta?: string }) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  return (
    <>
      {!!body && <Text style={s.captionBody} allowFontScaling={true}>{noWidow(body)}</Text>}
      {!!meta && <Text style={s.captionMeta} allowFontScaling={true}>{meta}</Text>}
    </>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    content: { paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: Layout.end },
    // Nombre y texto: una unidad (2 de aire), como el nombre y la reseña.
    captionTitle: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: t.text },
    captionBody: { marginTop: 2, fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.text },
    captionMeta: { marginTop: 4, fontSize: 13, lineHeight: 18, color: t.textSecondary },
    thread: { marginTop: 12 },
    // La orilla de una barra fija lleva su filo.
    bar: { paddingHorizontal: Layout.screen, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border, backgroundColor: t.bg },
    replying: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
    replyingText: { flex: 1, minWidth: 0, fontSize: 13, lineHeight: 18, color: t.textSecondary },
    replyingCancel: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: t.textSecondary },
    composer: { marginTop: 0, marginBottom: 0 },
  });
}
