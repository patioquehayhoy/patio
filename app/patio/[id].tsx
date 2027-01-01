import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { heroPhotoFor } from '@/lib/hero-photos';
import { sizedPhoto } from '@/lib/photo-size';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { StackActions, useIsFocused, useNavigation } from '@react-navigation/native';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useOpenMap } from '@/lib/open-map';
import { startTransition, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Alert, Animated, Easing, LayoutAnimation, Pressable, StyleSheet, Text, TouchableOpacity, View, findNodeHandle, useWindowDimensions, type AccessibilityActionEvent, type LayoutChangeEvent, type ScrollView } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { EmptyState } from '@/components/empty-state';
import { LoadError, RetryLine } from '@/components/load-error';
import { CompactButton } from '@/components/compact-button';
import { Contour, Group, Lit } from '@/components/group';
import { TextButton } from '@/components/text-button';
import { BusyChart } from '@/components/hour-chart';
import { NoticeCard } from '@/components/notice-card';
import { PostActions } from '@/components/post-actions';
import { CommentComposer, CommentItem, CommentList, CommentReplies } from '@/components/comment-thread';
import { ActionSheet, type ActionSheetOption } from '@/components/action-sheet';
import { SectionBar } from '@/components/section-bar';
import { GlassIcon } from '@/components/glass-icon';
import { PlaceDrop, SpotMark } from '@/components/place-marks';
import { hasUnseenActivity } from '@/lib/activity-feed';
import { DEMO_ME } from '@/lib/demo-community';
import { recordPatioView } from '@/lib/patio-views';
import { Edge } from '@/components/edge';
import { Loading } from '@/components/loading';
import { FichaShape } from '@/components/placeholder';
import { MoreButton } from '@/components/more-button';
import { TransferAccountPanel } from '@/components/transfer-account-box';
import { paymentSummary, paymentsSpoken } from '@/lib/payment-summary';
import { BottomTabBar } from '@/components/bottom-tab-bar';
import { useTabBarScroll } from '@/lib/tab-bar-visibility';
import { ContentSafetyMenu } from '@/components/content-safety-menu';
import { SaveToListSheet } from '@/components/save-to-list-sheet';
import { getCollections } from '@/lib/collections';
import { Toast } from '@/components/toast';
import { patioCardPrice, showsRating } from '@/lib/patio-card-info';
import { usePatioDetailController } from '@/lib/controllers/usePatioDetailController';
import { getLikedDishNames, toggleDishLike } from '@/lib/dish-likes';
import { getFonditaId, canonicalDishName, setMenuData } from '@/lib/menu-store';
import { editorSeed, hasLatestMenu, loadMenuHistory, menuPublicationState, openLatestMenu } from '@/lib/controllers/useMenuHistoryController';
import { dishKey, dishKeysOf } from '@/lib/dish-identity';
import { DISH_LIKE_MIN_WIDTH, DishLike, DishLikeMeasure } from '@/components/dish-like';
import { getLikedReviewIds, getReviewLikeCounts, toggleReviewLike } from '@/lib/review-likes';
import { CommentSignInRequiredError, commentTimeLabel, deleteReviewComment, getReviewComments, isRealReviewId, postReviewComment, setCommentLike } from '@/lib/review-comments';
import { reportContent, writeErrorMessage, type ReportReason } from '@/lib/content-safety';
import { businessStatsLabel } from '@/lib/business-stats';
import { mainMark, markAddress, markDistance, miniMapPoints, placeMarks, spotWhen } from '@/lib/place-map';
import { isToday, regionFor } from '@/lib/puntos';
import { getPatioNotificationModes, getRemoteNotificationPreferences, PATIO_NOTIFY_HINTS, PATIO_NOTIFY_ICONS, PATIO_NOTIFY_LABELS, requestSystemNotificationPermission, type PatioNotifyMode } from '@/lib/community-notifications';
import { CLEAR_GLASS, easedScrim, floatingSurfaceShadow, PHOTO_SCRIM } from '@/lib/surface-styles';
import { opticalIndent } from '@/lib/optical';
import { supabase } from '@/lib/supabase';
import { setFeaturedDish } from '@/lib/business-pro';
import { setNoticeLike } from '@/lib/notice-likes';
import { shortDate } from '@/lib/short-date';
import { pendingPlaceOutbox, queueBell } from '@/lib/place-outbox';
import { shareNotice } from '@/lib/share-notice';
import { getPlaceBusyness, type Busyness } from '@/lib/busyness';
import { hoursRange, untilHour } from '@/lib/horario';
import { MAP_STYLE_DARK, MAP_STYLE_LIGHT } from '@/lib/map-style';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { Fonts, IconSize, Layout, Motion, Press, Radius, type Theme, Type, useTheme } from '@/lib/theme';
import { recordRecentPatio } from '@/lib/recent-patios';
import { fichasOnTop } from '@/lib/ficha-chain';
import { headline, noWidow } from '@/lib/typography';
import { menuPricesAccessibilityLabel } from '@/lib/menu-prices';
import { sectionDisplayName } from '@/lib/section-names';
import { DishPeek, type DishPeekItem } from '@/components/dish-peek';
import { DishGallery, type DishGalleryLike } from '@/components/dish-gallery';
import { DishPhotoFix } from '@/components/dish-photo-fix';
import { ReviewPhotos } from '@/components/review-photo';
import { createStore, useStore, type Store } from '@/lib/tiny-store';
import { loadMyPublicName, peekMyPublicName } from '@/lib/my-public-name';
import { orderDishPhotos, type DishPhoto } from '@/lib/dish-photos-order';
import { removeMyReviewPhoto, updateMyReviewPhoto } from '@/lib/ratings';
import { isCartaName } from '@/lib/menu-carta';
import { useKnownLocation } from '@/lib/use-known-location';
import { openInMaps } from '@/lib/directions';
import { formatDistance } from '@/lib/geo';
import { bottomTabClearance } from '@/lib/layout-metrics';
import { track } from '@/lib/analytics';
import { demoReviewLikes, demoReviewThread } from '@/lib/demo-review-social';
import { shareReview } from '@/lib/share-review';
import { SimilarPlaces } from '@/components/similar-places';
import { VerifiedMark } from '@/components/verified-mark';
import { FACTS_CHEVRON, factsLayout, type FactsNatural } from '@/lib/facts-row';
import { SHEET_DRAG_ACTIVATION, shouldDismissSheet } from '@/lib/sheet-motion';

// El velo de abajo de la foto: limpio arriba y hasta 48 % donde empieza la carta.
const HERO_SCRIM = easedScrim(0, 0.48, 0.3);

// Lo que se toca en el renglón de la dirección mide 16: con esto, 44.
const ADDRESS_SLOP = { top: 14, bottom: 14, left: 6, right: 6 };

type ReviewThreadReply = {
  id: string;
  author: string;
  body: string;
  likes: number;
  mine?: boolean;
  patio?: boolean;
  parentId?: string;
  timeLabel?: string;
  /** Guardado en Supabase (no demo ni respuesta oficial). */
  real?: boolean;
  userId?: string;
};

// Solo las cuentas reales tienen perfil que abrir (no las de demostración).
const isAccountId = (id?: string) => !!id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
// Tocar a una persona abre su perfil. En desarrollo, la gente de prueba
// también abre un perfil de prueba, para revisar el recorrido completo.
const canOpenProfile = (id?: string) => isAccountId(id) || (__DEV__ && !!id?.startsWith('demo-'));
const openProfile = (id: string, name?: string) => router.push({ pathname: '/foodie/[id]', params: name ? { id, name } : { id } });

const HERO_HEIGHT = 320;
// «Seguir» / «Editar perfil» mide lo mismo en sus estados; entre él y los datos, 16.
const FOLLOW_PILL_WIDTH = 112;
const HERO_META_GAP = 16;
const TITLE_STEPS = [Type.story, Type.storyTitle, Type.storySection] as const;
const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

type PeekState = { item: DishPeekItem; sticky: boolean; touchY?: number } | null;

// El vistazo y las fotos abiertas viven en su propio estado (lib/tiny-store):
// abrirlos repinta solo esto, nunca la ficha entera.
function PeekLayer({ store }: { store: Store<PeekState> }) {
  const peek = useStore(store, (value) => value);
  return <DishPeek item={peek?.item ?? null} sticky={!!peek?.sticky} touchY={peek?.touchY} onClose={() => store.set(null)} />;
}

function DishPhotosSlot({ store, dishKey, render }: { store: Store<string | null>; dishKey: string; render: () => React.ReactNode }) {
  const open = useStore(store, (value) => value === dishKey);
  return open ? <View style={{ marginBottom: 8 }}>{render()}</View> : null;
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: t.bg, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, borderCurve: 'continuous', overflow: 'hidden' },
    heroBackdrop: { position: 'absolute', left: 0, right: 0, top: 0, width: '100%' },
    scrollContent: { paddingBottom: Layout.floor },
    // ── Hero ──
    hero: { height: HERO_HEIGHT, backgroundColor: 'transparent', overflow: 'hidden' },
    heroImgMuted: { opacity: 0.55 },
    heroGradient: { ...StyleSheet.absoluteFillObject },
    heroScrim: { position: 'absolute', top: 0, left: 0, right: 0 },
    ownEmptyNav: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
    ownNewsDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4 },
    heroNav: { position: 'absolute', left: Layout.screen, right: Layout.screen, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 20 },
    // ── Card traslapada ──
    card: { marginTop: -Radius.sheet, backgroundColor: t.bg, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, borderCurve: 'continuous', paddingHorizontal: Layout.screen, paddingTop: 24 },
    // 4 y el aire del renglón: 12 arriba y abajo, como a los lados.
    schedule: { marginBottom: 16, paddingVertical: 4 },
    transferBox: { marginBottom: 16 },
    scheduleRow: { minHeight: 36, paddingHorizontal: Layout.inset, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    scheduleRowPlace: { paddingVertical: 6 },
    scheduleDayCol: { flex: 1, minWidth: 0, paddingRight: 12 },
    scheduleDay: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: t.text },
    schedulePlace: { fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary },
    scheduleHours: { fontSize: 13, lineHeight: 18, color: t.textSecondary },
    heroIdentity: { position: 'absolute', left: Layout.screen, right: Layout.screen, bottom: 44 },
    // A 4 del nombre: la cápsula nunca toca los rasgos descendentes del nombre.
    followersLink: { flexShrink: 1 },
    // Entre grupos 16 (identidad → seguidores y Seguir); dentro del grupo 2. Crece si
    // algo no cabe: nunca corta ni encima.
    heroMeta: { minHeight: Layout.compact, marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: HERO_META_GAP },
    // Con letra muy grande, los seguidores en su renglón, sobre el botón.
    followersAlone: { marginTop: 8 },
    metaMeasure: { position: 'absolute', left: 0, top: 0, width: 10000, alignItems: 'flex-start', opacity: 0 },
    unmeasured: { opacity: 0 },
    title: { color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.25)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 8 },
    heroBio: { marginTop: 2 },
    heroFacts: { marginTop: 8, fontSize: 15, lineHeight: 20, fontWeight: '400', color: 'rgba(255,255,255,0.86)', textShadowColor: 'rgba(0,0,0,0.25)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
    heroFactsUnderName: { marginTop: 4 },
    addressRow: { marginTop: 8, flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
    addressRowAlone: { marginTop: 0 },
    addressText: { flex: 1, minWidth: 0 },
    // Cuánto tardas en llegar, arriba de la dirección: lo que decide si vas (Jev 65 %).
    // La letra del renglón del horario (historyMetaText): 12/16 regular en gris tenue.
    address: { ...Type.caption, color: t.textMute, flexShrink: 1 },
    addressMeta: { ...Type.caption, color: t.textMute },
    addressLine: { flexDirection: 'row', alignItems: 'flex-start', gap: 4 },
    addressIcon: { marginTop: 1 },
    addressAction: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 16 },
    // Sin descripción, el nombre ya trae su propio aire abajo (los rasgos
    // descendentes de Monument): 4 se ve igual de separado que 16 tras texto.
    heroMetaUnderName: { marginTop: 4 },
    heroBioText: { fontSize: 15, lineHeight: 20, fontWeight: '400', color: '#FFFFFF', textShadowColor: 'rgba(0,0,0,0.25)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 6 },
    followersText: { fontSize: 15, lineHeight: 20, fontWeight: '400', color: 'rgba(255,255,255,0.86)' },
    followersValue: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: '#FFFFFF' },
    // Ancho fijo en sus dos estados, como el botón de Instagram: al seguir no
    // cambia de tamaño ni mueve el nombre.
    followPill: { width: FOLLOW_PILL_WIDTH, height: Layout.compact, borderRadius: Radius.compact, borderCurve: 'continuous', overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
    followPillText: { fontSize: 15, lineHeight: 20, fontWeight: '700' },
    // En color no hace falta contorno.
    // El aviso queda en la esquina de la hoja: a 16 de arriba y del lado, y su esquina
    // es la de la hoja menos esos 16 (concéntrica, WWDC25 356; Parco, 1 dic 2026).
    // La tarjeta del aviso (components/notice-card) se traslapa con la hoja como lo demás.
    notices: { marginTop: Layout.screen - 24, marginBottom: 24, gap: 8 },
    // ── Menú agrupado ──
    // Jerarquía del menú (2026-11-08): la sección manda (marca, 21), el
    // platillo después (16 Semibold) y la descripción al final (13, gris).
    // Entre secciones, el doble que entre platillos (24 contra 12): el último
    // platillo ya deja 12, la sección suma otros 12 (antes 24: quedaban 36).
    // Igual que el editor: título a 24 de lo de arriba y a 12 del primero.
    group: { marginBottom: 12 },
    groupHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
    groupTitle: { ...Type.section, color: t.text },
    groupPrice: { fontSize: 17, lineHeight: 22, color: t.text, fontVariant: ['tabular-nums'] },
    cartaTitleRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
    cartaHead: { paddingTop: 16, marginBottom: 16, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.border, gap: 2 },
    cartaTitle: { ...Type.title, color: t.text },
    cartaNote: { fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary },
    sectionBar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 30 },
    groupItem: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 12 },
    // Platillo y, si se abren, sus fotos debajo; abiertas dejan más aire antes del siguiente.
    dishBlock: { marginBottom: 12 },
    // Al llegar a un platillo: el gris de lo elegido, a 8 del texto a los lados y a 6 arriba y abajo.
    dishLit: { top: -6, right: -8, bottom: -6, left: -8 },
    dishRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
    groupItemName: { flex: 1, fontSize: 16, fontWeight: '700', color: t.text, lineHeight: 21 },
    dishPhotoMark: { fontSize: 15, lineHeight: 20 },
    groupItemDescription: { marginTop: 2, fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary },
    // El precio es un dato: en regular, en su columna (opción B, Parco, 28 dic 2026); la seminegrita es del nombre.
    groupItemPrice: { fontSize: 16, lineHeight: 21, color: t.text, fontVariant: ['tabular-nums'] },
    soldOutName: { color: t.textSecondary, textDecorationLine: 'line-through' },
    soldOutPrice: { fontWeight: '500', color: t.textSecondary },
    // Se acabó por hoy: el menú entero baja un tono y se sigue leyendo (sin opacidad).
    soldDayName: { color: t.textSecondary },
    soldDayText: { color: t.textMute },
    dishStar: { minWidth: 21, height: 21, alignItems: 'center', justifyContent: 'center' },
    // «Recomendado», bajo la descripción y en gris (Parco, 21 dic 2026: la leyenda en naranja arriba
    // del nombre «es horrible»; un solo naranja por pantalla).
    dishNote: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
    dishNoteText: { fontSize: 12, lineHeight: 16, fontWeight: '400', color: t.textSecondary },
    reviewSection: { paddingTop: 32, marginBottom: 24 },
    reviewsSummary: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    reviewsSummaryAlone: { marginBottom: 0 },
    reviewsTitle: { ...Type.section, color: t.text },
    reviewsEmpty: { ...Type.metricUnit, marginTop: 8, color: t.text },
    emptyMenu: { marginTop: 16 },
    emptyMenuIcon: { marginBottom: 16 },
    emptyMenuTitle: { ...Type.metricUnit, color: t.text },
    emptyMenuSecond: { marginTop: 0, color: t.textMute },
    emptyMenuSub: { ...Type.note, marginTop: 8, color: t.textSecondary },
    emptyMenuAction: { flexDirection: 'row', minHeight: 44, marginTop: 4 },
    emptyMenuSecondVisitor: { color: t.textSecondary },
    emptyMenuVisitorNote: { color: t.textMute },
    ratingOverview: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16, paddingVertical: 4 },
    ratingScore: { width: 84, minHeight: 88, alignItems: 'center', justifyContent: 'center' },
    ratingAverage: { ...Type.number, color: t.text },
    ratingStars: { flexDirection: 'row', gap: 1, marginTop: 4 },
    ratingAll: { marginTop: 4, fontSize: 12, lineHeight: 16, fontWeight: '700', color: t.textSecondary },
    ratingBars: { flex: 1, gap: 4 },
    ratingBarRow: { minHeight: 17, flexDirection: 'row', alignItems: 'center', gap: 4 },
    ratingTrackIdle: { opacity: 0.62 },
    ratingBarLabel: { width: 10, fontSize: 11, lineHeight: 14, fontWeight: '700', color: t.textSecondary, textAlign: 'right' },
    ratingTrack: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden', backgroundColor: t.fill },
    // Cuántas reseñas tiene cada estrella: con pocas reseñas dice qué tan firme es el
    // promedio (Jev, 4 dic 2026: 97 % decide más rápido con el número). Alineado a la
    // derecha, en la orilla de «Reseñar».
    ratingCount: { minWidth: 16, fontSize: 11, lineHeight: 14, color: t.textMute, textAlign: 'right', fontVariant: ['tabular-nums'] },
    // Con filtro, el renglón elegido pasa a gris firme y los otros se quedan tenues, sin opacidad.
    ratingIdleText: { color: t.textMute },
    ratingActiveText: { color: t.textSecondary },
    ratingFill: { height: 4, borderRadius: 2, backgroundColor: t.accent },
    // Me gusta · Comentar · Compartir ya traen su aire de toque; tu reseña no los lleva y
    // cierra con los 12 de la caja.
    reviewCard: { paddingBottom: 4 },
    reviewCardOwn: { paddingBottom: Layout.inset },
    reviewCardGap: { marginTop: 8 },
    moreReviews: { marginTop: 8 },
    reviewAuthorRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 8 },
    reviewAuthor: { flex: 1, fontSize: 15, lineHeight: 20, fontWeight: '700', color: t.text },
    reviewDate: { fontSize: 12, lineHeight: 16, color: t.textMute },
    reviewStars: { flexDirection: 'row', gap: 4, marginBottom: 8 },
    reviewReasons: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 8 },
    reviewReason: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: Radius.tag, borderCurve: 'continuous', backgroundColor: t.accentSoft },
    reviewReasonText: { fontSize: 11, lineHeight: 14, fontWeight: '700', color: t.textSecondary },
    reviewNote: { fontSize: 15, lineHeight: 20, color: t.text },
    businessReply: { marginTop: 12, paddingLeft: 12, borderLeftWidth: 2, borderLeftColor: t.accent },
    // Me gusta · Comentar · Compartir (components/post-actions), igual que en el aviso.
    reviewActions: { marginTop: 8 },
    // El campo de comentario (components/comment-thread) debajo de un comentario.
    reviewInlineReplyRow: { marginLeft: 16, marginTop: 8 },
    // ── Detalles + mapa ──
    // Ritmo de los detalles (Parco, 4 dic 2026): 32 del menú y hacia las reseñas, 16
    // entre bloques (reconocimientos, datos, «Qué tan lleno», mapa) y 8 del mapa a
    // su dirección. La fila de datos mide 48 para tocarse y su texto ya trae 16
    // arriba y abajo; sin reconocimientos sube 8 para quedar a 32 del menú.
    section: { paddingTop: 8 },
    sectionNoBadges: { marginTop: -8 },
    earnedBadges: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 },
    earnedBadge: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: t.surface, borderWidth: 1, borderColor: t.line },
    earnedBadgeActive: { backgroundColor: t.accentSoft, borderColor: t.accent },
    facts: {},
    // Alto mínimo, nunca fijo: con letra grande o un dato largo la franja
    // crece en vez de recortar (antes 48 fijos con overflow oculto).
    // Arriba y al borde izquierdo, como la fila de datos: al abrir o cerrar
    // un reconocimiento ni la caja ni el texto cambian de lugar.
    factsStage: { minHeight: 48, justifyContent: 'flex-start' },
    factsLine: { minHeight: 48, flexDirection: 'row', alignItems: 'center' },
    // Cada dato con su ancho fijo (`lib/facts-row.ts`); en tercios solo mientras se mide.
    factColumn: { minWidth: 0, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 4 },
    factThird: { flex: 1 },
    // Con letra grande, si no caben en un renglón, cada dato va en el suyo, a la izquierda.
    factsStack: { flexDirection: 'column', alignItems: 'stretch' },
    factsMeasure: { position: 'absolute', left: 0, top: 0, opacity: 0, flexDirection: 'row', alignItems: 'flex-start' },
    factMeasure: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 4 },
    factColumnRight: { justifyContent: 'flex-end' },
    historyMetaText: { fontSize: 12, lineHeight: 16, color: t.textMute, flexShrink: 1 },
    factRight: { textAlign: 'right' },
    factCenter: { flexShrink: 1, textAlign: 'center' },
    // Los pagos al centro, siempre a 8 de lo de los lados (`FACTS_CENTER_GAP`).
    // La palabra en el centro exacto de la ficha y la flecha colgando a la derecha (`lib/facts-row.ts`).
    factColumnPayments: { justifyContent: 'flex-start', paddingHorizontal: 8 },
    badgeInline: { minHeight: 48, alignItems: 'flex-start', justifyContent: 'center' },
    badgeOverlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 1 },
    badgeMeasure: { position: 'absolute', top: 0, left: 0, right: 0, opacity: 0 },
    badgeInlineTitle: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: t.text, textAlign: 'left' },
    badgeInlineText: { marginTop: 1, fontSize: 12, lineHeight: 16, color: t.textSecondary, textAlign: 'left' },
    // «Qué tan lleno»: la pieza de las gráficas por hora (components/hour-chart, `BusyChart`).
    busySection: { marginBottom: 16 },
    // Volver arriba: círculo de vidrio al centro que sube desde el borde de
    // abajo, como una pestaña (capa de control, decisión de Parco).
    backToTopDock: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
    // Vidrio, como todo lo que flota (QA de Parco, 31 dic 2026): sin el fondo sólido que lo volvía un botón opaco.
    backToTop: { width: 44, height: 44, borderRadius: 22 },
    returnPillShadow: { borderRadius: 100 },
    returnPill: {
      minHeight: 40, paddingHorizontal: 16, borderRadius: 100, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 6,
    },
    returnPillText: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: t.text },
    mapPanel: { height: 92, borderRadius: Radius.card, borderCurve: 'continuous', backgroundColor: t.isDark ? '#191A1B' : '#D8D6D0', overflow: 'hidden' },
    mapView: { ...StyleSheet.absoluteFillObject },
  });
}

