import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { createRef, useEffect, useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Linking, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionBar } from '@/components/action-bar';
import { Button } from '@/components/button';
import { Chip } from '@/components/choice';
import { ActionSheet, type ActionSheetOption } from '@/components/action-sheet';
import { GlassIcon } from '@/components/glass-icon';
import { LinearGradient } from 'expo-linear-gradient';
import { Group, GroupLabel, IconTile, Row, Tile } from '@/components/group';
import { PlaceRow, usePlaceActions } from '@/components/place-list';
import { SheetSafeArea } from '@/components/sheet-safe-area';
import { useScrollEdges } from '@/lib/use-scroll-edges';
import { fetchFonditaById, fetchPublicFonditas, getPatioById, type Patio } from '@/lib/patios';
import { patioCardPrice } from '@/lib/patio-card-info';
import { getRatedPatioIds, MAX_REVIEW_PHOTOS, savePatioRating } from '@/lib/ratings';
import { pickPhotos, PlacePhotoPermissionError, type PlacePhotoSource } from '@/lib/place-photo';
import { similarPlaces } from '@/lib/recommendations';
import { writeErrorMessage } from '@/lib/content-safety';
import { loadReviewDraft, saveReviewDraft } from '@/lib/review-draft';
import { reviewTags } from '@/lib/review-tags';
import { SPEND_OPTIONS, type SpendBucket } from '@/lib/spend';
import { Layout, type Theme, Type, useTheme } from '@/lib/theme';
import { supabase } from '@/lib/supabase';
import { offerVisitsOnce } from '@/lib/visits-offer';
import { afterReviewPublished } from '@/lib/store-review';
import { noWidow } from '@/lib/typography';
import { TEXT_LIMITS } from '@/lib/text-limits';
import { track } from '@/lib/analytics';

// Espacio arriba del título para la «‹» que flota: 8 + 40 del botón + 16 de aire.
const TOP_CLEARANCE = 64;

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Layout.navSide, height: Layout.nav },
    navBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
    navHint: { fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.textSecondary },

    // El botón vive en su propia barra abajo: nada del contenido queda debajo de él.
    viewport: { flex: 1 },
    statusFade: { position: 'absolute', left: 0, right: 0, top: 0 },
    floatingBack: { position: 'absolute', left: 14 },
    content: { paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: 24 },
    title: { ...Type.title, color: t.text, marginBottom: 4 },
    subtitle: { fontSize: 13, lineHeight: 18, fontWeight: '400', color: t.textSecondary, marginBottom: 24 },

    // Como calificar en iOS (App Store): solo las estrellas, sin cajas; se
    // llenan al instante, sin rebote. Cada una con su área de 48 para el dedo.
    starsRow: { flexDirection: 'row', gap: 4, marginBottom: 24, marginLeft: -8 },
    star: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },

    sectionLabel: { ...Type.label, color: t.textSecondary, marginBottom: 8 },
    tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 24 },

    noteCard: { marginBottom: 16 },
    noteInput: { fontSize: 15, lineHeight: 20, color: t.text, minHeight: 64, padding: 0, textAlignVertical: 'top' },

    // Las fotos elegidas: una caja, una fila por foto (foto, su platillo).
    photos: { marginBottom: 8 },

    // Confirmación (vacío homologado: ícono de 32 en caja de 68).
    doneContent: { paddingHorizontal: Layout.screen, paddingTop: 48 },
    doneHead: { alignItems: 'center', marginBottom: 32 },
    doneIcon: { width: 68, height: 68, borderRadius: 17, borderCurve: 'continuous', backgroundColor: t.accentSoft, alignItems: 'center', justifyContent: 'center' },
    doneTitle: { ...Type.section, color: t.text, marginTop: 16, textAlign: 'center' },
    doneBody: { maxWidth: 310, marginTop: 8, fontSize: 15, lineHeight: 20, fontWeight: '400', color: t.textSecondary, textAlign: 'center' },
  });
}

// Se abre como hoja encima de la ficha: su área segura es la de la hoja.
export default function ResenaScreen() {
  return <SheetSafeArea><ResenaContent /></SheetSafeArea>;
}

