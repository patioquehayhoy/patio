import type { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import { ActivityIndicator, Alert, Animated, BackHandler, PanResponder, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CommentComposer, CommentItem, CommentList, CommentReplies } from '@/components/comment-thread';
import { Edge } from '@/components/edge';
import { EmptyState } from '@/components/empty-state';
import { LoadError } from '@/components/load-error';
import { SheetGrabber } from '@/components/sheet-grabber';
import { writeErrorMessage, type ReportReason } from '@/lib/content-safety';
import { CommentSignInRequiredError, commentTimeLabel } from '@/lib/review-comments';
import { isVerticalSheetDrag, SHEET_DISMISS_MS, SHEET_SCRIM, SHEET_SPRING, shouldDismissSheet } from '@/lib/sheet-motion';
import { sheetSurfaceTint } from '@/lib/surface-styles';
import { Layout, Press, Radius, Type, useTheme, type Theme } from '@/lib/theme';
import { useSheetKeyboard } from '@/lib/use-sheet-keyboard';
import { noWidow } from '@/lib/typography';

const isAccountId = (id?: string) => !!id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
// La hoja sube hasta aquí: arriba se sigue viendo lo que se comenta (como Instagram).
const SHEET_TOP = 0.28;

/** Un comentario como lo pinta la hoja; el del aviso y el de la reseña tienen esta forma. */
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

/**
 * Los comentarios de un post en una hoja, como Instagram, TikTok y YouTube (Parco, 3 dic
 * 2026: «un panel de puros comentarios»): sube encima de lo que se comenta, que se sigue
 * viendo arriba; solo la conversación (las piezas de components/comment-thread) y el campo
 * fijo abajo. Se cierra bajándola, tocando arriba o con atrás, y te deja donde estabas.
 * La misma hoja para el aviso especial y para una reseña abierta desde un perfil.
 */
export function CommentsSheet<C extends CommentRow>({ source }: { source: CommentsSource<C> }) {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  const { keyboardInset, keyboardVisible, viewportHeight } = useSheetKeyboard();
  const [comments, setComments] = useState<C[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'error' | 'missing'>('loading');
  const [draft, setDraft] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ parentId: string; author: string } | null>(null);
  const [sending, setSending] = useState(false);
  const scroll = useRef<ScrollView>(null);
  // La pantalla arma su fuente en cada pintada: se lee la última sin volver a cargar.
  const sourceRef = useRef(source);
  sourceRef.current = source;

  // ── La hoja: sube con el resorte de todas las hojas; se baja con el dedo.
  const translateY = useRef(new Animated.Value(screenHeight)).current;
  const closing = useRef(false);
  useEffect(() => {
    Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
  }, [translateY]);
  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    Animated.timing(translateY, { toValue: screenHeight, duration: SHEET_DISMISS_MS, useNativeDriver: true }).start(() => {
      if (router.canGoBack()) router.back(); else router.replace('/explorar');
    });
  }, [translateY, screenHeight]);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => sub.remove();
  }, [close]);
  const pan = useRef(PanResponder.create({
    onMoveShouldSetPanResponder: (_event, gesture) => isVerticalSheetDrag(gesture.dx, gesture.dy),
    onPanResponderMove: (_event, gesture) => translateY.setValue(Math.max(0, gesture.dy)),
    onPanResponderRelease: (_event, gesture) => {
      if (shouldDismissSheet(gesture.dy, gesture.vy)) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        close();
        return;
      }
      Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start();
    },
    onPanResponderTerminate: () => { Animated.spring(translateY, { toValue: 0, ...SHEET_SPRING }).start(); },
  })).current;
  const scrim = translateY.interpolate({ inputRange: [0, screenHeight], outputRange: [1, 0], extrapolate: 'clamp' });
  // Con el teclado, la hoja se apoya en él y su parte de arriba no se mueve.
  const top = Math.round(screenHeight * SHEET_TOP);
  const sheetHeight = Math.max(240, viewportHeight - top);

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
  const canWrite = state === 'ready';

  return (
    <View style={s.root}>
      <Stack.Screen options={{ headerShown: false }} />
      <Pressable style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel="Cerrar comentarios">
        <Animated.View style={[s.scrim, { opacity: scrim }]} />
      </Pressable>
      <Animated.View style={[s.sheet, { height: sheetHeight, bottom: keyboardInset, transform: [{ translateY }] }]} accessibilityViewIsModal>
        <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: sheetSurfaceTint(theme.isDark) }]} />
        {/* Agarradera y título: se arrastran para bajar la hoja. */}
        <View {...pan.panHandlers}>
          <SheetGrabber />
          <Text style={s.title} accessibilityRole="header" allowFontScaling={true}>Comentarios</Text>
        </View>
        <View style={s.body}>
          {state === 'loading' ? (
            <ActivityIndicator style={s.feedback} color={theme.textSecondary} accessibilityLabel="Cargando comentarios" />
          ) : state === 'error' ? (
            <LoadError title="No pudimos abrir los comentarios" onRetry={() => { setState('loading'); void load(); }} />
          ) : state === 'missing' ? (
            <EmptyState icon={source.missing.icon} title={source.missing.title} body={noWidow(source.missing.body)} minHeight={200} />
          ) : !roots.length ? (
            <EmptyState icon="chatbubble-outline" title="Todavía no hay comentarios" body={noWidow(source.emptyBody)} minHeight={200} />
          ) : (
            <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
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
          <View style={[s.bar, { paddingBottom: keyboardVisible ? 8 : Math.max(insets.bottom, 8) }]}>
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
        )}
        <Edge sheet />
      </Animated.View>
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: 'transparent' },
    scrim: { flex: 1, backgroundColor: SHEET_SCRIM },
    sheet: { position: 'absolute', left: 0, right: 0, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, borderCurve: 'continuous', overflow: 'hidden' },
    title: { ...Type.headline, textAlign: 'center', color: t.text, paddingBottom: 8 },
    body: { flex: 1 },
    feedback: { marginTop: 48 },
    content: { paddingHorizontal: Layout.screen, paddingBottom: Layout.screen },
    // La orilla de una barra fija lleva su filo.
    bar: { paddingHorizontal: Layout.screen, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border },
    replying: { minHeight: 24, flexDirection: 'row', alignItems: 'center', gap: 8 },
    replyingText: { flex: 1, minWidth: 0, fontSize: 13, lineHeight: 18, color: t.textSecondary },
    replyingCancel: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: t.textSecondary },
    composer: { marginTop: 0, marginBottom: 0 },
  });
}
