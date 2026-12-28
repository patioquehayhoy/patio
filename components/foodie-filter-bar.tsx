import { SHEET_SPRING } from '@/lib/sheet-motion';
import { ToggleSwitch } from '@/components/toggle-switch';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PlaceIcon } from '@/components/place-icon';
import { PaymentIcon } from '@/components/payment-icon';
import { Button } from '@/components/button';
import { TextButton } from '@/components/text-button';
import { BusySwap } from '@/components/busy';
import { Edge } from '@/components/edge';
import { CheckTile, Contour, Group, IconTile, Row, Tile } from '@/components/group';
import { LibraryListRow } from '@/components/library-list-row';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { router, type Href } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, Keyboard, Modal, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, useWindowDimensions, View } from 'react-native';

import { ActionSheet, MenuRow, menuWidthFor, type ActionSheetOption } from '@/components/action-sheet';
import { collectionTitle, createCollection, deleteCollection, movePatiosToCollection, makeCollectionPrivate, normalizeCollectionTitle, renameCollection, setCollectionOnProfile, setCollectionsPinned, shareableCollection, type PatioCollection } from '@/lib/collections';
import { ahoraCDMX, atHour, DIA_CORTO, DIAS_ORDEN_LUNES, estaAbiertoAhora, hhmmToDate, minutosAHHMM, type HorarioSemanal } from '@/lib/horario';
import { LibrarySheet } from '@/components/library-sheet';
import { Layout, Motion, Radius, type Theme, Type, useTheme } from '@/lib/theme';
import { useReduceMotion } from '@/lib/use-reduce-motion';
import { noWidow } from '@/lib/typography';
import { confirmMakePrivate } from '@/components/make-list-private';
import { SavedListsGroup } from '@/components/saved-lists-group';
import { savedListFilterId, savedListPlaces, setListSaved } from '@/lib/saved-lists';
import { SelectionActions } from '@/components/selection-actions';
import { floatingSurfaceShadow } from '@/lib/surface-styles';
import { track } from '@/lib/analytics';

// "Filtros" combina ATRIBUTOS del lugar (categoría, pagos) — se suman entre
// sí, como Google Maps. "Listas" cambia a qué colecciones te asomas — varias
// a la vez se UNEN (ver esto + ver aquello), no se restringen entre sí; es
// otro tipo de combinación (unión de conjuntos, no intersección de
// atributos). Una sola entrada reúne estos criterios; su estado se resume
// junto al botón, sin añadir una barra de acciones paralela a la búsqueda.
//
// openAt generaliza "abierto ahora" a cualquier momento: null = sin filtro de
// horario, {dia,minutos} = abierto en ese momento concreto (hoy más tarde o
// mañana) — casos reales (2026-09-16): "es la 1am, quiero taquerías que
// sigan abiertas a las 2" (hoy, con la ruleta arrancando en la hora actual) y
// "a qué hora abre la barbacoa mañana" (mañana). Sin variante especial para
// estaAbiertoAhora, que ya acepta cualquier {dia,minutos} como "ahora".
//
// { ahora: true } es el toque simple del chip (2026-09-19): "abierto ahora"
// sin momento fijo — se resuelve contra el reloj cada vez que se evalúa, así
// que dejarlo puesto horas no filtra por la hora en que se activó. Elegir un
// momento concreto (mantener presionado) sí guarda {dia,minutos}.
export type OpenAt = { dia: number; minutos: number } | { ahora: true } | null;

export type FoodieFilters = {
  openAt: OpenAt;
  categories: string[];
  payments: string[];
  collectionIds: string[];
  /** Solo lugares con algún platillo vegetariano (lo lee Patio; la hojita del negocio manda). */
  vegetarian?: boolean;
};

export const EMPTY_FOODIE_FILTERS: FoodieFilters = { openAt: null, categories: [], payments: [], collectionIds: [], vegetarian: false };

// Attribute count; the toolbar adds availability, lists and legacy criteria
// so its badge represents every active constraint in the shared panel.
export function foodieFilterCount(f: FoodieFilters) {
  return f.categories.length + f.payments.length + (f.vegetarian ? 1 : 0);
}

// Único origen de verdad para "¿este lugar cumple los filtros?" — antes esta
// misma cadena de ifs vivía repetida en explorar.tsx (pines del mapa) y en
// favoritos.tsx, y cuando se buscaba una palabra (fuera del mapa idle) no se
// llamaba desde ningún lado: los resultados de búsqueda no respetaban
// Filtros/Listas en absoluto, a diferencia de Apple Maps, donde los filtros
// también aplican una vez que ya estás viendo resultados de una búsqueda.
export function matchesFoodieFilters(filters: FoodieFilters, input: {
  patioId: string;
  weeklyHours: HorarioSemanal | null;
  categories: string[];
  payments: string[];
  /** Las tuyas y las guardadas (`savedListFilters`): basta su id y sus lugares. */
  collections: readonly Pick<PatioCollection, 'id' | 'patioIds'>[];
  /** ¿Tiene algún platillo vegetariano hoy o en su carta? (lib/dish-diet.ts) */
  hasVegetarian?: boolean;
}): boolean {
  if (filters.vegetarian && !input.hasVegetarian) return false;
  if (filters.openAt && !estaAbiertoAhora(input.weeklyHours, 'ahora' in filters.openAt ? undefined : filters.openAt)) return false;
  if (filters.categories.length && !input.categories.some((category) => filters.categories.includes(category))) return false;
  if (filters.payments.length && !input.payments.some((method) => filters.payments.includes(method))) return false;
  if (filters.collectionIds.length) {
    const active = input.collections.filter((collection) => filters.collectionIds.includes(collection.id));
    if (!active.some((collection) => collection.patioIds.includes(input.patioId))) return false;
  }
  return true;
}

// Sin «Efectivo»: todos lo aceptan y la ficha ya no lo dice (Parco, 17 dic 2026).
const PAYMENT_METHODS = ['Tarjeta', 'Transferencia'];
function toggleValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

type OpenPanel = 'filters' | 'lists' | null;
type FilterDetail = 'categories' | 'payments' | null;