export default function PatioDetailScreen() {
  // `platillo`: llega desde buscar un platillo en Explorar; la ficha baja hasta ese platillo,
  // sin abrir sus fotos. (El perfil de una persona ya no lo usa: se queda en el perfil.)
  // `resena`: llega desde Actividad o desde «Comentar» en las reseñas de un perfil: la ficha
  // baja a esa reseña y abre sus comentarios. «mia» = tu reseña de este lugar.
  // `sucursal`: la que tocaste en el Mapa; sin ella, la ficha enseña la que te queda más cerca.
  const { id, platillo, resena, sucursal } = useLocalSearchParams<{ id?: string; platillo?: string; resena?: string; sucursal?: string }>();
  return <PatioDetailView id={id} focusDish={platillo} focusReview={resena} openBranch={sucursal} />;
}

// `own`: la pestaña «Mi Patio» del negocio. Es la misma ficha que ve la gente,
// sin regresar, guardar, reportar ni reseñar, y con la barra del negocio.
export function PatioDetailView({ id, own = false, focusDish, focusReview, focusNotice, openBranch }: { id?: string; own?: boolean; focusDish?: string; focusReview?: string; focusNotice?: string; openBranch?: string }) {
  const { theme } = useTheme();
  const focused = useIsFocused();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  // Desde cuándo espera la ficha: lo comparten la carga y el acomodo (components/loading).
  const openedAt = useRef(Date.now()).current;
  const [here] = useKnownLocation();
  const branch = openBranch ?? null;
  const [showSchedule, setShowSchedule] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  // Lo que mide cada dato del renglón sin partirse (una copia invisible de cada uno) y el renglón:
  // con eso `factsLayout` da los anchos fijos (Yoga no reparte `flex` con mínimos como la web).
  const [factsSize, setFactsSize] = useState<Partial<FactsNatural>>({});
  const measureFact = (key: keyof FactsNatural) => (event: LayoutChangeEvent) => {
    // Un punto de holgura en cada dato: la web redondea su medida hacia abajo (112.1 → 112) y el
    // texto ya no cabía en lo que medía.
    const width = key === 'row' ? Math.floor(event.nativeEvent.layout.width) : Math.ceil(event.nativeEvent.layout.width) + 1;
    setFactsSize((size) => (size[key] === width ? size : { ...size, [key]: width }));
  };
  const [activeBadgeId, setActiveBadgeId] = useState<string | null>(null);
  // Alto fijo de la fila de datos: el del texto de reconocimiento más alto.
  const [badgeStageHeight, setBadgeStageHeight] = useState(0);
  const badgeHeights = useRef<Record<string, number>>({});
  const [reviewLikes, setReviewLikes] = useState<Record<string, { count: number; mine: boolean }>>({});
  const [reviewReplies, setReviewReplies] = useState<Record<string, ReviewThreadReply[]>>({});
  const [replyLikes, setReplyLikes] = useState<Record<string, { count: number; mine: boolean }>>({});
  const [expandedThreads, setExpandedThreads] = useState<Record<string, boolean>>({});
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyingToComment, setReplyingToComment] = useState<{ reviewKey: string; parentId: string; author: string } | null>(null);
  const [replyDraft, setReplyDraft] = useState('');
  const [sendingComment, setSendingComment] = useState(false);
  const [saveSheetVisible, setSaveSheetVisible] = useState(false);
  // Si ya está en alguna de tus listas: el marcador de arriba va lleno, como Instagram.
  const [inList, setInList] = useState(false);
  const navigation = useNavigation();
  const openMap = useOpenMap();
  const heroPullY = useRef(new Animated.Value(0)).current;
  // Dónde empieza la tarjeta dentro de lo que se desliza: la luz de atrás se corre con eso para quedarse quieta.
  const cardTop = useRef(new Animated.Value(0)).current;
  const lightFollow = useMemo(() => Animated.subtract(heroPullY, cardTop), [heroPullY, cardTop]);
  // Dónde acaba el menú dentro de lo que se desliza. La luz se prende al pasarlo (Parco y Jev, 30 dic 2026: detrás del
  // menú estorba para leer platillos y precios; en la gráfica y las reseñas es lo que más gusta).
  const menuEnd = useRef(new Animated.Value(100000)).current;

  const {
    cleanId,
    handleBack,
    handleWhatsapp,
    handleShare,
    handleStarPress,
    handleToggleSaved,
    isSaved,
    savedKnown,
    loading,
    loadFailed,
    retry,
    patio,
    patioId,
    businessStats,
    proxTexto,
    rangoHoy,
    reviews: fetchedReviews,
    reviewsPaged,
    sections,
    menuPrices,
    carta,
    soldOut,
    userReview,
    highlights,
    setHighlights,
    dishLikeCounts,
    setDishLikeCounts,
    ownPro,
  } = usePatioDetailController(id, { own });
  // Jalar hacia abajo cierra todas las fichas abiertas seguidas («Parecidos cerca»); «‹» regresa
  // de una en una (lib/ficha-chain.ts).
  const closeChain = useCallback(() => {
    const count = fichasOnTop(navigation.getState()?.routes);
    if (count > 1) navigation.dispatch(StackActions.pop(count));
    else handleBack();
  }, [navigation, handleBack]);
  // Filtro por estrellas de la lista de reseñas: lo pide al servidor por partes.
  const ratingFilter = reviewsPaged.filter;
  const setRatingFilter = reviewsPaged.setFilter;
  // Lo de hoy y, debajo, la carta de siempre: una sola lista para la barra
  // de secciones y el recorrido.
  const menuGroups = useMemo(() => [...sections, ...carta], [sections, carta]);
  // Cuántos platillos traen foto: ninguno, algunos o todos.
  // Fotos de clientes (2026-11-15): las de reseñas que dicen de qué platillo
  // son. Se juntan por nombre canónico; la más nueva primero.
  // Personas bloqueadas: ni sus reseñas ni sus fotos.
  const [hiddenAuthors, setHiddenAuthors] = useState<string[]>([]);
  // Lo tuyo lleva tu nombre, como lo ven los demás (como en Facebook o
  // Instagram): la app nunca firma «Tú». Sabes que es tuyo por tu nombre y
  // porque sus opciones son corregir o quitar en vez de reportar.
  const [me, setMe] = useState(peekMyPublicName);
  useEffect(() => {
    let active = true;
    loadMyPublicName().then((value) => { if (active) setMe(value); }).catch(() => {});
    return () => { active = false; };
  }, []);
  // En reseñas reales tu nombre ya llega con la reseña; las de prueba dicen «Tú».
  // Lo tuyo lleva tu nombre público, nunca «Tú»; sin cuenta (desarrollo), el del perfil de ejemplo.
  const myName = me?.name ?? (__DEV__ ? DEMO_ME.name : undefined);
  const shownName = (author: string | undefined, mine?: boolean) => (mine && (!author || author === 'Tú') ? myName : author);
  // Correcciones hechas aquí mismo (cambió de platillo, la frase o la quitó):
  // se ven al momento, sin recargar la ficha. La llave es la de cada foto
  // (una reseña lleva hasta 5).
  const [photoEdits, setPhotoEdits] = useState<Record<string, { dish?: string; note?: string; removed?: boolean }>>({});
  const editKeyOf = (reviewKey: string, photo: { id?: string; url: string }) => `${reviewKey}#${photo.id ?? photo.url}`;
  // Las fotos de una reseña: las públicas o, en un lugar de prueba, las tuyas
  // guardadas en este teléfono (así se puede probar todo el flujo en DEV).
  const reviewPhotosOf = (review: (typeof fetchedReviews)[number]) => {
    const reviewKey = `${review.userId}-${review.timestamp}`;
    return (review.photos ?? []).flatMap((photo) => {
      const edit = photoEdits[editKeyOf(reviewKey, photo)];
      if (edit?.removed) return [];
      return [{
        id: photo.id,
        url: photo.url,
        hash: photo.hash,
        dish: edit && 'dish' in edit ? edit.dish : photo.dish,
        note: edit && 'note' in edit ? edit.note : photo.note,
      }];
    });
  };
  const customerPhotos = useMemo(() => {
    const byDish = new Map<string, DishPhoto[]>();
    fetchedReviews.forEach((review) => {
      if (hiddenAuthors.includes(review.userId)) return;
      reviewPhotosOf(review).forEach((photo) => {
        // Sin platillo, la foto sale en su reseña pero no en el menú.
        if (!photo.dish) return;
        // Por la identidad del platillo, no por el texto exacto (lib/dish-identity.ts).
        const key = dishKey(photo.dish);
        byDish.set(key, [...(byDish.get(key) ?? []), {
          url: photo.url,
          hash: photo.hash,
          by: review.author,
          avatar: review.avatarUrl,
          note: photo.note,
          at: review.timestamp,
          reviewId: review.reviewId,
          photoId: photo.id,
          userId: review.userId,
          mine: review.isMine,
        }]);
      });
    });
    return byDish;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchedReviews, hiddenAuthors, photoEdits, patioId]);
  // Todas las fotos de un platillo, en orden (`lib/dish-photos-order.ts`): las
  // de su nombre y las de sus otros nombres confirmados por el negocio.
  const photosFor = (item: { name: string; aliases?: string[]; photo?: string; photoHash?: string }) => orderDishPhotos(
    item.photo ? { url: item.photo, hash: item.photoHash } : undefined,
    dishKeysOf(item).flatMap((key) => customerPhotos.get(key) ?? []),
  );
  const peekStore = useRef(createStore<PeekState>(null)).current;
  // Vistazo: mantener presionado muestra la mejor foto, con quién y cuántas.
  const openDishPeek = (item: { name: string; aliases?: string[]; description?: string; price?: string | false; photo?: string; photoHash?: string }, sticky = false, touchY?: number) => {
    const photos = photosFor(item);
    if (!photos.length) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    peekStore.set({
      item: {
        name: item.name,
        description: item.description,
        price: item.price || undefined,
        photo: photos[0].url,
        hash: photos[0].hash,
        by: photos[0].by ? shownName(photos[0].by, photos[0].mine) ?? photos[0].by : patio?.name,
        count: photos.length,
      },
      sticky,
      touchY,
    });
  };
  // Fotos en su lugar: tocar un platillo con fotos las abre ahí mismo, dentro
  // del menú (una a la vez); tocarlo otra vez las cierra.
  const reduceMotion = useReduceMotion();
  const openDishStore = useRef(createStore<string | null>(null)).current;
  const openDishPhotos = (key: string | null) => {
    peekStore.set(null);
    // Con Reducir movimiento, las fotos aparecen sin animar el acomodo.
    if (!reduceMotion) LayoutAnimation.configureNext(LayoutAnimation.create(Motion.ms, 'easeInEaseOut', 'opacity'));
    openDishStore.set(key);
  };
  const toggleDish = (key: string) => openDishPhotos(openDishStore.get() === key ? null : key);
  useEffect(() => { openDishStore.set(null); peekStore.set(null); }, [patioId, openDishStore, peekStore]);
  // Todas las fotos de cada platillo, ordenadas una sola vez (no en cada pintada).
  const dishPhotosByKey = useMemo(() => {
    const byKey = new Map<string, DishPhoto[]>();
    menuGroups.forEach((group, groupIndex) => group.items.forEach((item) => {
      const photos = photosFor(item);
      if (photos.length) byKey.set(`${groupIndex}-${item.name}`, photos);
    }));
    return byKey;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [menuGroups, customerPhotos]);
  // Corregir platillo de tu foto (de qué platillo es): hoja propia, es otra tarea.
  const [fixingPhoto, setFixingPhoto] = useState<{ photo: DishPhoto; dish: string } | null>(null);
  // Dónde quedó cada platillo y cada reseña, para llevar de una a otra.
  const dishY = useRef<Record<string, number>>({});
  const reviewCardY = useRef<Record<string, number>>({});
  const photoKey = (photo: DishPhoto) => `${photo.userId}-${photo.at}`;
  // Carga de fotos: primero lo que se ve, y un poco antes de que se necesite.
  // · Al poner el dedo en un platillo ya empieza a bajar su foto (le gana
  //   unos 200 ms al toque y al vistazo).
  // · Al dejar de desplazarte, bajan las portadas de los platillos en
  //   pantalla: si te detuviste, es que los estás leyendo.
  // · Las fotos de las reseñas, solo cuando las reseñas están cerca.
  const prefetched = useRef(new Set<string>());
  const prefetchPhotos = (urls: string[]) => {
    // A la misma medida con la que se dibujan, o la caché no acierta.
    const fresh = urls.map((url) => sizedPhoto(url, windowWidth)).filter((url) => !prefetched.current.has(url));
    if (!fresh.length) return;
    fresh.forEach((url) => prefetched.current.add(url));
    void Image.prefetch(fresh, { cachePolicy: 'memory-disk' }).catch(() => {});
  };
  const prefetchVisibleCovers = (scrollY: number) => {
    const { cardY, menuY } = menuFrame.current;
    const urls: string[] = [];
    menuGroups.forEach((group, groupIndex) => {
      const groupTop = groupY.current[groupIndex];
      if (groupTop == null) return;
      group.items.forEach((item) => {
        const key = `${groupIndex}-${item.name}`;
        const dishTop = dishY.current[key];
        if (dishTop == null) return;
        const y = cardY + menuY + groupTop + dishTop;
        if (y < scrollY - 80 || y > scrollY + windowHeight + 80) return;
        const cover = dishPhotosByKey.get(key)?.[0]?.url;
        if (cover) urls.push(cover);
      });
    });
    prefetchPhotos(urls);
  };
  const [reviewsNear, setReviewsNear] = useState(false);
  const reviewsNearRef = useRef(false);
  const markReviewsNear = () => {
    if (reviewsNearRef.current) return;
    reviewsNearRef.current = true;
    setReviewsNear(true);
  };
  // Me gusta de una foto = me gusta de la reseña de donde sale: una visita,
  // un solo «me gusta». Sin corazón en las del lugar ni en las tuyas.
  const photoLike = (photo: DishPhoto): DishGalleryLike | undefined => (
    photo.by && !photo.mine ? (reviewLikes[photoKey(photo)] ?? { count: 0, mine: false }) : undefined
  );
  const togglePhotoLike = (photo: DishPhoto) => {
    const key = photoKey(photo);
    // La galería ya pintó el corazón; la ficha se pone al día sin frenarla.
    startTransition(() => {
      setReviewLikes((current) => {
        const like = current[key] ?? { count: 0, mine: false };
        return { ...current, [key]: { mine: !like.mine, count: Math.max(0, like.count + (like.mine ? -1 : 1)) } };
      });
    });
    if (photo.reviewId) void toggleReviewLike(photo.reviewId);
  };
  const dishTarget = (name: string) => {
    const key = dishKey(name);
    for (let group = 0; group < menuGroups.length; group++) {
      const found = menuGroups[group].items.find((candidate) => dishKeysOf(candidate).includes(key));
      if (found) return { key: `${group}-${found.name}`, group };
    }
    return null;
  };
  // Saltos dentro de la ficha (de la reseña al platillo y al revés): siempre
  // con una cápsula para regresar a donde estabas (orientación). Se va al
  // tocarla, o sola si regresas desplazándote.
  const [returnTo, setReturnTo] = useState<{ label: string; y: number; icon: 'arrow-up' | 'arrow-down' } | null>(null);
  const returnRef = useRef<{ y: number; armed: boolean } | null>(null);
  const offerReturn = (label: string, icon: 'arrow-up' | 'arrow-down') => {
    const origin = { y: lastScrollY.current, armed: false };
    returnRef.current = origin;
    setReturnTo({ label, y: origin.y, icon });
    // Se arma cuando ya terminó el salto: antes, la posición aún está cerca del origen.
    setTimeout(() => { if (returnRef.current === origin) origin.armed = true; }, 900);
  };
  const clearReturn = () => {
    returnRef.current = null;
    setReturnTo(null);
  };
  const goBackFromJump = () => {
    if (!returnTo) return;
    Haptics.selectionAsync().catch(() => {});
    scrollRef.current?.scrollTo({ y: Math.max(0, returnTo.y), animated: true });
    clearReturn();
  };
  // De la foto a su reseña (más abajo en la ficha), con todas las reseñas a la vista.
  const jumpToReview = async (key: string) => {
    offerReturn('Volver al platillo', 'arrow-up');
    markReviewsNear();
    if (ratingFilter !== null) setRatingFilter(null);
    // Con reseñas por partes, la de esa foto puede no estar cargada aún.
    const target = fetchedReviews.find((review) => `${review.userId}-${review.timestamp}` === key);
    if (target) await reviewsPaged.ensureListed(target).catch(() => {});
    setTimeout(() => {
      const y = reviewCardY.current[key];
      if (y == null) return;
      scrollRef.current?.scrollTo({ y: Math.max(0, menuFrame.current.cardY + reviewsY.current + y - insets.top - 8), animated: true });
    }, 80);
  };
  // De la foto de una reseña a su platillo en el menú (opcional, desde «Ver en
  // el menú»): abre sus fotos ahí y ofrece volver a la reseña.
  const showDishInMenu = (dishName: string) => {
    const target = dishTarget(dishName);
    if (!target) return;
    offerReturn('Volver a la reseña', 'arrow-down');
    openDishPhotos(target.key);
    setTimeout(() => {
      const { cardY, menuY } = menuFrame.current;
      const groupTop = groupY.current[target.group];
      const dishTop = dishY.current[target.key];
      if (groupTop == null || dishTop == null) return;
      scrollRef.current?.scrollTo({ y: Math.max(0, cardY + menuY + groupTop + dishTop - barHeight - 8), animated: true });
    }, 260);
  };
  // Llegaste buscando un platillo (Explorar): la ficha baja hasta él (Jev, 86 %: sin verlo,
  // dudan que lo haya hoy), sin abrir sus fotos. Arriba de la ficha, en grande, solo va el
  // aviso del lugar (Parco, 3 dic 2026).
  const focusedDish = useRef<string | null>(null);
  // Al llegar (Parco, 7 dic 2026, opción A): el platillo queda a un tercio de la pantalla, con su
  // sección arriba, iluminado en el gris del sistema, como la fila a la que te lleva la búsqueda
  // de Ajustes en iOS. Se apaga en 200 ms con tu primer gesto (desplazar o tocar), nunca por
  // tiempo; VoiceOver cae en ese platillo.
  const [arrivedDish, setArrivedDish] = useState<string | null>(null);
  const arrivedFade = useRef(new Animated.Value(1)).current;
  const arrivedRef = useRef<string | null>(null);
  const dishNameNodes = useRef<Record<string, View | null>>({});
  const leaveArrival = () => {
    if (!arrivedRef.current) return;
    arrivedRef.current = null;
    Animated.timing(arrivedFade, { toValue: 0, duration: Motion.ms, useNativeDriver: true }).start(() => setArrivedDish(null));
  };
  useEffect(() => {
    // Sin platillo (Mi Patio lo suelta al irse), la próxima llegada al mismo vuelve a bajar.
    if (!focusDish) { focusedDish.current = null; return; }
    if (!menuGroups.length || focusedDish.current === focusDish) return;
    const target = dishTarget(focusDish);
    if (!target) return;
    focusedDish.current = focusDish;
    let tries = 0;
    const goThere = () => {
      const { cardY, menuY } = menuFrame.current;
      const groupTop = groupY.current[target.group];
      const dishTop = dishY.current[target.key];
      if (groupTop == null || dishTop == null || !cardY) {
        if (tries++ < 10) setTimeout(goThere, 150);
        return;
      }
      arrivedFade.setValue(1);
      arrivedRef.current = target.key;
      setArrivedDish(target.key);
      scrollRef.current?.scrollTo({ y: Math.max(0, cardY + menuY + groupTop + dishTop - Math.round(windowHeight / 3)), animated: true });
      // VoiceOver: en cuanto termina de bajar, lee ese platillo.
      setTimeout(() => {
        const tag = findNodeHandle(dishNameNodes.current[target.key]);
        if (tag) AccessibilityInfo.setAccessibilityFocus(tag);
      }, 500);
    };
    const timer = setTimeout(goThere, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusDish, menuGroups]);
  // Llegaste desde Actividad o desde «Comentar» en las reseñas de un perfil: baja a esa
  // reseña (la tuya con «mia») con sus comentarios abiertos.
  const focusedReview = useRef<string | null>(null);
  useEffect(() => {
    if (!focusReview || focusedReview.current === focusReview || !fetchedReviews.length) return;
    const target = focusReview === 'mia'
      ? fetchedReviews.find((review) => review.isMine)
      : fetchedReviews.find((review) => review.reviewId === focusReview)
        // Reseñas de ejemplo (desarrollo): «autor-fecha» desde el perfil de esa persona.
        ?? fetchedReviews.find((review) => !review.reviewId && focusReview.startsWith(`${review.userId}-`));
    if (!target) return;
    focusedReview.current = focusReview;
    const key = `${target.userId}-${target.timestamp}`;
    markReviewsNear();
    if (ratingFilter !== null) setRatingFilter(null);
    setExpandedThreads((current) => ({ ...current, [key]: true }));
    let tries = 0;
    const goThere = () => {
      const y = reviewCardY.current[key];
      if (y == null || !menuFrame.current.cardY) {
        if (tries++ < 15) setTimeout(goThere, 200);
        return;
      }
      scrollRef.current?.scrollTo({ y: Math.max(0, menuFrame.current.cardY + reviewsY.current + y - insets.top - 8), animated: true });
    };
    reviewsPaged.ensureListed(target).catch(() => {}).finally(() => setTimeout(goThere, 300));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusReview, fetchedReviews]);
  const reportPhoto = (photo: DishPhoto, reason: 'inaccurate' | 'abuse', dishName: string) => {
    const thanks = () => Alert.alert(noWidow('Gracias por avisarnos'), noWidow('Revisaremos esta foto.'));
    // Fotos de prueba (sin reseña real): mismo aviso, para probar el flujo.
    if (!photo.reviewId || !isRealReviewId(photo.reviewId)) { thanks(); return; }
    reportContent('review', photo.reviewId, reason, reason === 'inaccurate' ? `Foto que no es de ${dishName}` : 'Foto de platillo')
      .then(thanks)
      .catch((error: Error) => {
        if (/Inicia sesión/.test(error.message)) askToSignIn();
        else Alert.alert(noWidow('No se envió el reporte'), noWidow(error.message));
      });
  };
  const askRemovePhoto = (photo: DishPhoto) => {
    Alert.alert(noWidow('¿Quitar tu foto?'), noWidow('Tu reseña se queda; solo deja de verse la foto.'), [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Quitar foto',
        style: 'destructive',
        onPress: () => {
          const remote = photo.photoId && photo.reviewId && isRealReviewId(photo.reviewId) ? removeMyReviewPhoto(photo.photoId, photo.url) : Promise.resolve();
          remote.then(
            () => setPhotoEdits((current) => ({ ...current, [editKeyOf(photoKey(photo), { id: photo.photoId, url: photo.url })]: { removed: true } })),
            () => Alert.alert(noWidow('No se quitó la foto'), noWidow('Revisa tu conexión e inténtalo otra vez.')),
          );
        },
      },
    ]);
  };
  // «···» de cada foto de cliente: la tuya se corrige o se quita; la de otro se reporta.
  const photoMenu = (photo: DishPhoto, dishName: string): ActionSheetOption[] => {
    if (!photo.by) return [];
    const seeReview: ActionSheetOption = { label: photo.mine ? 'Ver mi reseña' : 'Ver la reseña', icon: 'chatbubble-outline', onPress: () => jumpToReview(photoKey(photo)) };
    if (photo.mine) {
      return [
        seeReview,
        { label: 'Corregir platillo', icon: 'create-outline', afterDismiss: true, onPress: () => setFixingPhoto({ photo, dish: dishName }) },
        { label: 'Quitar foto', icon: 'trash-outline', destructive: true, afterDismiss: true, onPress: () => askRemovePhoto(photo) },
      ];
    }
    return [
      seeReview,
      { label: 'No es de este platillo', icon: 'help-circle-outline', afterDismiss: true, onPress: () => reportPhoto(photo, 'inaccurate', dishName) },
      { label: 'Reportar foto', icon: 'flag-outline', afterDismiss: true, onPress: () => reportPhoto(photo, 'abuse', dishName) },
    ];
  };
  const dishNames = useMemo(() => [...new Set(menuGroups.flatMap((group) => group.items.map((item) => item.name)))], [menuGroups]);
  const recentRecordedId = useRef<string | null>(null);
  useEffect(() => {
    if (own || !patio || recentRecordedId.current === patio.id) return;
    recentRecordedId.current = patio.id;
    void recordRecentPatio(patio, 'opened').catch(() => {});
  }, [own, patio]);
  const reviews = useMemo(() => fetchedReviews.filter((review) => !hiddenAuthors.includes(review.userId)), [fetchedReviews, hiddenAuthors]);
  useEffect(() => { setHiddenAuthors([]); }, [patioId]);
  const heroPhoto = useMemo(() => heroPhotoFor(patioId ?? cleanId ?? ''), [patioId, cleanId]);
  // Promedio, total y estrellas del servidor; la lista llega de 20 en 20.
  const { average: ratingAverage, total: reviewTotal, byStars: ratingDistribution } = reviewsPaged.summary;
  const visibleReviews = useMemo(
    () => reviewsPaged.list.filter((review) => !hiddenAuthors.includes(review.userId)),
    [reviewsPaged.list, hiddenAuthors],
  );
  const businessOpeningLabel = useMemo(() => {
    // Con historia y sin año, el mismo lugar dice «Su historia».
    const fallback = patio?.hasStory ? 'Su historia' : null;
    if (!patio?.businessOpenedAt) return fallback;
    const openedAt = new Date(patio.businessOpenedAt);
    if (Number.isNaN(openedAt.getTime())) return fallback;
    return `Abrió en ${openedAt.getFullYear()}`;
  }, [patio?.businessOpenedAt, patio?.hasStory]);
  const earnedBadges = useMemo(() => {
    if (!patio) return [];
    const itemCount = patio.menu.reduce((total, section) => total + section.items.length, 0);
    return [
      ...(itemCount >= 8 ? [{ id: 'menu', icon: 'checkmark-circle' as const, title: 'Menú completo', detail: 'Publica información suficiente para decidir antes de llegar.' }] : []),
      ...(patio.isNeighborhoodFavorite ? [{ id: 'community', icon: 'heart' as const, title: 'Reconocido por su comunidad', detail: 'Mantiene una reputación positiva entre quienes lo visitan.' }] : []),
      // Sin «Trayectoria» (Parco, 4 dic 2026): el año lo dice el negocio y no se
      // corrobora; un distintivo de Patio solo sale de lo que Patio puede contar.
    ];
  }, [patio]);
  const activeBadge = earnedBadges.find((badge) => badge.id === activeBadgeId) ?? null;
  const reviewedToday = !!userReview && new Date(userReview.timestamp).toDateString() === new Date().toDateString();

  // Seguir, como Instagram: «Seguir» sigue de un toque; «Siguiendo» abre
  // agregar a una lista o dejar de seguir.
  const followAnchor = useRef<View>(null);
  const [followMenu, setFollowMenu] = useState(false);
  // Notificaciones por lugar con la campana de YouTube tal cual (2026-11-21):
  // desde «Siguiendo» eliges «Todas», «Personalizadas» (por defecto, en tu
  // resumen del día) o «Ninguna».
  const [notifyMode, setNotifyMode] = useState<PatioNotifyMode | null>(null);
  const muted = notifyMode === 'off';
  useEffect(() => {
    if (!patio?.id || !isSaved || own) { setNotifyMode(null); return; }
    let active = true;
    // Lo que aún no sale manda sobre lo del servidor.
    Promise.all([
      getPatioNotificationModes().catch(() => null),
      pendingPlaceOutbox('bell').catch((): Record<string, PatioNotifyMode> => ({})),
    ]).then(([modes, waiting]) => { if (active) setNotifyMode(waiting[patio.id] ?? modes?.get(patio.id) ?? null); }).catch(() => {});
    return () => { active = false; };
  }, [isSaved, own, patio?.id]);
  const placeId = patio?.id;
  const refreshInList = useCallback(() => {
    if (!placeId || own) return;
    getCollections().then((lists) => setInList(lists.some((list) => list.patioIds.includes(placeId)))).catch(() => {});
  }, [own, placeId]);
  useEffect(() => { refreshInList(); }, [refreshInList]);
  const chooseNotifyMode = async (mode: PatioNotifyMode) => {
    if (!patio?.id || mode === notifyMode) return;
    const before = notifyMode;
    setNotifyMode(mode);
    try {
      if (!(await queueBell(patio.id, mode))) throw new Error('sin cuenta');
    } catch {
      setNotifyMode(before);
      Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Entra a tu cuenta y revisa tu conexión.'));
    }
  };
  // Al seguir, el aviso de abajo (components/toast) dice que llegarán avisos y deja cambiarlos
  // ahí mismo, como YouTube al suscribirte; sin cuenta, pide entrar para recibirlos. Se va solo a
  // los 4 s, al cerrarlo o al moverse por la ficha.
  // Nombre sobre la foto: dos líneas en Type.story o Type.storyTitle y hasta tres
  // en Type.storySection, que conservan el interlineado de Editorial
  // (encogerla a mano lo abre y corta acentos). Nunca se corta con «…» salvo
  // un nombre que no quepa ni así; entonces el sello no va pegado al texto.
  const [titleStep, setTitleStep] = useState(0);
  const [titleClamped, setTitleClamped] = useState(false);
  useEffect(() => { setTitleStep(0); setTitleClamped(false); }, [patio?.name]);
  // Descripción del negocio sobre la foto, completa (hasta 80, dos renglones),
  // como la bio de un perfil. Una antigua más larga se corta en dos renglones.
  const description = patio?.reason.trim() ?? '';
  // La foto crece si la identidad (nombre largo + descripción abierta) no cabe
  // debajo de volver y compartir: nunca se enciman. Su alto se guarda con la forma que tenía al
  // medirse (`identityShape`), así se sabe si ya es el de lo que se ve.
  const [identityLayout, setIdentityLayout] = useState<{ shape: string; height: number } | null>(null);
  const identityHeight = identityLayout?.height ?? 0;
  // Con qué tamaño cupo el nombre (baja de tamaño si no cabe en dos renglones).
  const [titleFit, setTitleFit] = useState<string | null>(null);
  // Datos junto a seguidores (ViewThatFits de Apple): el ancho del renglón de «Seguir»
  // y, medidos aparte y sin ancho, lo que piden la línea completa y los seguidores solos.
  // Antes se contaban los renglones del texto ya acomodado en la fila y, en un iPhone, la
  // línea se cortaba bajo «Editar perfil» («$100–20…»; Parco, 6 dic 2026).
  const [metaRowWidth, setMetaRowWidth] = useState<number | null>(null);
  const [metaLineWidth, setMetaLineWidth] = useState<number | null>(null);
  const [followersWidth, setFollowersWidth] = useState<number | null>(null);
  // La ficha se ve completa y ya acomodada, nunca por partes (Parco, 22 dic 2026: «que
  // simplemente abra en la posición que es»; en sus videos el nombre bajaba 12 y la promoción
  // empujaba el menú). Mientras se mide su encabezado con la forma que va a tener, el nombre con
  // el tamaño que cabe, la columna de «me gusta» y el renglón de datos, sigue la rueda. Ya a la
  // vista, se queda.
  const shownFor = useRef<string | null>(null);
  const [likeMeasuredFor, setLikeMeasuredFor] = useState<string | null>(null);
  // Por si algo no se llegara a medir, nunca se queda en la rueda: al segundo se ve igual.
  const [settleGaveUp, setSettleGaveUp] = useState<string | null>(null);
  useEffect(() => {
    if (!patio?.id) return;
    const placeId = patio.id;
    const timer = setTimeout(() => { if (shownFor.current !== placeId) setSettleGaveUp(placeId); }, 1000);
    return () => clearTimeout(timer);
  }, [patio?.id]);
  // Cuenta la vista para «Hoy» del negocio (anónima, una al día); el dueño no.
  useEffect(() => {
    if (!patio?.id || own) return;
    void recordPatioView(patio.id);
    track('open_place', { negocio_id: patio.id, dish: focusDish, review: focusReview ? 'si' : undefined });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patio?.id, own]);
  const heroHeight = Math.max(HERO_HEIGHT, insets.top + 8 + 44 + 16 + identityHeight + 44);
  // La foto de fondo siempre cubre el encabezado aunque crezca por un nombre largo.
  const backdropHeight = heroHeight + 120;
  // Un aviso a la vez: seguir, entrar para recibir los avisos o la cuenta copiada.
  const [toast, setToast] = useState<{ kind: 'follow' | 'account' | 'copied'; text?: string } | null>(null);
  const toastScrollY = useRef<number | null>(null);
  const showToast = (next: NonNullable<typeof toast>) => { toastScrollY.current = null; setToast(next); };
  const handleFollowPress = async () => {
    if (isSaved) { setFollowMenu(true); return; }
    await handleToggleSaved();
    const [{ data }, prefs] = await Promise.all([
      supabase.auth.getSession(),
      getRemoteNotificationPreferences().catch(() => null),
    ]);
    if (!data.session || data.session.user.is_anonymous) {
      // Sin cuenta lo sigues en este teléfono, pero el lugar no te cuenta ni te llegan sus avisos:
      // la cuenta se pide aquí, cuando sirve (Parco y Jev, 24 dic 2026: 55 % al seguir, guardar o
      // reseñar; 1 % al abrir la app).
      showToast({ kind: 'account' });
    } else if (prefs?.patioPublications) {
      // Al seguir, como YouTube: «Personalizadas» (la fila del servidor llega
      // un momento después).
      setNotifyMode((current) => current ?? 'digest');
      // El permiso se pide aquí, al seguir, donde se entiende para qué es (Parco, 1 ene 2027: la bienvenida va directo al
      // Mapa). Sin él no se promete ningún aviso.
      if (await requestSystemNotificationPermission().catch(() => false)) showToast({ kind: 'follow' });
    }
  };
  useEffect(() => { if (!isSaved) setToast((current) => (current?.kind === 'copied' ? current : null)); }, [isSaved]);

  // Like por platillo: micro-señal de compromiso de fricción casi cero,
  // independiente de la reseña completa (lib/dish-likes.ts).
  const [likedDishNames, setLikedDishNames] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!patio?.id) return;
    getLikedDishNames(patio.id).then(setLikedDishNames).catch(() => {});
  }, [patio?.id]);

  // El conteo de «me gusta» de cada platillo (con el corazón, en Mi Patio y en la ficha pública), el
  // aviso especial de las últimas 24 horas, el platillo destacado y, en Mi Patio con Pro, la
  // estrella de cada platillo llegan del controlador junto con la ficha: abre ya con ellos.
  // Dónde está (Parco, 5 y 13 dic 2026): su local con la gota de Explorar; con varias
  // sucursales, una sola, la que tocaste en el Mapa o la que te queda más cerca; en un
  // tianguis, donde se pone hoy (o el siguiente día que sale), con el doble círculo. Si en el
  // Mapa escoges otra, la ficha enseña esa.
  const weekday = new Date().getDay();
  const placeMap = useMemo(() => (patio ? placeMarks(patio, weekday) : []), [patio, weekday]);
  const mapMark = patio ? mainMark(patio, placeMap, weekday, { here, key: branch }) : null;
  const km = markDistance(here, mapMark);
  // Barra de secciones (menús de 4 secciones o más): aparece fija arriba en
  // cuanto el menú llega a la parte de arriba, marca la sección en pantalla y
  // lleva a la que toques. Patrón de las apps de comida (ley de Jakob). Sin
  // «volver» (decisión de Parco, 8 nov): toda la barra es para las secciones.
  const scrollRef = useRef<ScrollView>(null);
  // «Volver arriba» (NN/g, Loranger 2017): solo en fichas de más de cuatro
  // pantallas; aparece ya abajo cuando la persona empieza a subir o llega al
  // final, y se va al seguir bajando. Círculo de vidrio sin texto, al centro,
  // que sube desde el borde de abajo y ahí se queda quieto (decisión de Parco);
  // VoiceOver dice «Volver arriba».
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  // Se prende mientras el final del menú sube de 75 % a 45 % de la pantalla: ya no hay platillos abajo, donde está la luz.
  const lightReveal = useMemo(() => Animated.subtract(heroPullY, menuEnd).interpolate({
    inputRange: [-windowHeight * 0.75, -windowHeight * 0.45], outputRange: [0, 1], extrapolate: 'clamp',
  }), [heroPullY, menuEnd, windowHeight]);
  const [contentHeight, setContentHeight] = useState(0);
  const longFicha = contentHeight > windowHeight * 4;
  const lastScrollY = useRef(0);
  const backToTopShown = useRef(false);
  const backToTopOpacity = useRef(new Animated.Value(0)).current;
  const [backToTopVisible, setBackToTopVisible] = useState(false);
  // Sobre la foto, la barra de estado en blanco, como el vidrio (Apple: lo de encima de una foto,
  // claro); ya en la tarjeta, la del tema.
  const overPhotoRef = useRef(true);
  const [overPhoto, setOverPhoto] = useState(true);
  const followPhoto = (y: number) => {
    const next = y < heroHeight - insets.top;
    if (next === overPhotoRef.current) return;
    overPhotoRef.current = next;
    setOverPhoto(next);
  };
  // Tu ficha (Mi Patio) esconde la barra de abajo al bajar, como las demás pestañas (QA de Parco, 31 dic 2026).
  const { onScroll: onTabBarScroll } = useTabBarScroll();
  const updateBackToTop = (y: number) => {
    const delta = y - lastScrollY.current;
    lastScrollY.current = y;
    let next = backToTopShown.current;
    if (!longFicha || y < windowHeight * 2) next = false;
    else if (delta < -6 || y + windowHeight >= contentHeight - 80) next = true;
    else if (delta > 6) next = false;
    if (next === backToTopShown.current) return;
    backToTopShown.current = next;
    setBackToTopVisible(next);
    Animated.timing(backToTopOpacity, { toValue: next ? 1 : 0, duration: Motion.ms, easing: next ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic), useNativeDriver: true }).start();
  };
  const scrollToTop = useCallback(() => {
    Haptics.selectionAsync().catch(() => {});
    scrollRef.current?.scrollTo({ y: 0, animated: true });
  }, []);
  const backToTopBottom = own ? bottomTabClearance(insets.bottom) : insets.bottom + 16;
  const menuFrame = useRef({ cardY: 0, menuY: 0, menuHeight: 0 });
  const groupY = useRef<number[]>([]);
  const reviewsY = useRef(0);
  const noticesY = useRef(0);
  const barHeight = insets.top + 52;
  // Llegaste desde un «me gusta» a tu promoción (Actividad, 22 dic 2026): la ficha sube a ella, como
  // abrir el post desde la actividad de Instagram. Mi Patio lo suelta al irse.
  const focusedNotice = useRef<string | null>(null);
  useEffect(() => {
    if (!focusNotice) { focusedNotice.current = null; return; }
    if (focusedNotice.current === focusNotice || !highlights.notice) return;
    focusedNotice.current = focusNotice;
    let tries = 0;
    const goThere = () => {
      if (!menuFrame.current.cardY) {
        if (tries++ < 10) setTimeout(goThere, 150);
        return;
      }
      scrollRef.current?.scrollTo({ y: Math.max(0, menuFrame.current.cardY + noticesY.current - insets.top - 8), animated: true });
    };
    const timer = setTimeout(goThere, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusNotice, highlights.notice]);
  const [barVisible, setBarVisible] = useState(false);
  const barVisibleRef = useRef(false);
  const barOpacity = useRef(new Animated.Value(0)).current;
  const [activeSection, setActiveSection] = useState(0);
  const activeSectionRef = useRef(0);
  const followSections = (scrollY: number) => {
    const { cardY, menuY, menuHeight } = menuFrame.current;
    const top = cardY + menuY;
    const visible = menuHeight > 0 && scrollY + barHeight >= top - 8 && scrollY + barHeight <= top + menuHeight - 48;
    if (visible !== barVisibleRef.current) {
      barVisibleRef.current = visible;
      setBarVisible(true);
      // Baja desde arriba y se asienta (sale más rápido de lo que entra),
      // como la barra de una app de comida; antes solo se desvanecía.
      Animated.timing(barOpacity, {
        toValue: visible ? 1 : 0,
        duration: Motion.ms,
        easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        if (!barVisibleRef.current) setBarVisible(false);
      });
    }
    const line = scrollY + barHeight + 16 - top;
    let current = 0;
    groupY.current.forEach((y, index) => { if (y != null && y <= line) current = index; });
    if (current !== activeSectionRef.current) {
      activeSectionRef.current = current;
      setActiveSection(current);
    }
  };
  const jumpToSection = (index: number) => {
    const { cardY, menuY } = menuFrame.current;
    const y = groupY.current[index];
    if (y == null) return;
    scrollRef.current?.scrollTo({ y: Math.max(0, cardY + menuY + y - barHeight - 8), animated: true });
  };

  // «Qué tan lleno»: 100 % automático, de visitas reales (geocercas de quienes dan la
  // ubicación «Siempre», lib/visits). Sin visitas suficientes no aparece, como en Google
  // (Parco, 4 dic 2026; Jev y CDF en docs/QUE_TAN_LLENO_2026-12-01.md). Sin preguntas.
  const [busyness, setBusyness] = useState<Busyness | null>(null);
  // Mientras el dedo recorre sus horas, la ficha no se desplaza (como Hoy).
  const [scrubbing, setScrubbing] = useState(false);
  useEffect(() => {
    if (!patio?.id) return;
    let active = true;
    setBusyness(null);
    getPlaceBusyness(patio.id, patio.weeklyHours).then((value) => { if (active) setBusyness(value); }).catch(() => {});
    return () => { active = false; };
  }, [patio?.id, patio?.weeklyHours]);
  // «Me gusta» y recomendado por la identidad del platillo: si te gustó
  // «Pozole» y hoy es «Pozole rojo» (mismo platillo para el negocio), sale con
  // tu corazón y suma sus «me gusta».
  const likedKeys = useMemo(() => new Set([...likedDishNames].map(dishKey)), [likedDishNames]);
  const likeCountByKey = useMemo(() => {
    const byKey = new Map<string, number>();
    Object.entries(dishLikeCounts).forEach(([name, count]) => byKey.set(dishKey(name), (byKey.get(dishKey(name)) ?? 0) + count));
    return byKey;
  }, [dishLikeCounts]);
  // Cuántos «me gusta» tiene cada platillo, con todos sus nombres: va debajo de su corazón
  // (components/dish-like.tsx, Parco y Jev, 22 dic 2026). La columna mide lo que la cuenta más ancha
  // del menú; en tu ficha, si nadie ha dado «me gusta», no hay columna y los precios van a la orilla.
  const likesOf = useCallback((item: { name: string; aliases?: string[] }) => dishKeysOf(item).reduce((sum, key) => sum + (likeCountByKey.get(key) ?? 0), 0), [likeCountByKey]);
  const menuLikeCounts = useMemo(() => menuGroups.flatMap((section) => section.items.map(likesOf)), [menuGroups, likesOf]);
  const [likeWidth, setLikeWidth] = useState(DISH_LIKE_MIN_WIDTH);
  const likeColumn = !own || menuLikeCounts.some((count) => count > 0);
  const featuredKey = highlights.featuredDish ? dishKey(highlights.featuredDish) : null;
  const handleFeatureDish = async (item: { name: string; aliases?: string[] }) => {
    if (!patio?.id) return;
    const dishName = item.name;
    const next = featuredKey && dishKeysOf(item).includes(featuredKey) ? null : dishName;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      await setFeaturedDish(patio.id, next);
      setHighlights((current) => ({ ...current, featuredDish: next ? canonicalDishName(next) : null }));
    } catch (error) {
      Alert.alert(noWidow('No pudimos destacar'), noWidow(error instanceof Error ? error.message : 'Inténtalo otra vez.'));
    }
  };

  // «Me gusta» del aviso especial: al instante; el teléfono lo recuerda y, con cuenta, el servidor.
  const handleNoticeLike = (like: boolean) => {
    const id = highlights.notice?.id;
    if (!patio?.id || !id) return;
    setHighlights((current) => current.notice?.id === id && !!current.notice.liked !== like
      ? { ...current, notice: { ...current.notice, liked: like, likes: Math.max(0, (current.notice.likes ?? 0) + (like ? 1 : -1)) } }
      : current);
    if (like) track('notice_liked', { negocio_id: patio.id });
    void setNoticeLike(id, like);
  };
  // Comentarios del aviso: su propia pantalla, como los comentarios de un post.
  const handleNoticeComment = () => {
    const notice = highlights.notice;
    if (!patio?.id || !notice?.id) return;
    router.push({ pathname: '/aviso/[id]', params: { id: notice.id, lugar: patio.id, nombre: patio.name, ...(own ? { propio: '1' } : {}) } });
  };
  const handleNoticeShare = () => {
    const notice = highlights.notice;
    if (!patio?.id || !notice) return;
    void shareNotice({ placeId: patio.id, placeName: patio.name, body: notice.body, image: notice.image, noticeId: notice.id });
  };

  const handleToggleDishLike = async (item: { name: string; aliases?: string[] }) => {
    if (!patio?.id) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const keys = dishKeysOf(item);
    // Si ya te gustaba con otro de sus nombres, se quita ese; si no, se da con el de hoy.
    const likedNames = [...likedDishNames].filter((name) => keys.includes(dishKey(name)));
    const names = likedNames.length ? likedNames : [item.name];
    for (const name of names) {
      const nowLiked = await toggleDishLike(patio.id, name);
      if (nowLiked) track('like_dish', { negocio_id: patio.id, dish: name });
      const key = canonicalDishName(name);
      setLikedDishNames((current) => {
        const next = new Set(current);
        if (nowLiked) next.add(key); else next.delete(key);
        return next;
      });
      setDishLikeCounts((current) => ({ ...current, [key]: Math.max(0, (current[key] ?? 0) + (nowLiked ? 1 : -1)) }));
    }
  };

  useEffect(() => {
    const likes: Record<string, { count: number; mine: boolean }> = {};
    const replies: Record<string, ReviewThreadReply[]> = {};
    reviews.forEach((review) => {
      const key = `${review.userId}-${review.timestamp}`;
      const synthetic = review.userId.startsWith('demo-');
      likes[key] = { count: demoReviewLikes(review), mine: false };
      const thread = demoReviewThread(review, key, patio?.name ?? 'El Patio');
      if (thread.length) replies[key] = thread;
      if (review.businessReply) {
        replies[key] = [
          {
            id: `${key}-official`,
            author: patio?.name ?? 'El Patio',
            body: review.businessReply,
            likes: synthetic ? 4 : 0,
            patio: true,
            timeLabel: synthetic ? '1 h' : review.businessRepliedAt && Number.isFinite(Date.parse(review.businessRepliedAt))
              ? shortDate(review.businessRepliedAt)
              : undefined,
          },
          ...(replies[key] ?? []),
        ];
      }
    });
    setReviewLikes(likes);
    setReviewReplies(replies);
  }, [patio?.name, reviews]);

  // Overlay de datos reales sobre las reseñas reales (las que sí tienen
  // reviewId de Supabase) — las demo/sintéticas de arriba se quedan tal
  // cual, esto solo reemplaza el conteo/mine de las genuinas.
  useEffect(() => {
    const realReviews = reviews.filter((review) => !!review.reviewId);
    if (!realReviews.length) return;
    const reviewIds = realReviews.map((review) => review.reviewId!);
    Promise.all([getReviewLikeCounts(reviewIds), getLikedReviewIds(reviewIds)]).then(([counts, liked]) => {
      setReviewLikes((current) => {
        const next = { ...current };
        for (const review of realReviews) {
          const key = `${review.userId}-${review.timestamp}`;
          next[key] = { count: counts[review.reviewId!] ?? 0, mine: liked.has(review.reviewId!) };
        }
        return next;
      });
    }).catch(() => {});
  }, [reviews]);

  // Comentarios guardados de las reseñas reales; se suman después de la
  // respuesta oficial del negocio y reemplazan la carga anterior.
  useEffect(() => {
    const realReviews = reviews.filter((review) => isRealReviewId(review.reviewId));
    if (!realReviews.length || !patio?.id) return;
    let active = true;
    getReviewComments(realReviews.map((review) => review.reviewId!), { id: patio.id, name: patio.name }).then((comments) => {
      if (!active) return;
      setReviewReplies((current) => {
        const next = { ...current };
        for (const review of realReviews) {
          const key = `${review.userId}-${review.timestamp}`;
          const saved = comments.filter((comment) => comment.reviewId === review.reviewId).map((comment): ReviewThreadReply => ({
            id: comment.id,
            author: comment.author,
            body: comment.body,
            likes: comment.likes,
            mine: comment.mine,
            patio: comment.byPatio,
            parentId: comment.parentId,
            timeLabel: commentTimeLabel(comment.createdAt),
            real: true,
            userId: comment.userId,
          }));
          next[key] = [...(next[key] ?? []).filter((reply) => !reply.real), ...saved];
        }
        return next;
      });
      setReplyLikes((current) => {
        const next = { ...current };
        for (const comment of comments) next[comment.id] = { count: comment.likes, mine: comment.liked };
        return next;
      });
    }).catch(() => {});
    return () => { active = false; };
  }, [reviews, patio?.id, patio?.name]);

  const appendReply = (reviewKey: string, reply: ReviewThreadReply) => {
    setReviewReplies((current) => ({ ...current, [reviewKey]: [...(current[reviewKey] ?? []), reply] }));
    setExpandedThreads((current) => ({ ...current, [reviewKey]: true }));
    setReplyDraft('');
    setReplyingTo(null);
    setReplyingToComment(null);
  };

  const askToSignIn = () => router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/patio/${patio?.id ?? ''}` } });

  // Publica un comentario o una respuesta. Las reseñas de demostración y las
  // locales no existen en el servidor: ahí el comentario se queda en el teléfono.
  const sendComment = async (reviewId: string | undefined, reviewKey: string, parent?: ReviewThreadReply) => {
    const body = replyDraft.trim();
    if (!body || sendingComment) return;
    if (!isRealReviewId(reviewId)) {
      appendReply(reviewKey, { id: `${reviewKey}-mine-${Date.now()}`, author: own ? (patio?.name ?? 'Tu Patio') : (myName ?? 'Tú'), body, likes: 0, mine: true, patio: own || undefined, parentId: parent ? (parent.parentId ?? parent.id) : undefined });
      return;
    }
    setSendingComment(true);
    try {
      const rootId = parent?.real ? (parent.parentId ?? parent.id) : undefined;
      const saved = await postReviewComment(reviewId, body, rootId);
      appendReply(reviewKey, {
        id: saved.id,
        author: own ? (patio?.name ?? 'Tu Patio') : (myName ?? 'Tú'),
        body,
        likes: 0,
        mine: true,
        patio: own,
        parentId: saved.parentId,
        timeLabel: 'Ahora',
        real: true,
      });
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
      setSendingComment(false);
    }
  };

  const toggleCommentReaction = (reply: ReviewThreadReply, reaction: { count: number; mine: boolean }) => {
    const nextMine = !reaction.mine;
    setReplyLikes((current) => ({ ...current, [reply.id]: { mine: nextMine, count: Math.max(0, reaction.count + (nextMine ? 1 : -1)) } }));
    if (!reply.real) return;
    setCommentLike(reply.id, nextMine).catch((error) => {
      setReplyLikes((current) => ({ ...current, [reply.id]: reaction }));
      if (error instanceof CommentSignInRequiredError) askToSignIn();
    });
  };

  const removeComment = (reviewKey: string, reply: ReviewThreadReply) => {
    Alert.alert(noWidow('¿Eliminar comentario?'), noWidow('Se borra para todos, con sus respuestas.'), [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          deleteReviewComment(reply.id).then(() => {
            setReviewReplies((current) => ({
              ...current,
              [reviewKey]: (current[reviewKey] ?? []).filter((item) => item.id !== reply.id && item.parentId !== reply.id),
            }));
          }).catch(() => Alert.alert(noWidow('No se eliminó'), noWidow('Revisa tu conexión e inténtalo otra vez.')));
        },
      },
    ]);
  };

  const reportComment = (reply: ReviewThreadReply) => {
    const send = (reason: ReportReason) => {
      reportContent('comment', reply.id, reason)
        .then(() => Alert.alert(noWidow('Gracias por avisarnos'), noWidow('Revisaremos este comentario.')))
        .catch((error: Error) => {
          if (/Inicia sesión/.test(error.message)) askToSignIn();
          else Alert.alert(noWidow('No se envió el reporte'), noWidow(error.message));
        });
    };
    Alert.alert(noWidow('Reportar comentario'), noWidow('¿Qué tiene de malo?'), [
      { text: 'Ofensivo o abuso', onPress: () => send('abuse') },
      { text: 'Spam o publicidad', onPress: () => send('spam') },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  // Tu Patio (Parco, 27 nov): como el perfil propio de Instagram, «Editar» y
  // «Compartir» viven en la ficha. Compartir ofrece la imagen del menú de hoy
  // (la misma de Menús, ya con lo que se acabó) o el enlace, sin publicar otra vez.
  const shareAnchor = useRef<View>(null);
  // Punto de la campana de Mi Patio: algo nuevo en Actividad desde la última visita.
  const [ownNews, setOwnNews] = useState(false);
  useFocusEffect(useCallback(() => {
    if (!own) return;
    let active = true;
    hasUnseenActivity(getFonditaId()).then((value) => { if (active) setOwnNews(value); }).catch(() => {});
    return () => { active = false; };
  }, [own]));
  // Sin menú de hoy ni carta: se parte del último si hay uno (null: todavía no se sabe).
  const [hasLast, setHasLast] = useState<boolean | null>(null);
  useFocusEffect(useCallback(() => {
    if (!own) return;
    let active = true;
    hasLatestMenu().then((value) => { if (active) setHasLast(value); }).catch(() => { if (active) setHasLast(false); });
    return () => { active = false; };
  }, [own]));
  const [ownShareMenu, setOwnShareMenu] = useState(false);
  const openOwnMenu = async (target: 'edit' | 'image') => {
    const menus = await loadMenuHistory().catch(() => []);
    const live = menus.find((menu) => menuPublicationState(menu) === 'live');
    if (!live) { openLatestMenu(); return; }
    setMenuData(editorSeed(live));
    router.push(target === 'edit' ? { pathname: '/menu-editar', params: { reuse: '1' } } : '/preview');
  };

  // Mientras llega la ficha y mientras se acomoda (ver `shown`), la misma espera: nada en medio
  // si tarda menos de medio segundo y, si no, la forma de la ficha con su luz (components/loading).
  // `since`: la espera empezó al abrir; al pasar de llegar a acomodarse, la forma no se apaga.
  const loadingBody = (
    <>
      <Loading label="Cargando el lugar" shape={<FichaShape />} since={openedAt} />
      {!own && (
        <View style={[StyleSheet.absoluteFill, { paddingTop: insets.top + 8, paddingHorizontal: Layout.screen }]} pointerEvents="box-none">
          <GlassIcon name="chevron-back" onPress={handleBack} label="Volver" />
        </View>
      )}
    </>
  );
  if (loading) {
    return (
      <View style={s.container}>
        <Stack.Screen options={{ headerShown: false }} />
        {loadingBody}
        {own && <BottomTabBar variant="fondero" />}
      </View>
    );
  }

  if (!patio) {
    return (
      <View style={[s.container, { paddingTop: insets.top + 8 }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <BackLight>
        <View style={{ paddingHorizontal: Layout.screen }}>
          {!own && <GlassIcon name="chevron-back" onPress={handleBack} label="Volver" />}
          {/* Aunque tu ficha no cargue, Actividad y Ajustes siguen a la mano. */}
          {own && (
            <View style={s.ownEmptyNav}>
              <GlassIcon name="notifications-outline" onPress={() => router.push('/resenas')} label="Actividad" />
              <GlassIcon name="settings-outline" onPress={() => router.push('/perfil')} label="Ajustes" />
            </View>
          )}
        </View>
        {loadFailed
          ? <View style={{ flex: 1, paddingBottom: own ? bottomTabClearance(insets.bottom) : insets.bottom }}><LoadError title={own ? 'No pudimos cargar tu Patio' : 'No pudimos cargar el lugar'} onRetry={retry} /></View>
          : <View style={{ flex: 1, paddingBottom: own ? bottomTabClearance(insets.bottom) : insets.bottom }}><EmptyState icon="storefront-outline" title={own ? 'Tu Patio aparecerá aquí' : 'Este lugar no está disponible'} /></View>}
        {own && <BottomTabBar variant="fondero" lit={theme.isDark} />}
        </BackLight>
      </View>
    );
  }

  // Solo a domicilio: sin distancia (diría dónde vive quien cocina).
  const distance = km === null ? null : formatDistance(km);
  const heroPrice = patioCardPrice(patio);
  // En el encabezado, solo lo que decide la visita: distancia y precio. La
  // colonia va abajo del mapa, con la dirección (como la ficha de Google).
  // Calificación arriba y reseñas completas abajo (Jev, 8 nov: «resumen
  // arriba» 68–92 % en tres perfiles; como Google y Apple Maps). Tocarla baja
  // a las reseñas.
  const showRating = showsRating(reviewTotal);
  const ratingFact = showRating ? `★\u00A0${ratingAverage.toFixed(1)}\u00A0(${reviewTotal.toLocaleString('es-MX')})` : null;
  const factParts = [distance, heroPrice.source === 'missing' ? null : heroPrice.label].filter((part): part is string => !!part);
  const heroFacts = [ratingFact, ...factParts].filter(Boolean).join(' · ');
  const jumpToReviews = () => {
    scrollRef.current?.scrollTo({ y: Math.max(0, menuFrame.current.cardY + reviewsY.current - insets.top - 8), animated: true });
  };
  const renderFacts = (lead: string) => (
    <>
      {lead}
      {ratingFact && (
        <Text suppressHighlighting onPress={jumpToReviews} accessibilityLabel={`${ratingAverage.toFixed(1)} de 5, ${reviewTotal} reseñas`}>{ratingFact}</Text>
      )}
      {factParts.length ? `${ratingFact ? ' · ' : ''}${factParts.join(' · ')}` : ''}
    </>
  );
  // Dónde vende (lib/puntos.ts, 2026-11-21): en su local (y otras
  // sucursales), en tianguis o sobre ruedas (dónde está hoy), o solo a
  // domicilio (su zona, nunca su calle).
  const modalidad = patio.modalidad ?? 'local';
  const puntos = patio.puntos ?? [];
  // Tocar el mapita abre la app de mapas del teléfono (openInMaps); la tiendita de la
  // dirección abre el Mapa principal buscando el lugar, donde salen todas sus sucursales.
  const mapPoints = mapMark ? miniMapPoints(here, mapMark) : [];
  const mapRegion = mapPoints.length ? regionFor(mapPoints) : null;
  const hasWhatsapp = !!patio.phone && !!patio.whatsapp;
  const hasMap = !!mapRegion;
  const placeAddress = modalidad === 'domicilio'
    ? ['Solo a domicilio', patio.area?.trim()].filter(Boolean).join(' · ')
    : mapMark?.kind === 'spot'
      ? mapMark.today ? [`Hoy: ${mapMark.title}`, mapMark.detail].filter(Boolean).join(' · ') : [spotWhen(patio, mapMark, weekday), mapMark.detail].filter(Boolean).join(' · ')
      : modalidad === 'itinerante'
        ? ''
        : markAddress(mapMark ?? { detail: patio.address ?? null, area: patio.area ?? '' });
  // Las demás sucursales se ven en el Mapa principal: busca el lugar y salen todas (15 dic 2026).
  const branchCount = mapMark?.kind === 'place' ? placeMap.filter((mark) => mark.kind === 'place').length - 1 : 0;
  // Con cuenta, el centro del renglón de datos dice «Transferir ⌄» y despliega la cuenta.
  const hasTransfer = !!patio.transferAccount || !!patio.transferAvailable;
  const paymentLine = paymentSummary(patio.payments, hasTransfer);
  // Hasta medir todo, el renglón no se ve (así no brinca de tercios a su ancho).
  const facts = factsSize.row && factsSize.hours && (!paymentLine || factsSize.payments) && (!businessOpeningLabel || factsSize.year)
    ? factsLayout({ row: factsSize.row, hours: factsSize.hours, payments: paymentLine ? factsSize.payments ?? 0 : 0, chevron: paymentLine?.opensAccount ? FACTS_CHEVRON : 0, year: businessOpeningLabel ? factsSize.year ?? 0 : 0 })
    : null;
  const stacked = facts?.mode === 'stack';
  // En su renglón, la palabra mide lo que se midió y va centrada ahí: su centro cae en el de la ficha.
  const paymentWord = facts?.mode === 'row' && factsSize.payments ? { width: factsSize.payments } : null;
  const factWidth = (width: number | undefined) => (facts?.mode === 'row' && width !== undefined ? { width, flexGrow: 0, flexShrink: 0, flexBasis: 'auto' as const } : stacked ? null : s.factThird);
  // La ficha es una hoja encima del Mapa: se cierra y el Mapa busca el lugar (lib/open-map). Con
  // `navigate` se abría otro Mapa encima de la hoja, enmarcado como tarjeta y sin buscador (QA de
  // Parco, 22 dic 2026). Tu ficha (Mi Patio) es una pestaña: el Mapa se abre encima y regresas.
  const showBranches = () => {
    const params = { buscar: patio.name, vez: String(Date.now()) };
    if (own) router.push({ pathname: '/explorar', params });
    else openMap(params);
  };

  // Qué tan al día están los precios de la carta (2026-11-21): el mes en que
  // el negocio la cambió o confirmó «Siguen igual».
  const preciosLabel = patio.cartaPreciosAl ? (() => {
    const at = new Date(patio.cartaPreciosAl);
    if (Number.isNaN(at.getTime())) return null;
    const sameYear = at.getFullYear() === new Date().getFullYear();
    return `Precios de ${at.toLocaleDateString('es-MX', sameYear ? { month: 'long' } : { month: 'long', year: 'numeric' })}`;
  })() : null;
  const pedidosHasta = patio.pedidosHasta ? (() => {
    const [h, m] = patio.pedidosHasta.split(':').map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? `Pedidos ${untilHour(h * 60 + m)}` : null;
  })() : null;
  const followersCount = businessStats ? businessStats.saves.toLocaleString('es-MX') : '';
  const metaLead = businessStats ? followersCount : heroFacts;
  // Si la línea no cabe junto al botón, los datos bajan a su renglón; si ni los
  // seguidores caben (letra muy grande), también bajan y el botón queda solo.
  const metaRoom = (metaRowWidth ?? 0) - FOLLOW_PILL_WIDTH - HERO_META_GAP - 4;
  const metaStacked = !!metaRowWidth && (metaLineWidth ?? 0) > metaRoom;
  const followersStacked = metaStacked && !!businessStats && (followersWidth ?? 0) > metaRoom;
  // La forma de la identidad: lo que le cambia renglones. Con otra forma se vuelve a montar (su
  // `key`), así siempre se mide otra vez y su alto es el de lo que se ve.
  const identityShape = [metaStacked, followersStacked, titleStep, titleClamped, !!heroFacts, !!description, !!businessStats].join('|');
  const titleShape = `${patio.name}|${titleStep}|${titleClamped}`;
  const metaKnown = metaRowWidth !== null && metaLineWidth !== null && (!businessStats || followersWidth !== null);
  const settled = metaKnown && identityLayout?.shape === identityShape && titleFit === titleShape && likeMeasuredFor === patio.id && !!facts;
  if (settled || settleGaveUp === patio.id) shownFor.current = patio.id;
  const shown = shownFor.current === patio.id;
  const followersNode = businessStats ? (
    <><Text style={s.followersValue}>{followersCount}</Text>{` ${businessStats.saves === 1 ? 'seguidor' : 'seguidores'}`}</>
  ) : null;
  // Seguidores y reseñas van dentro de un texto con etiqueta propia: VoiceOver no ofrece abrirlos
  // ahí, así que cada renglón los trae como acciones.
  const followersAction = businessStats && /^[0-9a-f-]{36}$/i.test(patio.id) ? [{ name: 'followers', label: 'Ver seguidores' }] : [];
  const reviewsAction = ratingFact ? [{ name: 'reviews', label: 'Ver reseñas' }] : [];
  const spokenFacts = [ratingFact ? `${ratingAverage.toFixed(1)} de 5, ${reviewTotal} ${reviewTotal === 1 ? 'reseña' : 'reseñas'}` : null, ...factParts].filter(Boolean).join('. ');
  const openFollowers = () => router.push({ pathname: '/foodie/seguidores', params: { patio: patio.id } });
  const openFact = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === 'followers') openFollowers();
    if (event.nativeEvent.actionName === 'reviews') jumpToReviews();
  };
  const followersLink = businessStats ? (
    <Text
      suppressHighlighting
      onPress={followersAction.length ? openFollowers : undefined}>
      {followersNode}
    </Text>
  ) : null;
  return (
    <View style={s.container}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Solo mientras se ve: tapada por Ajustes u otra pantalla, la hora blanca de la foto se quedaba en claro (QA de Parco, 31 dic 2026). */}
      {focused && <StatusBar style={overPhoto || theme.isDark ? 'light' : 'dark'} />}
      {/* La foto va con expo-image (caché en memoria y disco); la vista de afuera es la que se mueve. */}
      <Animated.View
        style={[
          s.heroBackdrop,
          soldOut && s.heroImgMuted,
          { height: backdropHeight },
          // Foodie: leve zoom mientras jala para cerrar y ver el mapa.
          // Fondero en su ficha: la foto se estira desde arriba con el
          // rebote (encabezado elástico de iOS), así nunca se ve cortada.
          { transform: own ? [
            { translateY: heroPullY.interpolate({ inputRange: [-300, 0], outputRange: [150, 0], extrapolateRight: 'clamp' }) },
            { scale: heroPullY.interpolate({ inputRange: [-300, 0], outputRange: [1 + 300 / backdropHeight, 1], extrapolateRight: 'clamp' }) },
          ] : [{ scale: heroPullY.interpolate({ inputRange: [-120, 0], outputRange: [1.045, 1], extrapolate: 'clamp' }) }] },
          !shown && s.unmeasured,
        ]}
      >
        <Image
          source={patio.photoUrl ? { uri: sizedPhoto(patio.photoUrl, windowWidth) } : heroPhoto}
          style={[StyleSheet.absoluteFill, !!patio.photoUrl && { backgroundColor: theme.fill }]}
          contentFit="cover"
          cachePolicy="memory-disk"
          priority="high"
          // La de casa ya va en la app: sin fundido.
          transition={patio.photoUrl ? Motion.ms : 0}
          accessibilityIgnoresInvertColors
        />
      </Animated.View>
      {/* El velo de 35 % detrás del vidrio transparente de arriba (Apple, Materials) va con la foto,
          no con lo que se desliza: al jalar hacia abajo bajaba y arriba quedaba la foto sin velo, con
          su orilla como un sólido (QA de Parco, 25 dic 2026). */}
      <LinearGradient pointerEvents="none" colors={PHOTO_SCRIM.colors} locations={PHOTO_SCRIM.locations} style={[s.heroScrim, { height: insets.top + 8 + 44 + 24 }, !shown && s.unmeasured]} />
      {/* Foodie: arrastrar hacia abajo cierra la ficha y deja ver el mapa.
          Fondero en su propia ficha: rebote normal de iOS sin cerrar; la foto
          se estira con él (ver heroBackdrop). */}
      <Animated.ScrollView
        ref={scrollRef}
        style={shown ? undefined : s.unmeasured}
        scrollEnabled={!scrubbing}
        accessibilityElementsHidden={!shown}
        importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={[s.scrollContent, own && { paddingBottom: bottomTabClearance(insets.bottom) }]}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onContentSizeChange={(_width, height) => setContentHeight(height)}
        onTouchStart={leaveArrival}
        onScrollEndDrag={(event) => {
          const { contentOffset, velocity } = event.nativeEvent;
          prefetchVisibleCovers(contentOffset.y);
          // Jalar hacia abajo cierra al soltar, como las hojas: 64 o un jalón rápido, sin vibrar
          // (Parco, 25 dic 2026; antes se cerraba a media jalada, a los 93, con un golpe).
          if (!own && contentOffset.y < -SHEET_DRAG_ACTIVATION && shouldDismissSheet(-contentOffset.y, -(velocity?.y ?? 0))) closeChain();
        }}
        onMomentumScrollEnd={(event) => prefetchVisibleCovers(event.nativeEvent.contentOffset.y)}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: heroPullY } } }],
          {
            useNativeDriver: true,
            listener: (event: any) => {
              const y = event.nativeEvent.contentOffset.y;
              if (menuGroups.length >= 4) followSections(y);
              if (!reviewsNearRef.current && y + windowHeight * 1.5 >= menuFrame.current.cardY + reviewsY.current) markReviewsNear();
              if (returnRef.current?.armed && Math.abs(y - returnRef.current.y) < 120) clearReturn();
              updateBackToTop(y);
              followPhoto(y);
              if (own) onTabBarScroll?.(event);
              if (toast) {
                if (toastScrollY.current === null) toastScrollY.current = y;
                else if (Math.abs(y - toastScrollY.current) > 48) setToast(null);
              }
            },
          }
        )}>

        {/* Hero con foto botánica real + degradado que la funde con la card */}
        <View style={[s.hero, { height: heroHeight }]}>
          {/* Detrás del nombre y «Seguir», con ellos: acaba donde empieza la carta. El 48 % de abajo,
              con la curva suave: empieza en cero y no deja pleca (QA de Parco, 25 dic 2026). */}
          <LinearGradient pointerEvents="none" colors={HERO_SCRIM.colors} locations={HERO_SCRIM.locations} style={s.heroGradient} />
          {/* Identidad sobre la foto, en la misma retícula de 16 que volver y
              compartir: el nombre a todo lo ancho (baja de tamaño si es largo)
              con el sello pegado a la última palabra y, debajo, una línea con
              «N seguidores» a la izquierda y «Seguir» a la derecha, como el
              encabezado de un perfil en X. El estado del día vive en la
              tarjeta, no en la foto. */}
          <View key={identityShape} style={s.heroIdentity} onLayout={(event) => {
            const height = event.nativeEvent.layout.height;
            setIdentityLayout((current) => (current?.shape === identityShape && current.height === height ? current : { shape: identityShape, height }));
          }}>
            <Text
              accessibilityRole="header"
              accessibilityLabel={patio.isVerifiedBusiness ? `${patio.name}, negocio verificado` : patio.name}
              // Alineación óptica: la tinta del nombre, la descripción y los
              // seguidores empieza en la misma vertical (no sus cajas).
              style={[s.title, TITLE_STEPS[titleStep], { marginLeft: opticalIndent(patio.name, Fonts.editorial, TITLE_STEPS[titleStep].fontSize) }]}
              numberOfLines={titleClamped ? 3 : undefined}
              onTextLayout={(event) => {
                const last = titleStep === TITLE_STEPS.length - 1;
                // Cupo, o ya no hay tamaño más chico: con este se queda.
                if (event.nativeEvent.lines.length <= (last ? 3 : 2) || titleClamped) { setTitleFit(titleShape); return; }
                if (!last) setTitleStep(titleStep + 1);
                else setTitleClamped(true);
              }}
              allowFontScaling={true}>
              {headline(patio.name)}
              {/* El sello va pegado a la última palabra, como en X o Instagram. */}
              {patio.isVerifiedBusiness && !titleClamped && <VerifiedMark fontSize={TITLE_STEPS[titleStep].fontSize} color="#FFFFFF" />}
            </Text>
            {!!description && (
              <Text style={[s.heroBioText, s.heroBio, { marginLeft: opticalIndent(description, Fonts.text, 15) }]} allowFontScaling={true}>{noWidow(description)}</Text>
            )}
            {/* Datos junto a seguidores (Parco, 8 nov): «240 seguidores · 450 m ·
                $95» en la línea de «Seguir» cuando cabe en un renglón. Si no cabe
                (rango de precio, miles de seguidores, letra grande), los datos
                bajan a su propia línea a todo lo ancho, como ViewThatFits de
                Apple: nunca se cortan ni se aprietan. */}
            {metaStacked && !!heroFacts && (
              <Text style={[s.heroFacts, !description && s.heroFactsUnderName, { marginLeft: opticalIndent(heroFacts, Fonts.text, 14) }]} accessibilityLabel={spokenFacts} accessibilityActions={reviewsAction} onAccessibilityAction={openFact}
                allowFontScaling={true}>{renderFacts('')}</Text>
            )}
            {followersStacked && (
              <Text style={[s.followersText, s.followersAlone, { marginLeft: opticalIndent(metaLead, Fonts.textSemibold, 14) }]}
                accessibilityLabel={businessStatsLabel(businessStats!)} accessibilityActions={followersAction} onAccessibilityAction={openFact} allowFontScaling={true}>
                {followersLink}
              </Text>
            )}
            <View style={[s.heroMeta, !description && !(metaStacked && heroFacts) && !followersStacked && s.heroMetaUnderName]}
              onLayout={(event) => setMetaRowWidth(Math.floor(event.nativeEvent.layout.width))}>
              {!followersStacked && (
                <View style={s.followersLink}>
                  <Text
                    style={[s.followersText, { marginLeft: opticalIndent(metaLead, businessStats ? Fonts.textSemibold : Fonts.text, 14) }]}
                    accessibilityLabel={[businessStats ? businessStatsLabel(businessStats) : '', metaStacked ? '' : spokenFacts].filter(Boolean).join('. ')}
                    accessibilityActions={metaStacked ? followersAction : [...followersAction, ...reviewsAction]}
                    onAccessibilityAction={openFact}
                    allowFontScaling={true}>
                    {followersLink}
                    {!metaStacked && heroFacts ? renderFacts(businessStats ? ' · ' : '') : null}
                  </Text>
                </View>
              )}
              {own && (
                <TouchableOpacity
                  style={s.followPill}
                  activeOpacity={0.7}
                  hitSlop={{ top: 6, bottom: 6 }}
                  onPress={() => router.push('/perfil-editar')}
                  accessibilityRole="button"
                  accessibilityLabel="Editar perfil">
                  <BlurView intensity={CLEAR_GLASS.intensity} tint={CLEAR_GLASS.tint} style={StyleSheet.absoluteFillObject} />
                  <View style={[StyleSheet.absoluteFillObject, { backgroundColor: CLEAR_GLASS.wash }]} />
                  <Text style={[s.followPillText, { color: CLEAR_GLASS.ink }]} numberOfLines={1} adjustsFontSizeToFit allowFontScaling={true}>Editar perfil</Text>
                  <Edge radius={Radius.compact} onPhoto />
                </TouchableOpacity>
              )}
              {!own && (
                <View ref={followAnchor} collapsable={false} style={{ opacity: savedKnown ? 1 : 0 }} pointerEvents={savedKnown ? 'auto' : 'none'}>
                  <TouchableOpacity
                    style={[s.followPill, !isSaved && { backgroundColor: theme.accent }]}
                    activeOpacity={isSaved ? 0.7 : 0.85}
                    hitSlop={{ top: 6, bottom: 6 }}
                    onPress={() => { void handleFollowPress(); }}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSaved }}
                    accessibilityLabel={isSaved ? `Siguiendo a ${patio.name}, notificaciones: ${PATIO_NOTIFY_LABELS[notifyMode ?? 'digest']}` : `Seguir a ${patio.name}`}>
                    {/* «Siguiendo», en el vidrio transparente de la foto, como los círculos de arriba. */}
                    {isSaved && <BlurView intensity={CLEAR_GLASS.intensity} tint={CLEAR_GLASS.tint} style={StyleSheet.absoluteFillObject} />}
                    {isSaved && <View style={[StyleSheet.absoluteFillObject, { backgroundColor: CLEAR_GLASS.wash }]} />}
                    <Text style={[s.followPillText, { color: CLEAR_GLASS.ink }]} numberOfLines={1} adjustsFontSizeToFit allowFontScaling={true}>{isSaved ? 'Siguiendo' : 'Seguir'}</Text>
                    {/* La campana dice cómo te llegan sus notificaciones (Todas, Personalizadas o Ninguna), como el «Suscrito» de YouTube. */}
                    {isSaved && <Ionicons name={PATIO_NOTIFY_ICONS[notifyMode ?? 'digest']} size={14} color={muted ? CLEAR_GLASS.muted : CLEAR_GLASS.ink} />}
                    {isSaved && <Edge radius={Radius.compact} onPhoto />}
                  </TouchableOpacity>
                </View>
              )}
            </View>
            {/* La medida, invisible y sin ancho: lo que pide cada línea en un solo renglón. */}
            <View style={s.metaMeasure} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Text style={s.followersText} numberOfLines={1} allowFontScaling={true} onLayout={(event) => setMetaLineWidth(Math.ceil(event.nativeEvent.layout.width))}>
                {followersNode}{heroFacts ? `${businessStats ? ' · ' : ''}${heroFacts}` : ''}
              </Text>
              {!!businessStats && (
                <Text style={s.followersText} numberOfLines={1} allowFontScaling={true} onLayout={(event) => setFollowersWidth(Math.ceil(event.nativeEvent.layout.width))}>
                  {followersNode}
                </Text>
              )}
            </View>
          </View>
          {/* Mi Patio (1 dic 2026): como el perfil del comensal, arriba a la derecha la
              campana (Actividad, con su punto) y el engrane (Ajustes); compartir a la izquierda. */}
          <View style={[s.heroNav, { top: insets.top + 8 }]}>
            {own ? (
              <View ref={shareAnchor} collapsable={false}>
                <GlassIcon onPhoto name="arrow-redo-outline" onPress={patio.hasTodayMenu ? () => setOwnShareMenu(true) : handleShare} label="Compartir" />
              </View>
            ) : <GlassIcon onPhoto name="chevron-back" onPress={handleBack} label="Volver" />}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {!own && patioId && <ContentSafetyMenu targetType="patio" targetId={patioId} onPhoto />}
              {own ? <>
                <View>
                  <GlassIcon onPhoto name="notifications-outline" onPress={() => router.push('/resenas')} label={ownNews ? 'Actividad, tienes novedades' : 'Actividad'} />
                  {ownNews && <View pointerEvents="none" style={[s.ownNewsDot, { backgroundColor: theme.accent }]} />}
                </View>
                <GlassIcon onPhoto name="settings-outline" onPress={() => router.push('/perfil')} label="Ajustes" />
              </> : (
                <>
                  {/* Agregar a una lista, lo sigas o no, como Apple Maps (Parco, 25 dic 2026, opción B
                      de docs/design/agregar-a-lista-2026-12-25.png); lleno si ya está en alguna. */}
                  <GlassIcon onPhoto name={inList ? 'bookmark' : 'bookmark-outline'} onPress={() => setSaveSheetVisible(true)}
                    label="Agregar a una lista" />
                  <View ref={shareAnchor} collapsable={false}>
                    <GlassIcon onPhoto name="arrow-redo-outline" onPress={handleShare} label="Compartir" />
                  </View>
                </>
              )}
            </View>
          </View>
        </View>

        {/* Card traslapada */}
        <View style={s.card} onLayout={(event) => { menuFrame.current.cardY = event.nativeEvent.layout.y; cardTop.setValue(event.nativeEvent.layout.y); menuEnd.setValue(menuFrame.current.cardY + menuFrame.current.menuY + menuFrame.current.menuHeight); }}>
          <BackLight follow={lightFollow} reveal={lightReveal}>
          {/* Los avisos de la ficha son una sola pieza (Parco, 15 dic 2026): el del negocio y «Se
              acabó por hoy» con la misma caja, ícono y columna de texto; juntos, a 8. El de Patio va
              en gris (Jev: sirve 2.7 de 4 y 94 % lo distingue así del naranja del negocio). */}
          {loadFailed && <RetryLine text="No pudimos actualizar" onRetry={retry} style={s.group} />}
          {(!!highlights.notice || soldOut) && (
            <View style={s.notices} onLayout={(event) => { noticesY.current = event.nativeEvent.layout.y; }}>
              {!!highlights.notice && (
                <NoticeCard
                  notice={highlights.notice}
                  placeName={patio.name}
                  mode={own ? 'own' : 'public'}
                  onToggleLike={handleNoticeLike}
                  onComment={handleNoticeComment}
                  onShare={handleNoticeShare}
                />
              )}
              {soldOut && (
                <NoticeCard
                  notice={{ kind: 'operation', body: 'Se acabó por hoy', details: `${proxTexto ? `${proxTexto}. ` : ''}${isSaved ? 'Te avisamos cuando publique.' : 'Síguelo y te avisamos cuando publique.'}` }}
                  placeName={patio.name}
                  mode="preview"
                  system
                />
              )}
            </View>
          )}
          {/* Menú del día — agrupado por sección. Si ya se acabó, sus textos bajan
              un tono: el aviso de arriba ya lo dice, sin caja ni etiqueta extra. */}
          <View onLayout={(event) => { menuFrame.current.menuY = event.nativeEvent.layout.y; menuFrame.current.menuHeight = event.nativeEvent.layout.height; menuEnd.setValue(menuFrame.current.cardY + menuFrame.current.menuY + menuFrame.current.menuHeight); }}>
            <View>
              <DishLikeMeasure counts={menuLikeCounts} onWidth={(width) => { setLikeWidth(width); setLikeMeasuredFor(patio.id); }} />
              {/* Precios del menú de hoy: cómo se cobra el menú completo
                  («Completo $95», «Solo guisado $70»). */}
              {!!menuPrices.length && (
                <View style={s.group} accessible accessibilityLabel={menuPricesAccessibilityLabel(menuPrices)}>
                  {menuPrices.map((item, index) => (
                    <View key={`${index}-${item.label}`} style={s.groupItem}>
                      <Text style={[s.groupItemName, soldOut && s.soldDayName]} allowFontScaling={true}>{noWidow(item.label || 'Precio del menú')}</Text>
                      <Text style={[s.groupItemPrice, soldOut && s.soldDayText]} allowFontScaling={true}>{item.price}</Text>
                    </View>
                  ))}
                </View>
              )}
              {/* Fotos de platillos: el menú sigue en texto; se ven
                  manteniendo presionado. Si todos tienen foto basta esta
                  línea; si solo algunos, la marca junto al nombre dice cuáles. */}
              {/* Sin menú de hoy, lo que se ve es la carta: dice de cuándo son sus precios. */}
              {!patio.hasTodayMenu && !!preciosLabel && menuGroups.length > 0 && (
                <Text style={[s.cartaNote, soldOut && s.soldDayText]} allowFontScaling={true}>{noWidow(`${preciosLabel}.`)}</Text>
              )}
              {/* Tu ficha sin menú (Parco, 28 dic 2026, «negocio nuevo»): dice qué va aquí y cómo llenarlo. */}
              {own && !loadFailed && !menuGroups.length && !menuPrices.length && (
                <Group padded style={s.emptyMenu}>
                  {/* En dos tonos, como los vacíos de Divan (Parco, 28 dic 2026,
                      docs/design/refresh-hoy-divan-2026-12-28.png): qué va aquí y qué falta. */}
                  <Ionicons name="restaurant-outline" size={IconSize.empty} color={theme.textMute} style={s.emptyMenuIcon} />
                  <Text style={s.emptyMenuTitle}>{noWidow('Aquí sale tu menú.')}</Text>
                  <Text style={[s.emptyMenuTitle, s.emptyMenuSecond]}>{noWidow('Todavía no publicas.')}</Text>
                  <Text style={s.emptyMenuSub}>{noWidow('Quienes te siguen lo ven en cuanto lo publicas.')}</Text>
                  <View style={s.emptyMenuAction}>
                    {hasLast === true && <TextButton label="Usar el último menú" tone="accent" size={15} onPress={() => openLatestMenu()} />}
                    {hasLast === false && <TextButton label="Crear menú" tone="accent" size={15} onPress={() => router.push('/crear')} />}
                  </View>
                </Group>
              )}
              {/* A quien visita, el mismo vacío en dos tonos; si se acabó, ya lo dice el aviso. */}
              {!own && !soldOut && !loadFailed && !menuGroups.length && !menuPrices.length && (
                <Group padded style={s.emptyMenu} accessible accessibilityLabel={`Aquí sale su menú de hoy. Todavía no lo publica. ${isSaved ? 'Te avisamos cuando publique.' : 'Síguelo y te avisamos cuando publique.'}`}>
                  <Text style={s.emptyMenuTitle}>{noWidow('Aquí sale su menú de hoy.')}</Text>
                  <Text style={[s.emptyMenuTitle, s.emptyMenuSecondVisitor]}>{noWidow('Todavía no lo publica.')}</Text>
                  <Text style={[s.emptyMenuSub, s.emptyMenuVisitorNote]}>{noWidow(isSaved ? 'Te avisamos cuando publique.' : 'Síguelo y te avisamos cuando publique.')}</Text>
                </Group>
              )}
              {menuGroups.map((section, sectionIndex) => (
                <View key={`${sectionIndex}-${section.section}`} style={s.group} onLayout={(event) => { groupY.current[sectionIndex] = event.nativeEvent.layout.y; }}>
                  {/* La carta (lo de siempre) empieza después de lo de hoy. */}
                  {/* Como en el pizarrón, «CARTA $110»: si la primera sección de
                      la carta se llama así, su precio va junto al título. */}
                  {!!carta.length && sectionIndex === sections.length && (
                    <View style={s.cartaHead}>
                      <View style={s.cartaTitleRow}>
                        <Text style={[s.cartaTitle, { flex: 1 }, soldOut && s.soldDayName]} accessibilityRole="header" allowFontScaling={true}>La carta</Text>
                        {isCartaName(section.section) && !!section.price && (
                          <Text style={[s.groupPrice, soldOut && s.soldDayText]} allowFontScaling={true}>{section.price}</Text>
                        )}
                      </View>
                      <Text style={[s.cartaNote, soldOut && s.soldDayText]} allowFontScaling={true}>{noWidow(preciosLabel ? `Lo que hay todos los días. ${preciosLabel}.` : 'Lo que hay todos los días.')}</Text>
                    </View>
                  )}
                  {/* «MENÚ DEL DÍA» sin precio no repite título; con precio es el
                      «MENÚ $100» del pizarrón y sí sale. */}
                  {(!!section.price || !['menu del dia', 'menu de hoy'].includes(
                    section.section.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(),
                  )) && !(sectionIndex >= sections.length && isCartaName(section.section)) && (
                    <View style={s.groupHead}>
                      <Text style={[s.groupTitle, { flex: 1 }, soldOut && s.soldDayName]} accessibilityRole="header" allowFontScaling={true}>{noWidow(sectionDisplayName(section.section))}</Text>
                      {/* Precio común de la sección: cada platillo cuesta eso
                          salvo el que trae el suyo. */}
                      {!!section.price && <Text style={[s.groupPrice, soldOut && s.soldDayText]} allowFontScaling={true}>{section.price}</Text>}
                    </View>
                  )}
                  {section.items.map((item) => {
                    const itemKeys = dishKeysOf(item);
                    const dishLiked = itemKeys.some((key) => likedKeys.has(key));
                    const likes = likesOf(item);
                    const featured = !!featuredKey && itemKeys.includes(featuredKey);
                    const dishKey = `${sectionIndex}-${item.name}`;
                    const photos = dishPhotosByKey.get(dishKey) ?? [];
                    return (
                      <View
                        key={`${section.section}-${item.name}`}
                        style={s.dishBlock}
                        onLayout={(event) => { dishY.current[dishKey] = event.nativeEvent.layout.y; }}>
                      {arrivedDish === dishKey && (
                        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: arrivedFade }]}>
                          <Lit on style={s.dishLit} />
                        </Animated.View>
                      )}
                      <Pressable
                        style={s.dishRow}
                        // Con fotos: tocarlo las abre aquí mismo; mantenerlo, un vistazo.
                        disabled={!photos.length}
                        onPressIn={() => prefetchPhotos(photos.slice(0, 2).map((photo) => photo.url))}
                        onPress={() => toggleDish(dishKey)}
                        onLongPress={(event) => openDishPeek(item, false, event.nativeEvent.pageY)}
                        onPressOut={() => peekStore.set((current) => (current && !current.sticky ? null : current))}
                        accessible={false}>
                        {/* Con VoiceOver el platillo es una sola parada (nombre, descripción y precio
                            o «se acabó») y la foto se abre con una acción. La estrella y el
                            corazón van aparte. */}
                        <View
                          ref={(node) => { dishNameNodes.current[dishKey] = node; }}
                          style={{ flex: 1 }}
                          accessible
                          accessibilityLabel={`${[item.name, item.description, item.soldOut ? 'se acabó hoy' : item.price].filter(Boolean).join(', ')}${item.vegetarian ? ', vegetariano' : ''}${featured ? ', recomendado' : ''}`}
                          accessibilityHint={photos.length ? `${photos.length === 1 ? 'Tiene una foto' : `Tiene ${photos.length} fotos`}. Usa la acción Ver fotos para abrirlas o cerrarlas.` : undefined}
                          accessibilityActions={photos.length ? [{ name: 'activate', label: 'Ver fotos' }] : undefined}
                          onAccessibilityAction={() => toggleDish(dishKey)}>
                          <Text
                            style={[s.groupItemName, soldOut && s.soldDayName, item.soldOut && s.soldOutName]}
                            allowFontScaling={true}>
                            {item.name}
                            {/* Solo el ícono dice que tiene fotos (sin número ni leyenda:
                                sería demasiado). Espacios que no se parten: nunca baja solo. */}
                            {photos.length > 0 && (
                              <Text style={s.dishPhotoMark}>
                                {'\u00A0\u00A0'}<Ionicons name="image-outline" size={14} color={theme.textMute} />
                              </Text>
                            )}
                            {/* Vegetariano: una hojita, igual de discreta que la de fotos. */}
                            {item.vegetarian && (
                              <Text style={s.dishPhotoMark}>
                                {'\u00A0\u00A0'}<Ionicons name="leaf-outline" size={14} color={theme.textMute} />
                              </Text>
                            )}
                          </Text>
                          {!!item.description && (
                            <Text style={[s.groupItemDescription, soldOut && s.soldDayText]} allowFontScaling={true}>{noWidow(item.description)}</Text>
                          )}
                          {featured && (
                            <View style={s.dishNote} accessible={false}>
                              <Ionicons name="star" size={12} color={theme.textMute} />
                              <Text style={s.dishNoteText} allowFontScaling={true}>Recomendado</Text>
                            </View>
                          )}
                        </View>
                        {/* Se acabó hoy: lo dice en la columna del precio (el negocio lo marcó deslizando). */}
                        {item.soldOut
                          ? <Text style={[s.groupItemPrice, s.soldOutPrice, soldOut && s.soldDayText]} allowFontScaling={true} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{noWidow('Se acabó')}</Text>
                          : !!item.price && <Text style={[s.groupItemPrice, soldOut && s.soldDayText]} allowFontScaling={true} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">{item.price}</Text>}
                        {own && ownPro && (
                          <TouchableOpacity
                            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                            onPress={() => handleFeatureDish(item)}
                            activeOpacity={0.7}
                            accessibilityRole="button"
                            accessibilityLabel={featured ? `Quitar ${item.name} como recomendado` : `Recomendar ${item.name}`}
                            accessibilityState={{ selected: featured }}
                            style={s.dishStar}>
                            <Ionicons name={featured ? 'star' : 'star-outline'} size={16} color={featured ? theme.accent : theme.textMute} />
                          </TouchableOpacity>
                        )}
                        {/* El corazón y, debajo, cuántos. Lo propio no se da «me gusta»: el negocio ve
                            cuántos, con el corazón gris que no se toca. */}
                        {likeColumn && (
                          <DishLike name={item.name} count={likes} width={likeWidth} own={own} liked={dishLiked} onPress={() => handleToggleDishLike(item)} />
                        )}
                      </Pressable>
                      {!!photos.length && (
                        <DishPhotosSlot store={openDishStore} dishKey={dishKey} render={() => (
                        <DishGallery
                          dishName={item.name}
                          photos={photos}
                          initialWidth={windowWidth - Layout.screen * 2}
                          heartWidth={likeColumn ? likeWidth : DISH_LIKE_MIN_WIDTH}
                          authorFor={(photo) => (photo.by
                            ? {
                              name: shownName(photo.by, photo.mine) ?? photo.by,
                              onPress: photo.mine
                                ? (me && isAccountId(me.id) ? () => openProfile(me.id) : undefined)
                                : (canOpenProfile(photo.userId) ? () => openProfile(photo.userId!, photo.by) : undefined),
                            }
                            : { name: patio.name })}
                          likeFor={photoLike}
                          onToggleLike={togglePhotoLike}
                          menuFor={(photo) => photoMenu(photo, item.name)}
                        />
                        )} />
                      )}
                      </View>
                    );
                  })}
                </View>
              ))}
            </View>
          </View>

          {/* Detalles + mapa */}
          <View style={s.section}>
            {!!earnedBadges.length && (
              <View style={s.earnedBadges} accessibilityRole="toolbar" accessibilityLabel="Reconocimientos del Patio">
                {earnedBadges.map((badge) => (
                  <TouchableOpacity activeOpacity={0.7}
                    key={badge.id}
                    style={[s.earnedBadge, activeBadgeId === badge.id && s.earnedBadgeActive]}
                    onPress={() => setActiveBadgeId((current) => current === badge.id ? null : badge.id)}
                    accessibilityRole="button"
                    accessibilityLabel={badge.title}
                    accessibilityState={{ expanded: activeBadgeId === badge.id }}>
                    <Ionicons name={badge.icon} size={20} color={activeBadgeId === badge.id ? theme.accent : theme.textSecondary} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
            <View style={[s.facts, !earnedBadges.length && s.sectionNoBadges]}>
              {/* Al tocar un reconocimiento, su significado ocupa el lugar de
                  la fila de datos (pagos y horario) sin mover lo de abajo: la
                  fila mide siempre lo que mide el texto más alto de todos los
                  reconocimientos (se miden ocultos), y la explicación se pone
                  encima de la fila, que solo se oculta. */}
              <View style={[s.factsStage, { minHeight: Math.max(48, badgeStageHeight) }]}>
                <View pointerEvents="none" style={s.badgeMeasure} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
                  {earnedBadges.map((badge) => (
                    <View
                      key={badge.id}
                      style={s.badgeInline}
                      onLayout={(event) => {
                        const height = Math.ceil(event.nativeEvent.layout.height);
                        badgeHeights.current[badge.id] = height;
                        const tallest = Math.max(0, ...Object.values(badgeHeights.current));
                        setBadgeStageHeight((current) => current === tallest ? current : tallest);
                      }}>
                      <Text style={s.badgeInlineTitle}>{badge.title}</Text>
                      <Text style={s.badgeInlineText}>{noWidow(badge.detail)}</Text>
                    </View>
                  ))}
                </View>
                {activeBadge && (
                  <TouchableOpacity activeOpacity={0.7} style={[s.badgeInline, s.badgeOverlay]} onPress={() => setActiveBadgeId(null)} accessibilityRole="button" accessible accessibilityLabel={`${activeBadge.title}. ${activeBadge.detail}. Toca para cerrar`}>
                    <Text style={s.badgeInlineTitle}>{activeBadge.title}</Text>
                    <Text style={s.badgeInlineText}>{noWidow(activeBadge.detail)}</Text>
                  </TouchableOpacity>
                )}
                <View
                  style={[s.factsLine, stacked && s.factsStack, (activeBadge || !facts) && { opacity: 0 }]}
                  onLayout={measureFact('row')}
                  pointerEvents={activeBadge ? 'none' : 'auto'}
                  importantForAccessibility={activeBadge ? 'no-hide-descendants' : 'auto'}
                  accessibilityElementsHidden={!!activeBadge}>
                {/* Copias invisibles, sin ancho que las apriete: lo que mide cada dato sin partirse. */}
                <View style={s.factsMeasure} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <View style={s.factMeasure} onLayout={measureFact('hours')}>
                    <Ionicons name="time-outline" size={14} color={theme.textMute} />
                    <Text style={s.historyMetaText}>{noWidow(rangoHoy)}</Text>
                    {!!patio.weeklyHours?.length && <Ionicons name="chevron-down" size={12} color={theme.textMute} />}
                  </View>
                  {!!paymentLine && (
                    <View style={s.factMeasure} onLayout={measureFact('payments')}>
                      <Text style={s.historyMetaText}>{noWidow(paymentLine.label)}</Text>
                    </View>
                  )}
                  {!!businessOpeningLabel && (
                    <View style={s.factMeasure} onLayout={measureFact('year')}>
                      <Ionicons name="calendar-outline" size={14} color={theme.textMute} />
                      <Text style={s.historyMetaText}>{noWidow(businessOpeningLabel)}</Text>
                      {!!patio.hasStory && <Ionicons name="chevron-forward" size={12} color={theme.textMute} />}
                    </View>
                  )}
                </View>
                {/* Tres lugares fijos: el horario a la izquierda, los pagos al centro y
                    el año en que abrió a la derecha (Parco, 4 dic 2026). Nada se parte: si no
                    caben en un renglón (letra grande), cada uno va en el suyo (`lib/facts-row.ts`). */}
                <TouchableOpacity activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={patio.weeklyHours?.length ? 'Ver horario semanal' : 'Horario no disponible'} accessibilityState={{ expanded: showSchedule, disabled: !patio.weeklyHours?.length }} disabled={!patio.weeklyHours?.length} style={[s.factColumn, factWidth(facts?.mode === 'row' ? facts.hours : undefined)]} onPress={() => { setShowTransfer(false); setShowSchedule((value) => !value); }}>
                  <Ionicons name="time-outline" size={14} color={theme.textMute} />
                  <Text style={s.historyMetaText}>{noWidow(rangoHoy)}</Text>
                  {!!patio.weeklyHours?.length && <Ionicons name={showSchedule ? 'chevron-up' : 'chevron-down'} size={12} color={theme.textMute} />}
                </TouchableOpacity>
                {/* Los pagos con palabra y sin el efectivo, que se da por hecho (Parco, 17 dic 2026):
                    «Tarjeta», «Transferencia», «Tarjeta y transferencia» o «Solo efectivo». Con
                    cuenta lleva la flecha y despliega la cuenta ahí mismo, como el horario (18 dic). */}
                {!paymentLine ? (stacked ? null : <View style={[s.factColumn, factWidth(facts?.mode === 'row' ? facts.payments : undefined)]} />) : paymentLine.opensAccount ? (
                  <TouchableOpacity activeOpacity={0.7} style={[s.factColumn, !stacked && s.factColumnPayments, factWidth(facts?.mode === 'row' ? facts.payments : undefined)]}
                    onPress={() => { setShowSchedule(false); setShowTransfer((value) => !value); }}
                    accessibilityRole="button" accessibilityLabel={paymentsSpoken(patio.payments)}
                    accessibilityHint={showTransfer ? 'Oculta la cuenta para transferir' : 'Muestra la cuenta para transferir'}
                    accessibilityState={{ expanded: showTransfer }}>
                    <Text style={[s.historyMetaText, !stacked && s.factCenter, paymentWord]}>{noWidow(paymentLine.label)}</Text>
                    <Ionicons name={showTransfer ? 'chevron-up' : 'chevron-down'} size={12} color={theme.textMute} />
                  </TouchableOpacity>
                ) : (
                  <View style={[s.factColumn, !stacked && s.factColumnPayments, factWidth(facts?.mode === 'row' ? facts.payments : undefined)]} accessible accessibilityLabel={paymentsSpoken(patio.payments)}>
                    <Text style={[s.historyMetaText, !stacked && s.factCenter, paymentWord]}>{noWidow(paymentLine.label)}</Text>
                  </View>
                )}
                {/* Con historia, «Abrió en» lleva su flecha a la derecha y la abre (28 dic 2026,
                    `app/historia/[id].tsx`): la flecha de la derecha lleva a otro lado. */}
                {businessOpeningLabel && patio.hasStory ? (
                  <TouchableOpacity activeOpacity={0.7} style={[s.factColumn, !stacked && s.factColumnRight, factWidth(facts?.mode === 'row' ? facts.year : undefined)]}
                    onPress={() => router.push({ pathname: '/historia/[id]', params: { id: patio.id } })}
                    accessibilityRole="button" accessibilityLabel={businessOpeningLabel === 'Su historia' ? 'Su historia' : `${businessOpeningLabel}. Su historia`}>
                    <Ionicons name="calendar-outline" size={14} color={theme.textMute} />
                    <Text style={[s.historyMetaText, !stacked && s.factRight]}>{noWidow(businessOpeningLabel)}</Text>
                    <Ionicons name="chevron-forward" size={12} color={theme.textMute} />
                  </TouchableOpacity>
                ) : businessOpeningLabel ? (
                  <View style={[s.factColumn, !stacked && s.factColumnRight, factWidth(facts?.mode === 'row' ? facts.year : undefined)]} accessible accessibilityLabel={businessOpeningLabel}>
                    <Ionicons name="calendar-outline" size={14} color={theme.textMute} />
                    <Text style={[s.historyMetaText, !stacked && s.factRight]}>{noWidow(businessOpeningLabel)}</Text>
                  </View>
                ) : stacked ? null : <View style={[s.factColumn, factWidth(facts?.mode === 'row' ? facts.year : undefined)]} />}
                </View>
              </View>
              {showTransfer && hasTransfer && (
                <TransferAccountPanel patioId={patio.id} account={patio.transferAccount} titular={patio.transferTitular} style={s.transferBox}
                  onCopied={(text) => showToast({ kind: 'copied', text })} />
              )}
              {showSchedule && !!patio.weeklyHours?.length && (
                <Group style={s.schedule}>
                  {patio.weeklyHours.map((day) => {
                    // Tianguis o sobre ruedas: bajo cada día, dónde se pone (Parco, 4 dic 2026).
                    const where = modalidad === 'itinerante' ? puntos.filter((punto) => isToday(punto, day.dia)) : [];
                    const noSale = modalidad === 'itinerante' && puntos.length > 0 && !where.length;
                    return (
                      <View key={day.dia} style={[s.scheduleRow, !!where.length && s.scheduleRowPlace]}>
                        <View style={s.scheduleDayCol}>
                          <Text style={s.scheduleDay}>{DAYS[day.dia]}</Text>
                          {!!where.length && <Text style={s.schedulePlace}>{noWidow(where.map((punto) => punto.nombre).join(' · '))}</Text>}
                        </View>
                        <Text style={s.scheduleHours}>{noSale ? 'No sale' : day.cerrado ? 'Cerrado' : !day.abre || !day.cierra ? 'Sin horario' : hoursRange(day.abre, day.cierra)}</Text>
                      </View>
                    );
                  })}
                </Group>
              )}
            </View>
            {/* «Qué tan lleno» con los fundamentos de «A qué hora te abren» (Parco, 22 dic 2026). Sin título (8 nov): el titular ya dice de qué se trata. */}
            {!!busyness && (
              <View style={s.busySection}>
                <Group>
                  <BusyChart busyness={busyness} c={theme} onScrub={setScrubbing} />
                </Group>
              </View>
            )}
            {/* Solo a domicilio: sin mapa; abajo, su colonia (Parco, 4 dic 2026). */}
            {!!mapMark && !!mapRegion && (
              <TouchableOpacity
                accessibilityLabel={`Ver ${patio.name} en el mapa`}
                accessibilityHint="Abre Mapas con cómo llegar"
                accessibilityRole="button"
                style={s.mapPanel}
                onPress={() => openInMaps(mapMark)}
                activeOpacity={Press.control}>
                <MapView
                  customMapStyle={theme.isDark ? MAP_STYLE_DARK : MAP_STYLE_LIGHT}
                  region={mapRegion}
                  mapType="mutedStandard"
                  pitchEnabled={false}
                  pointerEvents="none"
                  rotateEnabled={false}
                  scrollEnabled={false}
                  showsBuildings={false}
                  showsCompass={false}
                  showsPointsOfInterest={false}
                  showsTraffic={false}
                  showsUserLocation={mapPoints.length > 1}
                  style={s.mapView}
                  userInterfaceStyle={theme.isDark ? 'dark' : 'light'}
                  zoomEnabled={false}>
                  <Marker coordinate={{ latitude: mapMark.latitude, longitude: mapMark.longitude }} tracksViewChanges={false}>
                    {mapMark.kind === 'spot'
                      ? <SpotMark today={!!mapMark.today} />
                      : <PlaceDrop category={patio.categories[0] ?? 'Fondita'} followed={isSaved} />}
                  </Marker>
                </MapView>
                <Contour />
              </TouchableOpacity>
            )}
            {/* Bajo el mapa, un solo renglón con la letra del horario (Parco, 15 dic 2026, opción B:
                12 regular en gris tenue e íconos de 14): la dirección a la izquierda y, a la
                derecha, las demás sucursales (la tiendita y cuántas) y WhatsApp. Sin minutos ni
                km: la distancia ya va arriba y Mapas sabe cómo vas. */}
            {(!!placeAddress || !!pedidosHasta || hasWhatsapp || branchCount > 0) && (
              <View style={[s.addressRow, !hasMap && s.addressRowAlone]}>
                <View style={[s.addressText, s.addressLine]}>
                  {!!placeAddress && <Ionicons name="location-outline" size={14} color={theme.textMute} style={s.addressIcon} />}
                  <View style={s.addressText}>
                    {!!placeAddress && <Text style={s.address} allowFontScaling={true}>{noWidow(placeAddress)}</Text>}
                    {!!pedidosHasta && <Text style={s.address} allowFontScaling={true}>{noWidow(pedidosHasta)}</Text>}
                  </View>
                </View>
                {branchCount > 0 && (
                  <TouchableOpacity activeOpacity={Press.control} style={s.addressAction} hitSlop={ADDRESS_SLOP} onPress={showBranches}
                    accessibilityRole="button" accessibilityLabel={branchCount === 1 ? 'Otra sucursal' : `Otras ${branchCount} sucursales`} accessibilityHint="Las enseña en el mapa">
                    <Ionicons name="storefront-outline" size={14} color={theme.textMute} />
                    <Text style={s.addressMeta} allowFontScaling={true}>{branchCount}</Text>
                  </TouchableOpacity>
                )}
                {hasWhatsapp && (
                  <TouchableOpacity activeOpacity={Press.control} style={s.addressAction} hitSlop={ADDRESS_SLOP} onPress={handleWhatsapp}
                    accessibilityRole="link" accessibilityLabel={`Escribir por WhatsApp a ${patio.name}`}>
                    <Ionicons name="logo-whatsapp" size={14} color={theme.textMute} />
                    <Text style={s.addressMeta} allowFontScaling={true}>WhatsApp</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>

          <View
            style={s.reviewSection}
            onLayout={(event) => {
              reviewsY.current = event.nativeEvent.layout.y;
              // Ficha corta: las reseñas ya se ven sin desplazarse.
              if (event.nativeEvent.layout.y < windowHeight) markReviewsNear();
            }}>
            <View style={[s.reviewsSummary, !reviewTotal && !visibleReviews.length && s.reviewsSummaryAlone]}>
              <View>
                <Text style={s.reviewsTitle} accessibilityRole="header">Reseñas</Text>
                {/* Sin reseñas todavía: el título no se queda solo (28 dic 2026). */}
                {!reviewTotal && !visibleReviews.length && (own ? (
                  <>
                    <Text style={s.reviewsEmpty}>{noWidow('Todavía no hay reseñas.')}</Text>
                    <Text style={[s.reviewsEmpty, s.emptyMenuSecond]}>{noWidow('Salen aquí cuando te visiten.')}</Text>
                  </>
                ) : <Text style={s.reviewsEmpty}>{noWidow('Todavía no tiene reseñas.')}</Text>)}
              </View>
              {!own && <CompactButton tone="neutral" icon={reviewedToday ? 'checkmark-circle-outline' : userReview ? 'add-circle-outline' : 'star-outline'} label={reviewedToday ? 'Reseña de hoy' : userReview ? 'Otra visita' : 'Reseñar'}
                disabled={reviewedToday} onPress={() => handleStarPress(0)} accessibilityLabel={reviewedToday ? 'Ya reseñaste hoy' : userReview ? 'Registrar otra visita' : 'Reseñar este Patio'} />}
            </View>
            {showRating && (
              <View style={s.ratingOverview}>
                <TouchableOpacity activeOpacity={0.7}
                  style={s.ratingScore}
                  onPress={() => setRatingFilter(null)}
                  accessibilityRole="button"
                  accessibilityLabel={`${ratingAverage.toFixed(1)} de 5, ${reviewTotal} reseñas. Mostrar todas`}>
                  <Text style={s.ratingAverage}>{ratingAverage.toFixed(1)}</Text>
                  <View style={s.ratingStars}>
                    {[1, 2, 3, 4, 5].map((star) => <Ionicons key={star} name={star <= Math.round(ratingAverage) ? 'star' : 'star-outline'} size={12} color={theme.accent} />)}
                  </View>
                  <Text style={[s.ratingAll, ratingFilter === null && { color: theme.accent }]}>({reviewTotal.toLocaleString('es-MX')})</Text>
                </TouchableOpacity>
                <View style={s.ratingBars}>
                  {ratingDistribution.map(({ stars, count }) => (
                    <TouchableOpacity activeOpacity={0.7}
                      key={stars}
                      style={s.ratingBarRow}
                      onPress={() => setRatingFilter(ratingFilter === stars ? null : stars)}
                      disabled={!count}
                      hitSlop={{ top: 3, bottom: 3, left: 0, right: 0 }}
                      accessibilityRole="button"
                      accessibilityLabel={`${stars} ${stars === 1 ? 'estrella' : 'estrellas'}, ${count} ${count === 1 ? 'reseña' : 'reseñas'}`}
                      accessibilityHint="Filtra las reseñas"
                      accessibilityState={{ selected: ratingFilter === stars, disabled: !count }}>
                      <Text style={[s.ratingBarLabel, ratingFilter !== null && ratingFilter !== stars && s.ratingIdleText]}>{stars}</Text>
                      <View style={[s.ratingTrack, ratingFilter !== null && ratingFilter !== stars && s.ratingTrackIdle]}>
                        <View style={[s.ratingFill, { width: `${reviewTotal ? (count / reviewTotal) * 100 : 0}%` }]} />
                      </View>
                      <Text style={[s.ratingCount, ratingFilter === stars && s.ratingActiveText]}>{count}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}
            {visibleReviews.map((review, index) => (
              <Group
                padded
                key={`${review.userId}-${review.timestamp}`}
                style={[s.reviewCard, review.isMine && s.reviewCardOwn, index > 0 && s.reviewCardGap]}
                onLayout={(event) => { reviewCardY.current[`${review.userId}-${review.timestamp}`] = event.nativeEvent.layout.y; }}>
                <View style={s.reviewAuthorRow}>
                  {!review.isMine && canOpenProfile(review.userId) ? (
                    <TouchableOpacity activeOpacity={0.7} style={{ flex: 1 }} onPress={() => openProfile(review.userId, review.author)} accessibilityRole="link" accessibilityLabel={`Ver perfil de ${review.author}`} hitSlop={{ top: 6, bottom: 6 }}>
                      <Text style={s.reviewAuthor}>{review.author}</Text>
                    </TouchableOpacity>
                  ) : <Text style={s.reviewAuthor}>{review.isMine ? shownName(review.author, true) ?? 'Tu reseña' : review.author}</Text>}
                  <Text style={s.reviewDate}>
                    {shortDate(review.timestamp)}
                  </Text>
                  {!review.isMine && review.reviewId && <ContentSafetyMenu
                    targetType="review" targetId={review.reviewId} authorId={review.userId}
                    onBlocked={() => setHiddenAuthors((current) => [...current, review.userId])} />}
                </View>
                <View style={s.reviewStars} accessible accessibilityLabel={`${review.stars} de 5 estrellas`}>
                  {Array.from({ length: 5 }, (_, star) => (
                    <Ionicons key={star} name={star < review.stars ? 'star' : 'star-outline'} size={16} color={theme.accent} />
                  ))}
                </View>
                {!!review.reasons?.length && (
                  <View style={s.reviewReasons}>
                    {review.reasons.map((reason) => <View key={reason} style={s.reviewReason}><Text style={s.reviewReasonText}>{reason}</Text></View>)}
                  </View>
                )}
                {!!review.note && <Text style={s.reviewNote}>{review.note}</Text>}
                {(() => {
                  // Las fotos de la visita (hasta 5), con su platillo y su frase:
                  // las mismas que salen en el menú. Se abren aquí mismo; ir al
                  // menú es opcional.
                  const photos = reviewPhotosOf(review);
                  if (!photos.length) return null;
                  return (
                    <ReviewPhotos
                      photos={photos}
                      load={reviewsNear}
                      inMenu={(dish) => !!dishTarget(dish)}
                      onOpenInMenu={showDishInMenu}
                    />
                  );
                })()}
                {!review.isMine && (() => {
                  const reviewKey = `${review.userId}-${review.timestamp}`;
                  const like = reviewLikes[reviewKey] ?? { count: 0, mine: false };
                  const replyCount = reviewReplies[reviewKey]?.length ?? 0;
                  const share = () => shareReview({ author: review.author, stars: review.stars, note: review.note, placeId: patioId ?? '', placeName: patio?.name ?? 'este Patio' });
                  return (
                    <>
                      <PostActions
                        style={s.reviewActions}
                        like={{
                          count: like.count,
                          mine: like.mine,
                          label: 'Me gusta',
                          onPress: () => {
                            setReviewLikes((current) => ({ ...current, [reviewKey]: { mine: !like.mine, count: Math.max(0, like.count + (like.mine ? -1 : 1)) } }));
                            if (review.reviewId) void toggleReviewLike(review.reviewId);
                          },
                        }}
                        comment={{
                          count: replyCount,
                          label: replyCount > 0 ? (expandedThreads[reviewKey] ? 'Ocultar comentarios' : `Ver ${replyCount} comentarios`) : 'Comentar',
                          expanded: replyCount > 0 ? (expandedThreads[reviewKey] ?? false) : undefined,
                          onPress: () => {
                            if (replyCount > 0) {
                              setExpandedThreads((current) => ({ ...current, [reviewKey]: !(current[reviewKey] ?? false) }));
                              setReplyingTo(null);
                              setReplyingToComment(null);
                            } else {
                              setReplyingTo((current) => current === reviewKey ? null : reviewKey);
                            }
                          },
                        }}
                        share={{ onPress: share, label: 'Compartir reseña' }}
                      />
                      {!!reviewReplies[reviewKey]?.length && (() => {
                        const thread = reviewReplies[reviewKey];
                        const expanded = expandedThreads[reviewKey] ?? false;
                        const shownReplies = expanded ? thread : [];
                        const rootReplies = shownReplies.filter((reply) => !reply.parentId);
                        const renderComment = (reply: ReviewThreadReply, parentId: string) => {
                          const reaction = replyLikes[reply.id] ?? { count: reply.likes, mine: false };
                          const author = reply.mine && !reply.patio ? shownName(reply.author, true) ?? 'Tú' : reply.author;
                          return (
                            <CommentItem
                              key={reply.id}
                              author={author}
                              body={reply.body}
                              timeLabel={reply.timeLabel}
                              mine={reply.mine}
                              byPatio={reply.patio}
                              like={reaction}
                              onLike={() => toggleCommentReaction(reply, reaction)}
                              onOpenAuthor={reply.real && !reply.mine && !reply.patio && isAccountId(reply.userId) ? () => openProfile(reply.userId!) : undefined}
                              onReply={reply.real || !isRealReviewId(review.reviewId) ? () => {
                                setReplyingToComment({ reviewKey, parentId, author });
                                setReplyingTo(null);
                                setReplyDraft('');
                              } : undefined}
                              onDelete={reply.real && (reply.mine || review.isMine) ? () => removeComment(reviewKey, reply) : undefined}
                              onReport={reply.real && !reply.mine ? () => reportComment(reply) : undefined}
                            />
                          );
                        };
                        return (
                          <CommentList style={!expanded && { borderLeftWidth: 0, paddingLeft: 0 }}>
                            {rootReplies.map((reply) => {
                              const children = shownReplies.filter((candidate) => candidate.parentId === reply.id);
                              const inlineReplying = replyingToComment?.reviewKey === reviewKey && replyingToComment.parentId === reply.id;
                              return (
                                <View key={reply.id}>
                                  {renderComment(reply, reply.id)}
                                  {!!children.length && (
                                    <CommentReplies>
                                      {children.map((child) => renderComment(child, reply.id))}
                                    </CommentReplies>
                                  )}
                                  {inlineReplying && (
                                    <CommentComposer
                                      value={replyDraft}
                                      onChangeText={setReplyDraft}
                                      placeholder={`Responder a ${replyingToComment.author}`}
                                      sending={sendingComment}
                                      onSend={() => { void sendComment(review.reviewId, reviewKey, reply); }}
                                      sendLabel="Publicar respuesta"
                                      autoFocus
                                      style={s.reviewInlineReplyRow}
                                    />
                                  )}
                                </View>
                              );
                            })}
                          </CommentList>
                        );
                      })()}
                      {((expandedThreads[reviewKey] ?? false) || replyingTo === reviewKey) && replyingToComment?.reviewKey !== reviewKey && (
                        <CommentComposer
                          value={replyDraft}
                          onChangeText={setReplyDraft}
                          placeholder="Escribe un comentario"
                          sending={sendingComment}
                          onSend={() => { void sendComment(review.reviewId, reviewKey); }}
                        />
                      )}
                    </>
                  );
                })()}
              </Group>
            ))}
            {/* La calificación cuenta todas; de un perfil privado solo se lee si lo sigues. Sin
                calificación a la vista (menos de 3 reseñas), no se le menciona. */}
            {!!reviewTotal && !visibleReviews.length && !reviewsPaged.hasMore && (
              <Text style={s.reviewNote}>{noWidow(showRating ? 'Son de perfiles privados: cuentan en la calificación.'
                : reviewTotal === 1 ? 'Es de un perfil privado.' : 'Son de perfiles privados.')}</Text>
            )}
            {reviewsPaged.hasMore && (
              <MoreButton label="Ver más" busy={reviewsPaged.loadingMore} onPress={reviewsPaged.loadMore} accessibilityLabel="Ver más reseñas" style={s.moreReviews} />
            )}
            {!reviewTotal && userReview && (
              <Text style={s.reviewNote}>{noWidow('Tu reseña sale aquí para quien busca este lugar.')}</Text>
            )}
          </View>
          {/* Al final, lugares parecidos (primero los que publicaron hoy); el negocio no los ve en el suyo. */}
          {!own && <SimilarPlaces patio={patio} />}
          </BackLight>
        </View>
      </Animated.ScrollView>
      {/* Encima, la espera hasta que la ficha se ve completa (y nada se toca a ciegas). */}
      {!shown && <View style={[StyleSheet.absoluteFill, s.container]}>{loadingBody}</View>}
      {menuGroups.length >= 4 && barVisible && (
        <Animated.View style={[s.sectionBar, { opacity: barOpacity.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }), transform: [{ translateY: barOpacity.interpolate({ inputRange: [0, 1], outputRange: [-barHeight, 0] }) }] }]} pointerEvents={barVisibleRef.current ? 'auto' : 'none'}>
          <SectionBar
            names={menuGroups.map((section) => section.section)}
            active={activeSection}
            onSelect={jumpToSection}
            style={{ paddingTop: insets.top }}
          />
        </Animated.View>
      )}
      {/* Volver a donde estabas después de un salto: va en el lugar de «Volver
          arriba» (un solo control flotante a la vez). */}
      {!!returnTo && !toast && (
        <View style={[s.backToTopDock, { bottom: backToTopBottom }]} pointerEvents="box-none">
          <View style={[s.returnPillShadow, floatingSurfaceShadow(theme.isDark)]}>
            <TouchableOpacity style={s.returnPill} onPress={goBackFromJump} activeOpacity={0.7} accessibilityRole="button" accessibilityLabel={returnTo.label}>
              <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
              <Ionicons name={returnTo.icon} size={16} color={theme.text} />
              <Text style={s.returnPillText} allowFontScaling={true}>{returnTo.label}</Text>
              <Edge radius={100} round />
            </TouchableOpacity>
          </View>
        </View>
      )}
      {longFicha && !toast && !returnTo && (
        <Animated.View
          pointerEvents={backToTopVisible ? 'box-none' : 'none'}
          accessibilityElementsHidden={!backToTopVisible}
          importantForAccessibility={backToTopVisible ? 'auto' : 'no-hide-descendants'}
          style={[s.backToTopDock, {
            bottom: backToTopBottom,
            opacity: backToTopOpacity,
            // Sube desde fuera de la pantalla, desde el borde de abajo.
            transform: [{ translateY: backToTopOpacity.interpolate({ inputRange: [0, 1], outputRange: [backToTopBottom + 48, 0] }) }],
          }]}>
          <View style={[s.backToTop, floatingSurfaceShadow(theme.isDark)]}>
            <GlassIcon name="arrow-up" label="Volver arriba" onPress={scrollToTop} />
          </View>
        </Animated.View>
      )}
      <PeekLayer store={peekStore} />
      <DishPhotoFix
        photo={fixingPhoto?.photo ?? null}
        dish={fixingPhoto?.dish ?? ''}
        dishOptions={dishNames}
        onClose={() => setFixingPhoto(null)}
        onSave={async (dish) => {
          if (!fixingPhoto) return;
          const { photo } = fixingPhoto;
          // Solo cambia de qué platillo es; una frase que ya tuviera se queda igual.
          if (photo.photoId && photo.reviewId && isRealReviewId(photo.reviewId)) await updateMyReviewPhoto(photo.photoId, dish, photo.note);
          setPhotoEdits((current) => ({ ...current, [editKeyOf(photoKey(photo), { id: photo.photoId, url: photo.url })]: { dish, note: photo.note } }));
          // Si cambió de platillo, se abre ese para ver dónde quedó.
          if (dishKey(dish) !== dishKey(fixingPhoto.dish)) {
            const target = dishTarget(dish);
            if (target) openDishPhotos(target.key);
          }
        }}
      />
      {toast?.kind === 'follow' && (
        <Toast icon="notifications-outline" bottom={insets.bottom + 16}
          text={notifyMode === 'every' ? 'Listo: te avisamos en cuanto publique' : 'Saldrá en tu resumen del día'}
          action={{ label: 'Cambiar', accessibilityLabel: 'Cambiar avisos de este lugar', onPress: () => { setToast(null); setFollowMenu(true); } }}
          onClose={() => setToast(null)} />
      )}
      {toast?.kind === 'account' && (
        <Toast icon="notifications-outline" bottom={insets.bottom + 16} text="Entra para recibir sus avisos"
          action={{ label: 'Entrar', accessibilityLabel: 'Entrar para recibir los avisos de este lugar', onPress: () => {
            setToast(null);
            router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/patio/${patio?.id ?? ''}`, para: 'avisos' } });
          } }}
          onClose={() => setToast(null)} />
      )}
      {toast?.kind === 'copied' && !!toast.text && (
        <Toast icon="copy-outline" bottom={insets.bottom + 16} text={toast.text} onClose={() => setToast(null)} />
      )}
      <ActionSheet
        visible={ownShareMenu}
        anchorRef={shareAnchor}
        onDismiss={() => setOwnShareMenu(false)}
        options={[
          { label: 'Imagen del menú', icon: 'image-outline', afterDismiss: true, onPress: () => { void openOwnMenu('image'); } },
          { label: 'Enlace a tu ficha', icon: 'link-outline', afterDismiss: true, onPress: handleShare },
        ]} />
      <ActionSheet
        visible={followMenu}
        anchorRef={followAnchor}
        onDismiss={() => setFollowMenu(false)}
        options={[
          ...(['every', 'digest', 'off'] as PatioNotifyMode[]).map((mode): ActionSheetOption => ({
            label: PATIO_NOTIFY_LABELS[mode],
            icon: PATIO_NOTIFY_ICONS[mode],
            accessibilityHint: PATIO_NOTIFY_HINTS[mode],
            description: PATIO_NOTIFY_HINTS[mode],
            selected: notifyMode === mode,
            sectionLabel: mode === 'every' ? 'Notificaciones' : undefined,
            onPress: () => { void chooseNotifyMode(mode); },
          })),
          // «Agregar a una lista» vive en el marcador de arriba, lo sigas o no (Parco, 25 dic 2026).
          { label: 'Dejar de seguir', icon: 'person-remove-outline', destructive: true, sectionLabel: 'Lugar', onPress: () => { void handleToggleSaved(); } },
        ]}
      />
      <SaveToListSheet
        visible={saveSheetVisible}
        patioIds={[patio.id]}
        patioName={patio.name}
        onDismiss={() => setSaveSheetVisible(false)}
        onChanged={refreshInList}
      />
      {own && <BottomTabBar variant="fondero" lit={theme.isDark} light={lightReveal} />}

    </View>
  );
}