function ResenaContent() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const { id, stars: starsParam } = useLocalSearchParams<{ id?: string; stars?: string }>();
  const cleanId = Array.isArray(id) ? id[0] : id;
  const initialStars = Number(Array.isArray(starsParam) ? starsParam[0] : starsParam) || 0;

  const [patio, setPatio] = useState<Patio | null>(null);
  const [stars, setStars] = useState(initialStars);
  const [selected, setSelected] = useState<string[]>([]);
  const [note, setNote] = useState('');
  // Cuánto gastó por persona (5 dic 2026): opcional, de un toque; tocarlo otra vez lo quita.
  const [spend, setSpend] = useState<SpendBucket | null>(null);
  // Fotos de la visita (2026-11-21, Jev: varias por visita; hasta 5). Cada una
  // dice, si quieres, de qué platillo es: así sale en ese platillo del menú.
  const [photos, setPhotos] = useState<{ uri: string; dish?: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const edges = useScrollEdges();
  // Después de publicar: «Parecidos cerca» para seguir buscando lugares.
  const [similar, setSimilar] = useState<Patio[] | null>(null);
  const similarActions = usePlaceActions();


  useEffect(() => {
    if (!cleanId) return;
    const mock = getPatioById(cleanId);
    if (mock) { setPatio(mock); return; }
    fetchFonditaById(cleanId).then((found) => { if (found) setPatio(found); });
  }, [cleanId]);

  // Lo escrito se guarda en el teléfono, por lugar, y vuelve al reabrir; publicarlo lo borra.
  // Nada se guarda antes de leer lo que había, para no pisarlo.
  const [draftRead, setDraftRead] = useState(false);
  const draftDone = useRef(false);
  useEffect(() => {
    if (!cleanId) return;
    let active = true;
    loadReviewDraft(cleanId)
      .then((draft) => {
        if (!active || !draft) return;
        // Lo que ya tocaste (o las estrellas con que entraste) manda.
        const kept = initialStars || draft.stars;
        setStars((current) => current || kept);
        if ((draft.stars <= 3) === (kept <= 3)) setSelected((current) => (current.length ? current : draft.selected));
        setNote((current) => current || draft.note);
        setSpend((current) => current ?? draft.spend);
        setPhotos((current) => (current.length ? current : draft.photos));
      })
      .catch(() => {})
      .finally(() => { if (active) setDraftRead(true); });
    return () => { active = false; };
  }, [cleanId, initialStars]);
  useEffect(() => {
    if (!cleanId || !draftRead || draftDone.current) return;
    const written = stars > 0 || selected.length > 0 || !!note.trim() || photos.length > 0 || spend !== null;
    saveReviewDraft(cleanId, written ? { stars, selected, note, spend, photos } : null).catch(() => {});
  }, [cleanId, draftRead, stars, selected, note, spend, photos]);

  const { label: tagLabel, tags: TAGS } = reviewTags(patio?.categories ?? [], stars);

  const pressStar = (n: number) => {
    // Cruzar de «destacó» a «faltó» cambia las etiquetas: lo elegido ya no aplica.
    if ((n <= 3) !== (stars <= 3)) setSelected([]);
    setStars(n);
    Haptics.selectionAsync().catch(() => {});
  };

  const toggleTag = (t: string) => {
    setSelected((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const left = MAX_REVIEW_PHOTOS - photos.length;
  const dirty = stars > 0 || selected.length > 0 || !!note.trim() || photos.length > 0 || spend !== null;
  const choosePhoto = async (source: PlacePhotoSource) => {
    try {
      const assets = await pickPhotos(source, left);
      if (assets.length) setPhotos((current) => [...current, ...assets.filter((asset) => !current.some((photo) => photo.uri === asset.uri)).map((asset) => ({ uri: asset.uri }))].slice(0, MAX_REVIEW_PHOTOS));
    } catch (error) {
      if (error instanceof PlacePhotoPermissionError) {
        Alert.alert(
          noWidow(source === 'camera' ? 'Patio no tiene acceso a la cámara' : 'Patio no tiene acceso a tus fotos'),
          noWidow('Puedes darle permiso en Ajustes.'),
          [{ text: 'Ahora no', style: 'cancel' }, { text: 'Abrir Ajustes', onPress: () => { Linking.openSettings().catch(() => {}); } }],
        );
      } else {
        Alert.alert(noWidow('No pudimos abrir la foto'), noWidow('Inténtalo otra vez.'));
      }
    }
  };
  const dishOptions = [...new Set([...(patio?.menu ?? []), ...(patio?.carta ?? [])].flatMap((section) => section.items.map((item) => item.name)))].slice(0, 24);

  // Menús anclados de Patio (los mismos de la foto de un platillo en el
  // editor): «Agregar foto» abre Tomar foto / Elegir de Fotos; cada foto abre
  // sus platillos (el elegido con palomita; tocarlo otra vez lo quita) y
  // «Quitar foto».
  const addRef = useRef<View>(null);
  const itemRefs = useRef(Array.from({ length: MAX_REVIEW_PHOTOS }, () => createRef<View>())).current;
  const [menuFor, setMenuFor] = useState<'add' | number | null>(null);
  const setDish = (index: number, dish: string | undefined) => setPhotos((current) => current.map((photo, at) => (at === index ? { ...photo, dish } : photo)));
  const menuOptions: ActionSheetOption[] = menuFor === 'add'
    ? [
      { label: 'Tomar foto', icon: 'camera-outline', afterDismiss: true, onPress: () => { void choosePhoto('camera'); } },
      { label: left > 1 ? `Elegir de Fotos (hasta ${left})` : 'Elegir de Fotos', icon: 'images-outline', afterDismiss: true, onPress: () => { void choosePhoto('library'); } },
    ]
    : menuFor === null ? [] : [
      ...dishOptions.map((name): ActionSheetOption => {
        const on = photos[menuFor]?.dish === name;
        return { label: name, icon: 'restaurant-outline', selected: on, onPress: () => setDish(menuFor, on ? undefined : name) };
      }),
      { label: 'Quitar foto', icon: 'trash-outline', destructive: true, onPress: () => setPhotos((current) => current.filter((_, at) => at !== menuFor)) },
    ];

  const subtitle = (() => {
    const dishes = patio?.menu?.[0]?.items?.slice(0, 2).map((it) => it.name).join(' · ');
    const price = patio ? patioCardPrice(patio) : null;
    return [dishes, price && price.source !== 'missing' ? price.label : null].filter(Boolean).join(' · ');
  })();

  // Con `ref`: el segundo toque llega antes de que `saving` se pinte.
  const publishing = useRef(false);
  const submit = async () => {
    if (!cleanId || stars === 0 || publishing.current) return;
    publishing.current = true;
    const { data } = await supabase.auth.getSession();
    if (!data.session?.user.user_metadata?.profile_complete) {
      publishing.current = false;
      router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/resena/${cleanId}` } });
      return;
    }
    setSaving(true);
    try {
      await savePatioRating(cleanId, { stars, reasons: selected, note, photos, ...(spend ? { spend } : {}) });
      draftDone.current = true;
      saveReviewDraft(cleanId, null).catch(() => {});
      track('review_published', { negocio_id: cleanId, stars, photos: photos.length, note: !!note?.trim() });
      // La primera reseña: ofrecer «Tus visitas» (al salir te preguntamos; cuenta en «Qué tan lleno»).
      void offerVisitsOnce();
      // Desde la segunda y contento (4 o 5 estrellas): calificar Patio en la tienda, una vez
      // (lib/store-review.ts).
      void afterReviewPublished(stars).catch(() => {});
      const suggestions = patio
        ? await Promise.all([fetchPublicFonditas(), getRatedPatioIds()])
          .then(([all, rated]) => similarPlaces(patio, all, rated))
          .catch(() => [] as Patio[])
        : [];
      // Siempre se dice que salió, como Uber («Gracias por tus comentarios»): sin parecidos
      // (o sin red) es la misma confirmación sin el grupo; antes regresaba sin decir nada.
      setSimilar(suggestions);
    } catch (error) {
      const code = (error as { code?: unknown })?.code;
      if (code === '23505' || (error instanceof Error && error.message === 'REVIEW_ALREADY_PUBLISHED_TODAY')) {
        Alert.alert(noWidow('Ya reseñaste este lugar hoy'), noWidow('Mañana puedes publicar otra.'));
        return;
      }
      Alert.alert(noWidow('No pudimos publicar tu reseña'), noWidow(error instanceof Error && error.message === 'REVIEW_PHOTO_UPLOAD_FAILED'
        ? (photos.length > 1 ? 'No pudimos subir las fotos. Revisa tu conexión o quítalas y publica sin ellas.' : 'No pudimos subir la foto. Revisa tu conexión o quítala y publica sin ella.')
        : writeErrorMessage(error, 'Revisa tu conexión e inténtalo otra vez.')));
    } finally {
      publishing.current = false;
      setSaving(false);
    }
  };

  if (similar) {
    // Confirmación con el lugar al centro y, abajo, lugares parecidos: la
    // reseña también lleva a conocer otros (búsqueda por parecido).
    return (
      <View style={[s.root, { paddingTop: insets.top + 8 }]}>
        <Stack.Screen options={{ headerShown: false }} />
        <ScrollView style={s.viewport} contentContainerStyle={[s.doneContent, { paddingBottom: 24 }]} showsVerticalScrollIndicator={false}>
          <View style={s.doneHead}>
            <View style={s.doneIcon}><Ionicons name="checkmark" size={32} color={theme.accent} /></View>
            <Text style={s.doneTitle} accessibilityRole="header" allowFontScaling={true}>{noWidow('Reseña publicada')}</Text>
            <Text style={s.doneBody} allowFontScaling={true}>{noWidow(`Le llega a ${patio?.name ?? 'el lugar'} y ayuda a quien busca dónde comer.`)}</Text>
          </View>
          {similar.length > 0 && <>
            <GroupLabel>Parecidos cerca</GroupLabel>
            <Group>
              {similar.map((place) => (
                <PlaceRow key={place.id} patio={place} actions={similarActions} onPress={() => router.replace({ pathname: '/patio/[id]', params: { id: place.id } })} />
              ))}
            </Group>
          </>}
        </ScrollView>
        <ActionBar>
          <Button label="Listo" onPress={() => router.back()} />
        </ActionBar>
        {similarActions.element}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={s.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {/* Con algo escrito, deslizar no cierra la pantalla: se sale con «‹» (nada se pierde por accidente). */}
      <Stack.Screen options={{ headerShown: false, gestureEnabled: !dirty }} />

      {/* Pantalla completa, sin barra arriba: el título es parte de lo que se
          desplaza y «‹» flota en vidrio encima (como en la ficha). Al subir o
          rebotar, nada corta el texto. */}
      <View style={s.viewport}>
      <ScrollView
        contentContainerStyle={[s.content, { paddingTop: insets.top + TOP_CLEARANCE }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        onLayout={edges.onLayout}
        onContentSizeChange={edges.onContentSizeChange}
        onScroll={edges.onScroll}
        scrollEventThrottle={16}>
        <Text style={s.title} accessibilityRole="header" allowFontScaling={true}>{noWidow(`¿Cómo estuvo ${patio?.name ?? 'tu visita'}?`)}</Text>
        {!!subtitle && <Text style={s.subtitle} allowFontScaling={true}>{subtitle}</Text>}

        <View style={s.starsRow}>
          {[1, 2, 3, 4, 5].map((n) => {
            const active = n <= stars;
            return (
              <TouchableOpacity key={n} activeOpacity={0.7} onPress={() => pressStar(n)} accessibilityRole="button" accessibilityLabel={`${n} ${n === 1 ? 'estrella' : 'estrellas'}`} accessibilityState={{ selected: n === stars }}>
                <View style={s.star}>
                  <Ionicons name={active ? 'star' : 'star-outline'} size={32} color={active ? theme.accent : theme.textMute} />
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={s.sectionLabel} allowFontScaling={true}>{noWidow(tagLabel)}</Text>
        <View style={s.tagsWrap}>
          {TAGS.map((tag) => <Chip key={tag} label={tag} role="checkbox" selected={selected.includes(tag)} onPress={() => toggleTag(tag)} />)}
        </View>

        <Text style={s.sectionLabel} allowFontScaling={true}>{noWidow('¿Cuánto gastaste por persona? (opcional)')}</Text>
        <View style={s.tagsWrap} accessibilityRole="radiogroup">
          {SPEND_OPTIONS.map((option) => (
            <Chip
              key={option.value}
              label={option.label}
              role="radio"
              selected={spend === option.value}
              onPress={() => setSpend((current) => (current === option.value ? null : option.value))}
              accessibilityLabel={`${option.spoken} por persona`}
            />
          ))}
        </View>

        <Group padded style={s.noteCard}>
          <TextInput
            style={s.noteInput}
            value={note}
            onChangeText={(value) => setNote(value.slice(0, TEXT_LIMITS.reviewNote))}
            placeholder={noWidow('¿Qué tal estuvo? Cuéntale a quien anda buscando…')}
            placeholderTextColor={theme.textSecondary}
            accessibilityLabel="Comentario de la reseña"
            multiline
            selectionColor={theme.accent}
            allowFontScaling={true}
          />
        </Group>

        {photos.length > 0 && (
          <Group style={s.photos}>
            {photos.map((photo, index) => (
              <Row
                key={photo.uri}
                rowRef={itemRefs[index]}
                lead={<Tile><Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} /></Tile>}
                title={photo.dish ?? (dishOptions.length ? '¿De qué platillo es? (opcional)' : 'Foto de tu visita')}
                strong={!!photo.dish}
                color={photo.dish ? undefined : theme.textSecondary}
                chevron
                onPress={() => setMenuFor(index)}
                accessibilityLabel={photo.dish ? `Foto ${index + 1}, ${photo.dish}` : `Foto ${index + 1}, sin platillo`}
                accessibilityHint={dishOptions.length ? 'Elige de qué platillo es o quítala' : 'Quítala'}
              />
            ))}
          </Group>
        )}
        {left > 0 && (
          <View ref={addRef} collapsable={false}>
            <Group>
              <Row
                lead={<IconTile icon="camera-outline" color={theme.accent} />}
                title={photos.length ? 'Agregar otra foto' : 'Fotos opcionales'}
                sub={photos.length ? `Quedan ${left}` : `Hasta ${MAX_REVIEW_PHOTOS}, le ayudan a quien busca`}
                onPress={() => setMenuFor('add')}
                accessibilityLabel={photos.length ? `Agregar otra foto, quedan ${left}` : 'Agregar fotos opcionales a la reseña'}
              />
            </Group>
          </View>
        )}
      </ScrollView>
      {/* Ya desplazado, detrás de la hora y la batería el contenido se desvanece
          (el efecto de borde de iOS), para que se lean; en reposo no hay nada. */}
      {edges.top && (
        <LinearGradient pointerEvents="none" colors={[theme.bg, `${theme.bg}00`]} style={[s.statusFade, { height: insets.top + 16 }]} />
      )}
      <View style={[s.floatingBack, { top: insets.top + 8 }]}>
        {/* Sube desde abajo, como Comentarios: se cierra con ✕ (revisión general, 25 dic 2026). */}
        <GlassIcon name="close" label="Cerrar" onPress={() => router.back()} />
      </View>
      </View>

      <ActionBar>
        <Button label={stars === 0 ? 'Elige las estrellas' : 'Publicar reseña'} busy={saving} disabled={stars === 0} onPress={submit} accessibilityLabel={saving ? 'Publicando reseña' : stars === 0 ? 'Elige las estrellas' : 'Publicar reseña'} />
      </ActionBar>
      <ActionSheet
        visible={menuFor !== null}
        anchorRef={menuFor === 'add' || menuFor === null ? addRef : itemRefs[menuFor]}
        title={menuFor === 'add' ? 'Fotos de tu visita' : dishOptions.length ? '¿De qué platillo es?' : undefined}
        onDismiss={() => setMenuFor(null)}
        options={menuOptions}
      />
    </KeyboardAvoidingView>
  );
}