function styles(t: Theme) {
  return StyleSheet.create({
    root: { minHeight: 44, paddingVertical: 6, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, paddingHorizontal: 16 },
    scopeControl: { flex: 1, minWidth: 0, justifyContent: 'center' },
    scopeWide: { flexGrow: 0, flexShrink: 0, justifyContent: 'center' },
    // Fixed slots: labels and selection badges never change toolbar geometry.
    openChip: {},
    scopeScroll: { flex: 1, minWidth: 0 },
    scopeGroup: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    // El contorno va encima del vidrio (`Contour`): en el mismo filtro, el vidrio quedaba a 1 de su orilla.
    organizer: { minHeight: 40, paddingHorizontal: 6, paddingVertical: 4, borderRadius: Radius.filter, borderCurve: 'continuous', flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: t.glass },
    organizerCompact: { flexShrink: 0, width: 40, paddingHorizontal: 0, justifyContent: 'center' },
    headerTextAction: { paddingHorizontal: 8, flexShrink: 0 },
    organizerText: { flexShrink: 1, minWidth: 0, fontSize: 13, lineHeight: 18, fontWeight: '700', color: t.text },
    controlIcon: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
    activeCount: { position: 'absolute', top: -5, right: -3, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, overflow: 'hidden', backgroundColor: t.text, color: t.bg, textAlign: 'center', fontSize: 10, lineHeight: 18, fontWeight: '700', fontVariant: ['tabular-nums'] },
    disclosureValue: { flexShrink: 1, minWidth: 0, maxWidth: '45%', fontSize: 13, lineHeight: 18, color: t.textSecondary, textAlign: 'right' },
    checkSlot: { width: 22, flexShrink: 0, alignItems: 'center' },
    // Recorta el BlurView a la cápsula sin recortar también el badge — el
    // badge vive fuera de los bordes del pill (top/right negativos) y con
    // `overflow: hidden` en el propio TouchableOpacity se cercenaba a una
    // astilla en vez de mostrarse como círculo completo.
    pillBlurClip: { ...StyleSheet.absoluteFillObject, borderRadius: Radius.filter, borderCurve: 'continuous', overflow: 'hidden' },
    // Sheet real (no popover) — en iPhone Apple usa sheets para esto, los
    // popovers son de iPad/Mac. Edge-to-edge (sin margen lateral ni inferior,
    // solo esquinas superiores redondeadas) — el tratamiento flotante con
    // margen en las 4 puntas se sentía como una tarjeta encimada, no como el
    // sheet nativo que cubre el ancho completo (decisión 2026-08-20).
    // Vidrio real (ley de CLAUDE.md "Glass y superficies flotantes": todo
    // panel flotante usa BlurView, nunca fondo sólido) — antes era
    // `backgroundColor: t.surface` opaco, violación real detectada en
    // auditoría 2026-08-23. intensity 20/16 y tinte según la tabla.
    section: { paddingTop: 12 },
    group: { marginHorizontal: Layout.screen },
    nameRow: { minHeight: 68, paddingVertical: Layout.row, paddingHorizontal: Layout.inset, flexDirection: 'row', alignItems: 'center', gap: Layout.gap },
    rowCopy: { flex: 1, minWidth: 0 },
    emptyLists: { paddingHorizontal: 32, paddingVertical: 24, gap: 8, alignItems: 'center' },
    emptyTitle: { fontSize: 17, lineHeight: 22, fontWeight: '700', color: t.text },
    emptyDetail: { fontSize: 15, lineHeight: 20, color: t.textSecondary, textAlign: 'center' },
    createInput: { flex: 1, fontSize: 16, fontWeight: '400', color: t.text, padding: 0 },
    createBtn: { paddingHorizontal: 8 },
    // Menú de acciones por lista — anclado junto al botón "···" (mismo
    // componente visual que components/action-sheet.tsx), dentro del MISMO
    // Modal del panel (ver comentario en LibrarySheet), no un Modal propio.
    inlineMenu: { position: 'absolute', borderRadius: Radius.card, borderCurve: 'continuous', overflow: 'hidden', ...floatingSurfaceShadow(t.isDark) },
    inlineContent: { paddingVertical: 5 },
    inlineMenuTint: { ...StyleSheet.absoluteFillObject, backgroundColor: t.isDark ? 'rgba(28,29,32,0.78)' : 'rgba(255,255,255,0.78)' },
    inlineTitleRow: { minHeight: 34, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
    inlineTitleText: { fontSize: 12, lineHeight: 16, fontWeight: '700', color: t.textSecondary, textAlign: 'center' },
    // Ruleta de hora del filtro "Abierto" — misma receta visual que el
    // picker compacto de components/business-schedule-editor.tsx.
    pickerOverlay: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    // Recortado 2026-09-16 (pedido: ganar espacio a lo alto) — de 300 a
    // ~230: la ruleta nativa baja de 180 a 150pt (sigue mostrando sus 5
    // filas, solo más compacta) y los márgenes de aire se ajustan parejo.
    // 190 (antes 300→230): el odómetro de una línea mide una fracción de lo
    // que medía la ruleta nativa de varias filas — recortado 2026-09-16.
    pickerSurface: { width: 320, minHeight: 252, paddingTop: 24, paddingBottom: 16, borderRadius: Radius.sheet, borderCurve: 'continuous', overflow: 'hidden', alignItems: 'center', justifyContent: 'flex-start', ...floatingSurfaceShadow(t.isDark) },
    // Antes vivía "position: absolute" mientras el resto del contenido se
    // centraba con justifyContent:'center' — dos sistemas de coordenadas
    // distintos que casi nunca coinciden, así que subir el `top` a mano no
    // separaba nada de verdad (bug real reportado 2026-09-16, se veía
    // pegado a los chips de día sin importar cuánto se subiera). Ahora es
    // un hijo normal del flujo, con su propio marginBottom real.
    pickerTitle: { ...Type.label, textAlign: 'center', color: t.textSecondary, marginBottom: 16 },
    // Fila de 7 días, orden fijo Lun–Dom (mismo que el editor de horario del
    // Fondero) — las 7 abreviaturas miden casi lo mismo entre sí, así que
    // caben parejas en una sola línea sin recortarse ni descuadrarse.
    pickerDayRow: { flexDirection: 'row', gap: 4, paddingHorizontal: 12, justifyContent: 'center' },
    // 36×36 queda bajo el mínimo táctil de 44pt — se compensa con hitSlop
    // en el JSX (mismo truco que ya usan las demás cápsulas de 32pt de este
    // archivo), no agrandando el chip de nuevo.
    pickerDayChip: { width: 36, height: 36, borderRadius: Radius.compact, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', gap: 2, borderWidth: 1, borderColor: t.line },
    pickerDayChipText: { fontSize: 11, lineHeight: 14, fontWeight: '700' },
    pickerDayDot: { width: 4, height: 4, borderRadius: 2 },
    // Odómetro de una línea: fondo sólido (nunca BlurView) — memoria real:
    // el blur produjo artefactos (puntos negros) en dispositivo sobre
    // paneles que muestran listas de opciones flotando sobre el mapa.
    // "compact" (una fila) exige un popover aparte — Alejandro prefirió
    // quedarse embebido en el mismo panel, así que es "spinner" (nativo,
    // inline), lo más bajo posible sin que la ruleta se recorte mal.
    pickerScrubber: { width: 260, height: 140, marginTop: 6, alignSelf: 'center' },
  });
}

// Alto de la hoja: agarradera, cabecera y aire (100) más sus filas.
const SHEET_CHROME = 100;
const ROW_HEIGHT = Layout.tile + Layout.row * 2;
// Compact toolbar capsules keep a 44 pt effective touch target.
// Content options have full-height rows and need no expanded hit regions.
const CONTROL_HIT_SLOP = { top: 6, bottom: 6, left: 6, right: 6 };
const SCOPE_HIT_SLOP = { top: 6, bottom: 6, left: 0, right: 0 };
const CREATE_BTN_HIT_SLOP = { top: 5, bottom: 5, left: 0, right: 0 };
// "Limpiar" (texto ~14pt) y "Cerrar" (ícono 20×20) son los más chicos del
// header — sin vecino a la derecha, "Cerrar" puede crecer más ahí.

// Sheet real, no popover: en iPhone la HIG es explícita — "popovers are used
// on iPad/Mac for transient controls, but not on iPhone; sheets should be
// used instead." Usa Modal para no depender del recorte/overflow del padre
// donde viva <FoodieFilterBar> (a veces dentro de un ScrollView), con el
// mismo spring/drag-to-dismiss que ya vive en el sheet de resultados de
// Explorar — un solo lenguaje de movimiento para los tres sheets de la
// pantalla. El resumen cabe sin scroll y cada grupo ocupa una subvista
// de la misma hoja. La altura se adapta al contenido y al tamaño de texto.

export function FoodieFilterBar({ filters, onChange, collections, categories, onCollectionCreated, onCollectionUpdated, onCollectionRemoved, organizationOptions, libraryActions, viewMode, onViewModeChange, additionalFilter, onOverlayVisibilityChange, locationAction, floating = true }: {
  filters: FoodieFilters; onChange: (next: FoodieFilters) => void; collections: PatioCollection[]; categories: string[];
  onCollectionCreated?: (collection: PatioCollection) => void;
  onCollectionUpdated?: (collection: PatioCollection) => void;
  onCollectionRemoved?: (collectionId: string) => void;
  additionalFilter?: { label: string; onClear: () => void };
  organizationOptions?: ActionSheetOption[];
  libraryActions?: ActionSheetOption[];
  viewMode?: 'list' | 'grid';
  onViewModeChange?: (mode: 'list' | 'grid') => void;
  onOverlayVisibilityChange?: (visible: boolean) => void;
  locationAction?: { onPress: () => void; busy: boolean };
  // Vidrio solo cuando la barra flota sobre contenido real (el mapa de
  // Explorar) — regla de Materials (CLAUDE.md): "no uses Liquid Glass en la
  // capa de contenido". Guardados vive inline sobre su propia lista, así que
  // pasa floating=false y las mismas cápsulas se pintan planas (t.surface).
  floating?: boolean;
}) {
  const { theme } = useTheme();
  const s = styles(theme);
  const viewport = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [openPickerVisible, setOpenPickerVisible] = useState(false);
  // Entrada/salida animada (mismo resorte que ActionSheet: escala+opacidad,
  // no el fade plano por defecto del Modal) y feedback háptico simétrico —
  // abrir ya lo daba el tap del chip, cerrar no tenía nada (pedido
  // 2026-09-16: cuidar el feedback de abrir/cerrar).
  const [openPickerRendered, setOpenPickerRendered] = useState(false);
  const reduce = useReduceMotion();
  const openPickerScale = useRef(new Animated.Value(0.92)).current;
  const openPickerOpacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (openPickerVisible) {
      setOpenPickerRendered(true);
      // Reducir movimiento: la ruleta no crece ni se encoge, solo se desvanece.
      openPickerScale.setValue(reduce ? 1 : 0.92);
      openPickerOpacity.setValue(0);
      Animated.parallel([
        ...(reduce ? [] : [Animated.spring(openPickerScale, { toValue: 1, ...SHEET_SPRING })]),
        Animated.timing(openPickerOpacity, { toValue: 1, duration: Motion.ms, useNativeDriver: true }),
      ]).start();
    } else if (openPickerRendered) {
      Animated.parallel([
        ...(reduce ? [] : [Animated.timing(openPickerScale, { toValue: 0.94, duration: Motion.ms, useNativeDriver: true })]),
        Animated.timing(openPickerOpacity, { toValue: 0, duration: Motion.ms, useNativeDriver: true }),
      ]).start(({ finished }) => { if (finished) setOpenPickerRendered(false); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openPickerVisible]);
  // Borrador del picker de "Abierto": día y hora se acumulan aquí en cada
  // toque/tick y solo se confirman a filters.openAt al cerrar — ley de
  // CLAUDE.md/memoria: nunca setState costoso en cada tick de un gesto
  // continuo, solo al soltar (reportado 2026-09-16: las pills "bailaban"
  // porque antes cada tick sí escribía en filters). null = todavía no se
  // tocó esa parte; se resuelve con el fallback al momento de mostrar/cerrar.
  const [openPickerDia, setOpenPickerDia] = useState<number | null>(null);
  const [openPickerDraftMin, setOpenPickerDraftMin] = useState<number | null>(null);
  const [movingLists, setMovingLists] = useState(false);
  const [moveDestinationId, setMoveDestinationId] = useState<string | null>(null);
  const [listActionBusy, setListActionBusy] = useState(false);
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  const [filterDetail, setFilterDetail] = useState<FilterDetail>(null);
  const [organizerVisible, setOrganizerVisible] = useState(false);
  const organizerRef = useRef<View>(null);
  // La lista que se abre (la tuya o una guardada): cuando la hoja ya se cerró (iOS no presenta dos).
  const openAfterClose = useRef<Href | null>(null);
  const [creatingList, setCreatingList] = useState(false);
  const [selectingLists, setSelectingLists] = useState(false);
  const [selectedListIds, setSelectedListIds] = useState<string[]>([]);
  const [deletingLists, setDeletingLists] = useState(false);
  const deleteListsPending = useRef(false);
  const latestFilters = useRef(filters);
  latestFilters.current = filters;
  const [newListTitle, setNewListTitle] = useState('');
  // Acciones por lista detrás de "···" — ley de CLAUDE.md 13-jul: todo
  // accionable vive tras ···, un solo gesto para descubrir acciones en toda
  // la app. "Listas" es el destino real donde se navegan/administran las
  // listas — por eso viven aquí y no en el sheet de "guardar en lista".
  // Menú nativo (Alert), no fila expandible: Fotos gestiona un álbum con un
  // menú que flota encima, nunca reacomodando el layout de la lista (auditado
  // 2026-08-23 tras confusión real de que la fila empujaba el contenido).
  const [actionsTarget, setActionsTarget] = useState<PatioCollection | null>(null);
  const [actionsLayout, setActionsLayout] = useState<{ top?: number; bottom?: number; left: number; width: number; maxHeight: number } | null>(null);
  const moreRefs = useRef<Map<string, View | null>>(new Map());
  // Naming stays in the same themed sheet, with its own scroll identity.
  const [renameTarget, setRenameTarget] = useState<PatioCollection | null>(null);
  const [renameValue, setRenameValue] = useState('');
  useEffect(() => {
    onOverlayVisibilityChange?.(openPanel !== null || openPickerRendered || organizerVisible);
  }, [onOverlayVisibilityChange, openPanel, openPickerRendered, organizerVisible]);
  const attributeCount = foodieFilterCount(filters);
  // "Abierto" ya es un chip visible con su propio estado; contarlo aquí
  // duplicaría la señal dentro del badge de "Filtros", que solo resume lo
  // oculto tras el sheet (categorías, pagos y el filtro adicional del mapa).
  const filterCount = attributeCount + Number(!!additionalFilter);
  const listCount = filters.collectionIds.length;
  const isLibrary = !!onViewModeChange;
  const categoryOptions = [...new Set([...categories, ...filters.categories])].sort((a, b) => a.localeCompare(b, 'es'));
  const [creatingPending, setCreatingPending] = useState(false);
  const createPendingRef = useRef(false);
  const pillBg = floating ? theme.glass : theme.surface;

  // Etiqueta del chip "Abierto": solo la hora, nunca el nombre del día —
  // "Hasta las X"/"El viernes X" alargaban el chip lo suficiente para
  // empujar a Filtros/Listas a una segunda línea al elegir (reportado
  // 2026-09-16). El ícono distingue hoy vs. cualquier otro día (reloj vs.
  // calendario), así el texto mide casi lo mismo que "Abierto" siempre y la
  // fila nunca se reacomoda.
  const hoyDia = ahoraCDMX().dia;
  const openMoment = filters.openAt && !('ahora' in filters.openAt) ? filters.openAt : null;
  const otroDiaActivo = openMoment !== null && openMoment.dia !== hoyDia;
  const openAt = openMoment ? atHour(openMoment.minutos) : null;
  // Orden fijo Lun–Dom (el mismo que ya usa el editor de horario del
  // Fondero) — no "hoy, mañana, ..." rotando: ese orden cambiaba de largo
  // cada día ("Mañana" es una palabra larga entre abreviaturas de 3 letras)
  // y descuadraba la fila. Un orden fijo y etiquetas parejas es más legible
  // y predecible (corregido 2026-09-16 tras auditoría). Elegir cualquier día
  // de la semana (ej. "¿a qué hora abre la barbacoa el viernes?") sin fingir
  // precisión de FECHA que el dato no tiene — el horario es semanal, un
  // lugar cerrado los viernes ya sale así sin importar cuál viernes.
  const openPickerDias = DIAS_ORDEN_LUNES;
  // Día/hora efectivos del picker: el borrador si ya se tocó, si no la hora
  // actual — SIEMPRE, sin importar qué día esté marcado. Antes el default
  // cambiaba según el día (hoy = ahora, otro día = 9am), lo que obligaba a
  // remontar la ruleta (key={dia}) para reposicionarla al cambiar de día —
  // ese remount nativo era el "rebote" reportado 2026-09-16. Con un default
  // constante, tocar un chip de día nunca mueve la ruleta: no hace falta
  // remontarla, no hay glitch.
  const effectivePickerDia = openPickerDia ?? hoyDia;
  const effectivePickerMin = openPickerDraftMin ?? ahoraCDMX().minutos;
  const openPickerDate = hhmmToDate(minutosAHHMM(effectivePickerMin));
  // Cerrar el picker (tocar fuera o back de Android) confirma el borrador —
  // si no se tocó ni el día ni la ruleta, no se activa nada solo por haber
  // abierto y cerrado.
  const closeOpenPicker = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (openPickerDia != null || openPickerDraftMin != null) {
      onChange({ ...filters, openAt: { dia: effectivePickerDia, minutos: effectivePickerMin } });
    }
    setOpenPickerVisible(false);
    setOpenPickerDia(null);
    setOpenPickerDraftMin(null);
  };

  const togglePanel = (panel: OpenPanel) => {
    Haptics.selectionAsync().catch(() => {});
    setActionsTarget(null);
    setMovingLists(false);
    setMoveDestinationId(null);
    setCreatingList(false);
    setRenameTarget(null);
    setNewListTitle('');
    Keyboard.dismiss();
    setFilterDetail(null);
    setSelectingLists(false);
    setSelectedListIds([]);
    setOpenPanel(panel);
  };

  const handleCreateList = async (rawTitle: string = newListTitle) => {
    const title = normalizeCollectionTitle(rawTitle.trim());
    if (!title || createPendingRef.current || deleteListsPending.current) return;
    createPendingRef.current = true; setCreatingPending(true);
    try {
      const collection = await createCollection(title);
      onCollectionCreated?.(collection);
      if (movingLists) setMoveDestinationId(collection.id);
      // An empty new list must not silently hide every place on the map.
      setNewListTitle('');
      setCreatingList(false);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch {
      Alert.alert(noWidow('No pudimos crear la lista'), noWidow('Inténtalo de nuevo.'));
    } finally {
      createPendingRef.current = false; setCreatingPending(false);
    }
  };

  // «+» abre la lista nueva como página, escribiendo su nombre (Parco, 25 dic 2026: «casi como
  // Notion»); la que dejas en blanco no se guarda. Al mover lugares, el destino nuevo se nombra
  // aquí mismo, en la hoja, sin alerta del sistema.
  const startCreate = () => {
    if (createPendingRef.current || deleteListsPending.current) return;
    Haptics.selectionAsync().catch(() => {});
    if (movingLists) { setCreatingList(true); return; }
    createPendingRef.current = true;
    createCollection('').then((collection) => {
      onCollectionCreated?.(collection);
      openAfterClose.current = { pathname: '/coleccion/[id]', params: { id: collection.id, nueva: '1' } };
      setOpenPanel(null);
    }, () => Alert.alert(noWidow('No pudimos crear la lista'), noWidow('Inténtalo de nuevo.'))).finally(() => { createPendingRef.current = false; });
  };
  // Tu lista como página: su nota, sus lugares y lo de cada uno.
  const openList = (collection: PatioCollection) => {
    openAfterClose.current = { pathname: '/coleccion/[id]', params: { id: collection.id } };
    setOpenPanel(null);
  };

  const commitRename = async (collectionId: string, rawTitle: string): Promise<boolean> => {
    const title = normalizeCollectionTitle(rawTitle.trim());
    if (!title || deleteListsPending.current || createPendingRef.current) return false;
    deleteListsPending.current = true; setListActionBusy(true);
    try {
      const renamed = await renameCollection(collectionId, title);
      if (!renamed) throw new Error('Missing list');
      onCollectionUpdated?.(renamed);
      return true;
    } catch { Alert.alert(noWidow('No pudimos guardar el cambio'), noWidow('Inténtalo de nuevo.')); return false; }
    finally { deleteListsPending.current = false; setListActionBusy(false); }
  };

  const startRename = (collection: PatioCollection) => {
    if (deleteListsPending.current || createPendingRef.current) return;
    Haptics.selectionAsync().catch(() => {});
    setRenameValue(collection.title);
    setRenameTarget(collection);
  };
  const namingList = creatingList || !!renameTarget;
  const namingValue = renameTarget ? renameValue : newListTitle;
  const namingBusy = creatingPending || listActionBusy;
  const saveListName = () => {
    if (renameTarget) void commitRename(renameTarget.id, renameValue).then((success) => { if (success) { setRenameTarget(null); Keyboard.dismiss(); } });
    else void handleCreateList();
  };

  const shareCollection = (collection: PatioCollection) => void runListAction(async () => {
    Haptics.selectionAsync().catch(() => {});
    const { collection: published, link } = await shareableCollection(collection);
    if (published.remoteId !== collection.remoteId || published.visibility !== collection.visibility) {
      onCollectionUpdated?.(published);
    }
    const desc = published.description ? `\n${published.description}` : '';
    await Share.share({ message: `${published.title} — mis lugares en Patio${desc}\n\n${link}` });
    track('list_shared', { from: 'mapa', places: published.patioIds.length });
  });

  const makePrivate = (collection: PatioCollection) => confirmMakePrivate(() => void runListAction(async () => {
    onCollectionUpdated?.(await makeCollectionPrivate(collection));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }), collection.visibility === 'public');

  // «Agregar al perfil» / «Quitar del perfil» (Spotify), igual que en la lista.
  const toggleProfile = (collection: PatioCollection) => void runListAction(async () => {
    onCollectionUpdated?.(await setCollectionOnProfile(collection, collection.visibility !== 'public'));
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  });

  const removeCollection = (collection: PatioCollection) => {
    Alert.alert(
      noWidow('Eliminar lista'),
      noWidow(`Se borrará "${collection.title}". No se puede deshacer.`),
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (deleteListsPending.current) return;
            deleteListsPending.current = true; setDeletingLists(true);
            try {
              await deleteCollection(collection.id);
              onCollectionRemoved?.(collection.id);
              if (filters.collectionIds.includes(collection.id)) onChange({ ...filters, collectionIds: filters.collectionIds.filter((id) => id !== collection.id) });
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            } catch { Alert.alert(noWidow('No pudimos eliminar la lista'), noWidow('Inténtalo de nuevo.')); }
            finally { deleteListsPending.current = false; setDeletingLists(false); }
          },
        },
      ],
    );
  };

  const removeSelectedLists = () => {
    const ids = selectedListIds.filter((id) => collections.some((item) => item.id === id));
    if (!ids.length || deleteListsPending.current) return;
    Alert.alert(
      noWidow(ids.length === 1 ? 'Eliminar lista' : `Eliminar ${ids.length} listas`),
      noWidow('Seguirás estos lugares. Las listas se eliminarán definitivamente.'),
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Eliminar', style: 'destructive', onPress: async () => {
          if (deleteListsPending.current) return;
          deleteListsPending.current = true;
          setDeletingLists(true);
          const removed: string[] = [];
          const failed: string[] = [];
          try {
            for (const id of ids) {
              try {
                await deleteCollection(id);
                removed.push(id);
              } catch {
                failed.push(id);
              }
            }
            removed.forEach((id) => onCollectionRemoved?.(id));
            const current = latestFilters.current;
            if (current.collectionIds.some((id) => removed.includes(id))) {
              onChange({ ...current, collectionIds: current.collectionIds.filter((id) => !removed.includes(id)) });
            }
            setSelectedListIds(failed);
            if (!failed.length) {
              setSelectingLists(false);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            } else {
              Alert.alert(noWidow('Quedaron listas sin eliminar'), noWidow('Siguen seleccionadas para que puedas volver a intentarlo.'));
            }
          } finally {
            deleteListsPending.current = false;
            setDeletingLists(false);
          }
        } },
      ],
    );
  };

  // Lo de cada lista, en su «···»; el alto del menú se calcula con estas mismas opciones.
  const listMenuFor = (collection: PatioCollection): ActionSheetOption[] => [
    { label: 'Ver lista', icon: 'list-outline', onPress: () => openList(collection) },
    { label: 'Compartir', icon: 'arrow-redo-outline', onPress: () => shareCollection(collection) },
    ...(collection.visibility === 'public'
      ? [{ label: 'Quitar del perfil', icon: 'person-remove-outline' as const, onPress: () => toggleProfile(collection) }]
      : collection.patioIds.length ? [{ label: 'Agregar al perfil', icon: 'person-add-outline' as const, onPress: () => toggleProfile(collection) }] : []),
    { label: 'Renombrar', icon: 'pencil', onPress: () => startRename(collection) },
    ...(collection.visibility !== 'private' ? [{ label: 'Hacer privada', icon: 'lock-closed-outline' as const, onPress: () => makePrivate(collection) }] : []),
    { label: 'Seleccionar varias', icon: 'checkmark-circle-outline', onPress: () => beginListSelection(collection.id) },
    { label: 'Eliminar', icon: 'trash-outline', destructive: true, onPress: () => removeCollection(collection) },
  ];
  const openListActions = (collection: PatioCollection) => {
    Haptics.selectionAsync().catch(() => {});
    const anchor = moreRefs.current.get(collection.id);
    if (!anchor) return;
    anchor.measureInWindow((x, y, width, height) => {
      const topEdge = insets.top + 8;
      const bottomEdge = viewport.height - insets.bottom - 8;
      const menuWidth = Math.min(menuWidthFor(viewport.fontScale), viewport.width - insets.left - insets.right - 16);
      const below = Math.max(topEdge, Math.min(bottomEdge - 44, y + height + 8));
      const above = Math.max(topEdge + 44, Math.min(bottomEdge, y - 8));
      const spaceBelow = bottomEdge - below;
      const spaceAbove = above - topEdge;
      const left = Math.min(Math.max(insets.left + 8, x + width - menuWidth), viewport.width - insets.right - menuWidth - 8);
      const estimatedHeight = 34 * viewport.fontScale + listMenuFor(collection).length * Math.max(46, 23 * viewport.fontScale + 16);
      setActionsLayout(spaceBelow >= estimatedHeight || spaceBelow >= spaceAbove
        ? { top: below, left, width: menuWidth, maxHeight: spaceBelow }
        : { bottom: viewport.height - above, left, width: menuWidth, maxHeight: spaceAbove });
      setActionsTarget(collection);
    });
  };

  // Entra con esa lista ya elegida: los mismos toques que tenía «Organizar» arriba.
  const beginListSelection = (id: string) => {
    setSelectingLists(true);
    setSelectedListIds([id]);
    setActionsTarget(null);
  };
  const closeListMenu = () => { setActionsTarget(null); };
  const listMenuOptions: ActionSheetOption[] = actionsTarget ? listMenuFor(actionsTarget) : [];


  const selectedLists = collections.filter((item) => selectedListIds.includes(item.id));
  const selectedPatioIds = [...new Set(selectedLists.flatMap((item) => item.patioIds))];
  const allPinned = selectedLists.length > 0 && selectedLists.every((item) => item.pinned);
  const visibleCollections = [...collections].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned) || a.title.localeCompare(b.title, 'es'));
  const runListAction = async (operation: () => Promise<void>) => {
    if (deleteListsPending.current) return;
    deleteListsPending.current = true; setListActionBusy(true);
    try { await operation(); }
    catch (error) { Alert.alert(noWidow('No pudimos completar el cambio'), noWidow(error instanceof Error ? error.message : 'Inténtalo de nuevo.')); }
    finally { deleteListsPending.current = false; setListActionBusy(false); }
  };
  const pinSelectedLists = () => void runListAction(async () => {
    const updated = await setCollectionsPinned(selectedListIds, !allPinned);
    updated.forEach((item) => onCollectionUpdated?.(item));
    Haptics.selectionAsync().catch(() => {});
  });
  const shareSelectedLists = () => void runListAction(async () => {
    const messages: string[] = [];
    for (const item of selectedLists) {
      const { collection: published, link } = await shareableCollection(item);
      onCollectionUpdated?.(published);
      messages.push(`${published.title}\n${link}`);
    }
    await Share.share({ message: messages.join('\n\n') });
  });
  // Elegir un destino no escribe datos. Mover confirma el cambio, igual
  // que SaveToListSheet; la selección de origen permanece al volver.
  const moveSelectedTo = (destination: PatioCollection) => void runListAction(async () => {
    const updated = await movePatiosToCollection(selectedPatioIds, selectedListIds, destination.id);
    updated.forEach((item) => onCollectionUpdated?.(item));
    setMovingLists(false); setMoveDestinationId(null); setSelectingLists(false); setSelectedListIds([]);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  });


  // "Abierto" despliega su propio menú (Abierto hasta… / Mañana a las…) en
  // vez de ser un simple on-off — pedido real 2026-09-16: son las 10pm y
  // quiero lugares que sigan abiertos a las 11, o planear uno abierto
  // mañana 9am. "Filtros" y "Listas" quedan como los dos únicos overflow, y
  // en Guardados se suma "Ordenar" (antes enterrado en "⋯") — auditoría
  // contra Google Maps/Uber/Airbnb. Ya activo, tocarlo lo apaga directo (sin
  // pasar por el menú) — es la forma más corta de quitar el filtro.
  // Con letra grande «Abierto», «Filtros» y «Listas» crecen y se deslizan de lado, en vez de encogerse.
  const wide = viewport.fontScale > 1.3;
  const scopeStyle = wide ? s.scopeWide : s.scopeControl;
  const scopeControls = <>
      <TouchableOpacity
        hitSlop={SCOPE_HIT_SLOP}
        onPress={() => { Haptics.selectionAsync().catch(() => {}); onChange({ ...filters, openAt: filters.openAt ? null : { ahora: true } }); }}
        onLongPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); setOpenPickerVisible(true); }}
        style={[s.organizer, scopeStyle, s.openChip, { backgroundColor: filters.openAt ? theme.accent : pillBg }]}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={`Abierto${!openMoment ? (filters.openAt ? ' ahora' : '') : otroDiaActivo ? ` el ${DIA_CORTO[openMoment.dia]} ${openAt}` : ` hoy ${openAt}`}`}
        accessibilityHint={filters.openAt ? 'Toca para quitar el filtro. Mantén presionado para elegir día y hora' : 'Toca para ver lo abierto ahora. Mantén presionado para elegir día y hora'}
        accessibilityState={{ expanded: openPickerVisible }}
        // Lo de mantener presionado, también como acción de VoiceOver.
        accessibilityActions={[{ name: 'pickTime', label: 'Elegir día y hora' }]}
        onAccessibilityAction={(event) => { if (event.nativeEvent.actionName === 'pickTime') setOpenPickerVisible(true); }}>
        {!filters.openAt && floating && <View style={s.pillBlurClip}>
          <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
        </View>}
        {/* En color, sin contorno. */}
        {!filters.openAt && <Contour radius={Radius.filter} />}
        {/* Mismo tamaño y misma caja de 20 que los íconos de Filtros y Listas (1 dic 2026). */}
        <View style={s.controlIcon}>
          <Ionicons name={otroDiaActivo ? 'calendar-outline' : 'time-outline'} size={20} color={filters.openAt ? '#FFFFFF' : theme.text} />
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit={!wide} style={[s.organizerText, filters.openAt && { color: '#FFFFFF' }]}>Abierto</Text>
      </TouchableOpacity>

      <TouchableOpacity
        hitSlop={SCOPE_HIT_SLOP}
        onPress={() => { Keyboard.dismiss(); togglePanel('filters'); }}
        style={[s.organizer, scopeStyle, { backgroundColor: pillBg }]}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`Filtros${filterCount ? `, ${filterCount} activos` : ''}`}
        accessibilityState={{ expanded: openPanel === 'filters' }}>
        {floating && <View style={s.pillBlurClip}>
          <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
        </View>}
        <Contour radius={Radius.filter} />
        <View style={s.controlIcon}>
          <Ionicons name="options-outline" size={20} color={theme.text} />
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit={!wide} style={s.organizerText}>Filtros</Text>
        {filterCount > 0 && <Text accessible={false} style={s.activeCount}>{filterCount > 99 ? '99+' : filterCount}</Text>}
      </TouchableOpacity>

      <TouchableOpacity
        hitSlop={SCOPE_HIT_SLOP}
        onPress={() => { Keyboard.dismiss(); togglePanel('lists'); }}
        style={[s.organizer, scopeStyle, { backgroundColor: pillBg }]}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel={`Tus listas${listCount ? `, ${listCount} activas` : ''}`}
        accessibilityState={{ expanded: openPanel === 'lists' }}>
        {floating && <View style={s.pillBlurClip}>
          <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
        </View>}
        <Contour radius={Radius.filter} />
        <View style={s.controlIcon}>
          <Ionicons name="list-outline" size={20} color={theme.text} />
        </View>
        <Text numberOfLines={1} adjustsFontSizeToFit={!wide} style={s.organizerText}>Listas</Text>
        {listCount > 0 && <Text accessible={false} style={s.activeCount}>{listCount > 99 ? '99+' : listCount}</Text>}
      </TouchableOpacity>
  </>;
  return <View style={s.root} pointerEvents="box-none">
    {wide
      ? <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={s.scopeScroll} contentContainerStyle={s.scopeGroup}>{scopeControls}</ScrollView>
      : <View style={[s.scopeScroll, s.scopeGroup]}>{scopeControls}</View>}

    {/* Ubicación ocupa la misma casilla que Organizar; las pills no se mueven. */}
    {!isLibrary && (locationAction ? <TouchableOpacity
      hitSlop={CONTROL_HIT_SLOP}
      onPress={locationAction.onPress}
      disabled={locationAction.busy}
      style={[s.organizer, s.organizerCompact, { backgroundColor: pillBg }]}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel="Centrar en mi ubicación"
      accessibilityState={{ busy: locationAction.busy, disabled: locationAction.busy }}>
      {floating && <View style={s.pillBlurClip}>
        <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
      </View>}
      <Contour radius={Radius.filter} />
      <BusySwap busy={locationAction.busy} color={theme.text}><Ionicons name="navigate-outline" size={20} color={theme.text} /></BusySwap>
    </TouchableOpacity> : <View pointerEvents="none" accessible={false} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={s.organizerCompact} />)}
    {isLibrary && <>
      <TouchableOpacity
        hitSlop={CONTROL_HIT_SLOP}
        ref={organizerRef}
        onPress={() => { Keyboard.dismiss(); Haptics.selectionAsync().catch(() => {}); setOrganizerVisible(true); }}
        style={[s.organizer, s.organizerCompact, { backgroundColor: pillBg }]}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityLabel="Organizar Patios"
        accessibilityState={{ expanded: organizerVisible }}
        accessibilityHint="Ordenar, cambiar vista y seleccionar lugares">
        {floating && <View style={s.pillBlurClip}>
          <BlurView intensity={theme.isDark ? 16 : 20} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
        </View>}
        <Contour radius={Radius.filter} />
        <Ionicons name="ellipsis-horizontal" size={20} color={theme.text} />
      </TouchableOpacity>
      <ActionSheet
        visible={organizerVisible}
        anchorRef={organizerRef}
        onDismiss={() => setOrganizerVisible(false)}
        options={[
          ...(organizationOptions ?? []),
          ...(onViewModeChange ? [
            { label: 'Cuadrícula', sectionLabel: 'Vista', icon: 'grid-outline' as const, selected: viewMode === 'grid', onPress: () => { Haptics.selectionAsync().catch(() => {}); onViewModeChange('grid'); } },
            { label: 'Lista', icon: 'list-outline' as const, selected: viewMode === 'list', onPress: () => { Haptics.selectionAsync().catch(() => {}); onViewModeChange('list'); } },
          ] : []),
          ...(libraryActions ?? []),
        ]}
      />
    </>}

    <LibrarySheet
      visible={openPanel !== null}
      onClose={() => {
        if (deleteListsPending.current || createPendingRef.current) return false;
        setOpenPanel(null);
        setRenameTarget(null);
        return true;
      }}
      onClosed={() => {
        const target = openAfterClose.current;
        openAfterClose.current = null;
        if (target) requestAnimationFrame(() => requestAnimationFrame(() => router.push(target)));
      }}
      hideTitle={false}
      hideClose={selectingLists && !movingLists && !namingList}
      title={openPanel === 'filters' ? filterDetail === 'categories' ? 'Tipo de lugar' : filterDetail === 'payments' ? 'Pago' : 'Filtros' : renameTarget ? 'Renombrar lista' : creatingList ? 'Nueva lista' : movingLists ? 'Destino' : selectingLists ? selectedListIds.length ? `${selectedListIds.length} ${selectedListIds.length === 1 ? 'lista seleccionada' : 'listas seleccionadas'}` : 'Organizar listas' : 'Listas'}
      viewKey={renameTarget ? `lists-rename:${renameTarget.id}` : creatingList ? 'lists-create' : openPanel === 'filters' ? (filterDetail ?? 'filters') : movingLists ? 'lists-move' : selectingLists ? 'lists-select' : 'lists'}
      onCreate={openPanel === 'lists' && !namingList && (!selectingLists || movingLists) ? startCreate : undefined}
      createTone={movingLists ? 'neutral' : 'accent'}
      editing={selectingLists && !movingLists && !namingList}
      preserveBrowsingHeight={namingList}
      stabilizeEditor={namingList}
      dismissDisabled={creatingPending || deletingLists || listActionBusy}
      // Arriba solo crear (opción C, 25 dic 2026): organizar varias se abre desde el «···» de cada lista, «Seleccionar varias».
      headerActions={openPanel === 'lists' && !movingLists && !namingList && selectingLists ? <TextButton label="Listo" tone="accent" numberOfLines={1} disabled={deletingLists || listActionBusy} style={s.headerTextAction} accessibilityLabel="Terminar de organizar listas" onPress={() => { setSelectingLists(false); setSelectedListIds([]); }} /> : undefined}
      editor={openPanel === 'lists' && namingList ? <View style={s.section}><Group style={s.group}>
          <View style={s.nameRow}>
            <View style={s.rowCopy}>
              <TextInput autoFocus keyboardAppearance={theme.isDark ? 'dark' : 'light'} value={namingValue} editable={!namingBusy} onChangeText={renameTarget ? setRenameValue : setNewListTitle} maxLength={60} onSubmitEditing={saveListName} placeholder="Nombre de la lista" accessibilityLabel="Nombre de la lista" placeholderTextColor={theme.textMute} returnKeyType="done" autoCapitalize="sentences" style={[s.createInput, { minHeight: 44 }]} />
            </View>
            <TextButton label={namingBusy ? renameTarget ? 'Guardando…' : 'Creando…' : renameTarget ? 'Guardar' : 'Crear'} tone="accent" size={15} disabled={!namingValue.trim()} busy={namingBusy} hitSlop={CREATE_BTN_HIT_SLOP} onPress={saveListName} accessibilityLabel={renameTarget ? 'Guardar nombre de la lista' : 'Crear lista'} style={s.createBtn} />
          </View>
        </Group></View> : undefined}
      footer={!namingList && openPanel === 'lists' && movingLists ? <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <Button label={`Mover ${selectedPatioIds.length} ${selectedPatioIds.length === 1 ? 'lugar' : 'lugares'}`} accessibilityLabel="Mover lugares" busy={listActionBusy}
          disabled={!moveDestinationId} onPress={() => { const destination = collections.find((item) => item.id === moveDestinationId); if (destination) moveSelectedTo(destination); }} />
      </View> : !namingList && openPanel === 'lists' && selectingLists ? <View style={{ paddingHorizontal: 16, paddingTop: 8 }}>
        <SelectionActions busy={deletingLists || listActionBusy} actions={[
          { label: allPinned ? 'Desfijar' : 'Fijar', icon: allPinned ? 'pin-off-outline' : 'pin-outline', disabled: !selectedLists.length, onPress: pinSelectedLists },
          { label: 'Compartir', icon: 'arrow-redo-outline', disabled: !selectedLists.length, onPress: shareSelectedLists },
          { label: 'Mover', icon: 'folder-open-outline', disabled: !selectedPatioIds.length, onPress: () => { if (!selectedPatioIds.length) return; setMoveDestinationId(null); setMovingLists(true); } },
          { label: 'Renombrar', icon: 'pencil', disabled: selectedLists.length !== 1, onPress: () => { if (selectedLists.length === 1) startRename(selectedLists[0]); } },
          { label: 'Eliminar', icon: 'trash-outline', disabled: !selectedLists.length, onPress: removeSelectedLists },
        ]} />
      </View> : undefined}
      preferredHeight={namingList ? 180 : openPanel === 'filters'
        ? filterDetail === 'categories' ? Math.min(560, SHEET_CHROME + categoryOptions.length * Layout.plainRow)
          : filterDetail === 'payments' ? SHEET_CHROME + PAYMENT_METHODS.length * Layout.plainRow : SHEET_CHROME + 3 * ROW_HEIGHT + (additionalFilter ? Layout.row + Layout.plainRow : 0)
        : Math.min(560, SHEET_CHROME + (1 + Math.max(1, collections.length)) * ROW_HEIGHT + (selectingLists ? 44 : 0))}
      onBack={renameTarget ? () => { if (!listActionBusy) { setRenameTarget(null); Keyboard.dismiss(); } } : creatingList ? () => { if (!creatingPending) { setCreatingList(false); setNewListTitle(''); Keyboard.dismiss(); } } : movingLists ? () => { if (!listActionBusy) { setMovingLists(false); setMoveDestinationId(null); } } : openPanel === 'filters' && filterDetail ? () => { Haptics.selectionAsync().catch(() => {}); setFilterDetail(null); } : undefined}
      onClear={openPanel === 'filters'
        ? filterDetail
          ? (filters[filterDetail].length ? () => { Haptics.selectionAsync().catch(() => {}); onChange({ ...filters, [filterDetail]: [] }); } : undefined)
          : (filterCount ? () => { Haptics.selectionAsync().catch(() => {}); onChange({ ...filters, categories: [], payments: [] }); additionalFilter?.onClear(); } : undefined)
        : undefined}
      onOverlayClose={closeListMenu}
      overlay={openPanel === 'lists' && actionsTarget && actionsLayout && (
        <>
          {/* Menú anclado junto al botón "···" que tocaste — mismo
              componente visual que ActionSheet (vidrio, sin fila de
              Cancelar, se cierra tocando fuera), homologado 2026-08-24 tras
              auditoría: antes esta versión era un bottom-sheet distinto al
              de Menús/coleccion. Vive aquí (no en el <Modal> de ActionSheet)
              por el mismo motivo que el resto del overlay: evitar dos
              Modal de RN anidados. */}
          <TouchableOpacity activeOpacity={1} style={StyleSheet.absoluteFillObject} onPress={closeListMenu} accessibilityRole="button" accessibilityLabel="Cerrar acciones" />
          <View accessibilityViewIsModal onAccessibilityEscape={closeListMenu} style={[s.inlineMenu, { width: actionsLayout.width, maxHeight: actionsLayout.maxHeight, left: actionsLayout.left, top: actionsLayout.top, bottom: actionsLayout.bottom }]}>
            <BlurView intensity={theme.isDark ? 26 : 30} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
            <View pointerEvents="none" style={s.inlineMenuTint} />
            <ScrollView bounces={false} keyboardShouldPersistTaps="handled" contentContainerStyle={s.inlineContent}>
            {actionsTarget && <View style={s.inlineTitleRow}><Text style={s.inlineTitleText} accessibilityRole="header">{noWidow(collectionTitle(actionsTarget))}</Text></View>}
            {listMenuOptions.map((option) => (
              <MenuRow key={option.label} label={option.label} icon={option.icon} destructive={option.destructive} onPress={() => { closeListMenu(); option.onPress(); }} />
            ))}
            </ScrollView>
            <Edge />
          </View>
        </>
      )}
      theme={theme}>
      {namingList ? null : openPanel === 'filters' ? <>
        {filterDetail ? (
          <View style={s.section}><Group style={s.group}>
            {(filterDetail === 'categories' ? categoryOptions : PAYMENT_METHODS).map((value) => {
              const active = filters[filterDetail].includes(value);
              return <Row key={value} title={value} selected={active}
                onPress={() => { Haptics.selectionAsync().catch(() => {}); onChange({ ...filters, [filterDetail]: toggleValue(filters[filterDetail], value) }); }}
                right={<View style={s.checkSlot}>{active && <Ionicons name="checkmark" size={20} color={theme.accent} />}</View>}
                accessibilityRole="checkbox" accessibilityLabel={value} accessibilityState={{ checked: active }} />;
            })}
          </Group></View>
        ) : <>
          <View style={s.section}><Group style={s.group}>
            {([{ title: 'Tipo de lugar', field: 'categories', icon: 'location-outline' }, { title: 'Pago', field: 'payments', icon: 'card-outline' }] as const).map((group) => {
              const selected = filters[group.field];
              const summary = selected.length ? selected.join(' · ') : group.field === 'categories' ? 'Todos' : 'Cualquiera';
              const disabled = group.field === 'categories' && !categoryOptions.length;
              return <Row key={group.field} title={group.title} chevron disabled={disabled}
                lead={<Tile>{group.field === 'payments' ? <PaymentIcon method="Tarjeta" size={22} color={theme.textSecondary} /> : <PlaceIcon name={group.icon} size={22} color={theme.textSecondary} />}</Tile>}
                right={<Text style={s.disclosureValue}>{noWidow(summary)}</Text>}
                accessibilityRole="button" accessibilityLabel={group.title} accessibilityValue={{ text: summary }} accessibilityState={{ disabled }}
                onPress={() => { Haptics.selectionAsync().catch(() => {}); setFilterDetail(group.field); }} />;
            })}
            {/* Vegetariano: lugares con algún platillo vegetariano (lib/dish-diet.ts). */}
            <Row title="Vegetariano" lead={<IconTile icon="leaf-outline" />}
              right={<ToggleSwitch value={!!filters.vegetarian} accessibilityLabel="Vegetariano" onValueChange={(on) => { Haptics.selectionAsync().catch(() => {}); onChange({ ...filters, vegetarian: on }); }} />} />
          </Group></View>
          {additionalFilter && <View style={s.section}><Group style={s.group}>
            <Row title={additionalFilter.label} onPress={additionalFilter.onClear} right={<Ionicons name="close-circle" size={20} color={theme.textSecondary} />} accessibilityRole="button" accessibilityLabel={`Quitar filtro ${additionalFilter.label}`} />
          </Group></View>}
        </>}
      </> : movingLists ? <View style={s.section}><Group style={s.group}>
        {visibleCollections.filter((item) => !selectedListIds.includes(item.id)).map((item) => <Row key={item.id} title={collectionTitle(item)} strong sub={`${item.patioIds.length} ${item.patioIds.length === 1 ? 'lugar' : 'lugares'}`}
          lead={<CheckTile checked={item.id === moveDestinationId} />} lit={item.id === moveDestinationId} disabled={listActionBusy}
          accessibilityRole="radio" accessibilityState={{ checked: item.id === moveDestinationId, disabled: listActionBusy }} accessibilityLabel={`Destino ${collectionTitle(item)}`}
          onPress={() => { setMoveDestinationId(item.id); Haptics.selectionAsync().catch(() => {}); }} />)}
        {!visibleCollections.some((item) => !selectedListIds.includes(item.id)) && <View style={s.emptyLists}><Text style={s.emptyDetail}>{noWidow('Sin listas de destino')}</Text></View>}
      </Group></View> : <>
        <View style={s.section}><Group style={s.group}>
          {selectingLists ? <Row title="Seleccionar todas" disabled={deletingLists || listActionBusy}
            lead={<CheckTile checked={selectedListIds.length === collections.length ? true : selectedListIds.length ? 'mixed' : false} />}
            accessibilityRole="checkbox" accessibilityLabel="Seleccionar todas las listas" accessibilityState={{ checked: selectedListIds.length === collections.length ? true : selectedListIds.length ? 'mixed' : false, disabled: deletingLists || listActionBusy }}
            onPress={() => { Haptics.selectionAsync().catch(() => {}); setSelectedListIds(selectedListIds.length === collections.length ? [] : collections.map((item) => item.id)); }} />
          : <Row title="Todos los lugares" lead={<CheckTile checked={!listCount} />}
            accessibilityRole="checkbox" accessibilityState={{ checked: !listCount }} accessibilityLabel="Todos los lugares"
            onPress={() => { Haptics.selectionAsync().catch(() => {}); onChange({ ...filters, collectionIds: [] }); }} />}
          {visibleCollections.map((collection) => {
            const active = selectingLists ? selectedListIds.includes(collection.id) : filters.collectionIds.includes(collection.id);
            return <LibraryListRow key={collection.id} title={collectionTitle(collection)} count={collection.patioIds.length} checked={active} pinned={collection.pinned} disabled={deletingLists || listActionBusy}
              onPress={() => { Haptics.selectionAsync().catch(() => {}); if (selectingLists) setSelectedListIds((current) => toggleValue(current, collection.id)); else onChange({ ...filters, collectionIds: toggleValue(filters.collectionIds, collection.id) }); }}
              onLongPress={() => { if (!selectingLists) { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {}); openListActions(collection); } }}
              onRemove={selectingLists ? undefined : () => removeCollection(collection)}
              moreRef={(el) => { moreRefs.current.set(collection.id, el); }} onMore={selectingLists ? undefined : () => openListActions(collection)} />;
          })}
        </Group></View>
        {/* Las de otras personas filtran igual que las tuyas (25 dic 2026); al deslizar, «Ver lista»
            y «Quitar». Al organizar las tuyas no estorban. */}
        {!selectingLists && <SavedListsGroup
          style={s.group}
          checkedIds={filters.collectionIds}
          disabled={deletingLists || listActionBusy}
          onToggle={(list) => {
            Haptics.selectionAsync().catch(() => {});
            const id = savedListFilterId(list.id);
            const on = !filters.collectionIds.includes(id);
            if (on) void savedListPlaces(list).catch(() => {});
            onChange({ ...filters, collectionIds: toggleValue(filters.collectionIds, id) });
          }}
          onRemove={(list) => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
            const id = savedListFilterId(list.id);
            const current = latestFilters.current;
            if (current.collectionIds.includes(id)) onChange({ ...current, collectionIds: current.collectionIds.filter((item) => item !== id) });
            void setListSaved(list, false).catch(() => {});
          }}
          onOpen={(list) => { openAfterClose.current = { pathname: '/coleccion-publica/[id]', params: { id: list.ref } }; setOpenPanel(null); }}
          empty={!collections.length ? <View style={s.emptyLists}><Ionicons name="list-outline" size={32} color={theme.textSecondary} /><Text style={s.emptyTitle}>{noWidow('Sin listas')}</Text></View> : null} />}

      </>}

    </LibrarySheet>

    {/* Panel de horario: tarjeta centrada, sin envolver la edición en otro
        sheet inferior — ley de CLAUDE.md "Horas en iOS usan picker
        compacto anclado". La hora usa <DateTimePicker display="spinner">:
        el wheel nativo real de Apple, embebido aquí mismo (no un popover
        aparte — se probaron un odómetro propio y el modo "compact", pero
        Alejandro prefirió el nativo inline, 2026-09-16). Cada cambio solo
        mueve el borrador local, nunca filters.openAt directo (eso repintaba
        el chip con cada tick y "bailaba" la fila — bug real 2026-09-16); se
        confirma una sola vez al cerrar. Entrada/salida con el mismo resorte
        de ActionSheet y háptico simétrico al abrir/cerrar. */}
    {openPickerRendered && (
      <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={closeOpenPicker}>
        <View style={s.pickerOverlay} accessibilityViewIsModal onAccessibilityEscape={closeOpenPicker}>
          <Pressable accessibilityRole="button" accessibilityLabel="Cerrar selector de horario" style={StyleSheet.absoluteFillObject} onPress={closeOpenPicker} />
          <Animated.View style={[s.pickerSurface, { opacity: openPickerOpacity, transform: [{ scale: openPickerScale }] }]}>
            <BlurView intensity={theme.isDark ? 30 : 40} tint={theme.isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFillObject} />
            <Text style={s.pickerTitle}>Abierto</Text>
            <View style={s.pickerDayRow}>
              {openPickerDias.map((dia) => {
                const active = effectivePickerDia === dia;
                const esHoy = dia === hoyDia;
                return <TouchableOpacity activeOpacity={0.85} key={dia} hitSlop={4} onPress={() => { Haptics.selectionAsync().catch(() => {}); setOpenPickerDia(dia); }}
                  style={[s.pickerDayChip, active && { backgroundColor: theme.accent, borderColor: theme.accent }]}
                  accessibilityRole="button" accessibilityLabel={`${DIA_CORTO[dia]}${esHoy ? ', hoy' : ''}`} accessibilityState={{ selected: active }}>
                  <Text style={[s.pickerDayChipText, { color: active ? '#FFFFFF' : theme.text }]}>{DIA_CORTO[dia]}</Text>
                  {/* Punto bajo "hoy" — referencia fija aunque no sea el día
                      seleccionado, mismo lenguaje que el calendario de Apple. */}
                  <View style={[s.pickerDayDot, { backgroundColor: esHoy ? (active ? '#FFFFFF' : theme.accent) : 'transparent' }]} />
                </TouchableOpacity>;
              })}
            </View>
            <DateTimePicker
              accessibilityLabel="Hora"
              value={openPickerDate}
              mode="time"
              display="spinner"
              minuteInterval={15}
              locale="es-MX"
              themeVariant={theme.isDark ? 'dark' : 'light'}
              accentColor={theme.accent}
              style={s.pickerScrubber}
              onChange={(_, next) => { if (next) setOpenPickerDraftMin(next.getHours() * 60 + next.getMinutes()); }}
            />
            <Edge radius={Radius.sheet} />
          </Animated.View>
        </View>
      </Modal>
    )}


  </View>;
}
