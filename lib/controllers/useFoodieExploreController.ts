import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Keyboard, Share, type TextInput } from 'react-native';
import type { Region } from 'react-native-maps';

import { noWidow } from '@/lib/typography';
import { fetchAiSearchIntent, type AiSearchOrder } from '@/lib/aiSearch';
import { isFlagOn } from '@/lib/flags';
import { localReviewTerms, searchReviews, type ReviewHit } from '@/lib/review-search';
import { getFavoritePatioIds, peekFavoritePatioIds, toggleFavoritePatio } from '@/lib/favorites';
import { offerLunchReminderOnce } from '@/lib/first-save-offer';
import { estaAbiertoAhora } from '@/lib/horario';
import { searchLiveMenus } from '@/lib/menu';
import { fetchPublicFonditas, knownPublicPlaces, type Patio, type PatioDishMatch } from '@/lib/patios';
import { getFonditaId } from '@/lib/menu-store';
import { rememberVisitPlaces } from '@/lib/visits';
import { getSavedMapCategories, peekSavedMapCategories, setSavedMapCategories } from '@/lib/saved-map-filters';
import { distanceKm } from '@/lib/geo';
import { inRegion, placeAreas, placeWhere, searchOrigin } from '@/lib/place-map';
import type { PersonOnMap } from '@/lib/person-places';
import type { Coordinates } from '@/lib/puntos';
import { useKnownLocation } from '@/lib/use-known-location';
import { setAnalyticsZone, track } from '@/lib/analytics';

type FoodieSheetMode = 'nearby' | 'saved' | null;

function normalizeIntent(text: string) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function interpretAiQuery(text: string) {
  const value = normalizeIntent(text);
  const terms = new Set<string>();
  const signals: string[] = [];
  if (/cald|sopa|consome|liquid|calient/.test(value)) {
    ['caldo', 'pozole', 'consomé', 'birria', 'pancita', 'sopa'].forEach((term) => terms.add(term));
    signals.push('algo caldoso');
  }
  if (/mexican|sazon|caser|tradicional/.test(value)) {
    ['mole', 'pozole', 'birria', 'enchiladas', 'chile relleno'].forEach((term) => terms.add(term));
    signals.push('sazón mexicano');
  }
  if (/barat|econom|menos de/.test(value)) signals.push('precio accesible');
  const openNow = /abiert|ahora/.test(value);
  if (openNow) signals.push('abierto ahora');
  // Lo que se le pide al lugar y no al platillo (16 dic 2026): las palabras de las reseñas,
  // el orden y «de mis favoritos». Sin red, con estas reglas; con la IA, con lo que entienda.
  const reviews = localReviewTerms(value);
  const order: AiSearchOrder = /mejor|recomend|calificad/.test(value) ? 'mejor' : /mas cerca|cercan/.test(value) ? 'cerca' : 'relevancia';
  const savedOnly = /favorit|guardad|que sigo/.test(value);
  if (!terms.size && !reviews.length) {
    value.split(/\s+/).filter((word) => word.length > 3 && !['quiero', 'tengo', 'antoja', 'algo', 'comer', 'busco', 'cerca', 'donde', 'mejor', 'lugar', 'lugares', 'favoritos', 'guardados'].includes(word)).forEach((word) => terms.add(word));
  }
  return { terms: [...terms].slice(0, 8), signals, openNow, reviews, order, savedOnly };
}

// Un lugar que entra a los resultados por sí mismo y no por un platillo: su fila de siempre.
function placeMatch(patio: Patio, score: number): PatioDishMatch {
  return { patio, section: 'LUGAR', item: { name: patio.name, description: patio.categories[0] ?? 'Fondita', price: patio.price }, score };
}

export const FOODIE_INITIAL_REGION: Region = {
  latitude: 19.4429,
  longitude: -99.2044,
  latitudeDelta: 0.012,
  longitudeDelta: 0.012,
};

export function useFoodieExploreController() {
  // selectedId: which pin is highlighted. showHeader: user explicitly tapped a pin/row.
  // These two are always moved together via selectPatio/deselect.
  // Los lugares que ya se sabían salen de una vez (23 dic 2026; ver `knownPublicPlaces`).
  const [allPatios, setAllPatios] = useState<Patio[]>(() => knownPublicPlaces() ?? []);
  const [initialLoading, setInitialLoading] = useState(() => !knownPublicPlaces());
  // La última petición de lugares falló (28 dic 2026): solo se dice si no hay ninguno que enseñar.
  const [loadFailed, setLoadFailed] = useState(false);
  const [placesRetrying, setPlacesRetrying] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showHeader, setShowHeader] = useState(false);
  const [savedIds, setSavedIds] = useState<string[]>(() => peekFavoritePatioIds() ?? []);
  // «De mis favoritos» filtra con los que sigues en ese momento, sin volver a buscar al seguir uno.
  const savedIdsRef = useRef<string[]>([]);
  useEffect(() => { savedIdsRef.current = savedIds; }, [savedIds]);
  const [activeSavedCategories, setActiveSavedCategories] = useState<string[]>(() => peekSavedMapCategories() ?? []);
  const [sheetMode, setSheetMode] = useState<FoodieSheetMode>(null);
  const [searchActive, setSearchActive] = useState(false);
  // El teclado sale solo cuando la persona toca el buscador; cuando la app busca por ella (la
  // tiendita de una ficha, una sugerencia), el buscador se ve con lo buscado y sin teclado.
  const [searchAutoFocus, setSearchAutoFocus] = useState(true);
  // Sin botón desde el 23 dic 2026 (Parco): la búsqueda con IA vuelve con un agente que conteste,
  // pregunte y converse, después del lanzamiento. El motor se queda aquí, apagado.
  const [aiMode, setAiMode] = useState(false);
  const [query, setQuery] = useState('');
  // `query` es lo que se ve en el campo de texto, vivo con cada tecla.
  // `submittedQuery` es lo que de verdad dispara resultados, mapa y sheet —
  // solo cambia al presionar el botón de buscar del teclado (o el X, para
  // limpiar). Apple Maps y Google Maps separan igual "escribir" de
  // "buscar": mientras escribes solo hay sugerencias vivas (o, como aquí,
  // nada todavía) — el mapa no se mueve, no aparecen pines ni card hasta
  // que se confirma la búsqueda. Antes ambos eran el mismo estado y cada
  // tecla ya movía el mapa y mostraba resultados.
  const [submittedQuery, setSubmittedQuery] = useState('');
  // Los lugares de alguien, desde su perfil (24 dic 2026; `lib/person-places.ts`): va dentro del
  // buscador y filtra todo lo demás, como un token de Apple. Sin texto, todos sus lugares.
  const [person, setPerson] = useState<PersonOnMap | null>(null);
  // El giro de su aro («Fonditas»), como un segundo token junto a la persona (Parco, 25 dic 2026,
  // opción B de docs/design/sus-lugares-token-2026-12-25.png): filtra sus lugares sin tocar tus
  // Filtros. Quitarlo deja todos sus lugares; quitar a la persona quita los dos.
  const [personGiro, setPersonGiro] = useState<string | null>(null);
  const [visibleRegion, setVisibleRegion] = useState<Region>(FOODIE_INITIAL_REGION);
  const [here] = useKnownLocation();
  // La zona del mapa, redondeada a unos 5 km, acompaña lo que se registra.
  useEffect(() => { setAnalyticsZone(visibleRegion); }, [visibleRegion]);
  // Desde dónde se ordenan los resultados y se escoge la sucursal de cada uno: desde ti o, si
  // moviste el mapa a otra zona, desde el centro de esa zona (13 dic 2026).
  // Se fija UNA VEZ por búsqueda, al confirmarla — no con el centro en vivo. Antes ordenaba
  // por `visibleRegion` directo: al tocar un resultado, la cámara se movía
  // para encuadrarlo, eso cambiaba `visibleRegion`, y la lista se
  // reacomodaba sola bajo el dedo (el resultado que acabas de tocar podía
  // saltar de posición). Ni Apple ni Google reordenan la lista mientras la
  // exploras — solo al buscar de nuevo.
  const [searchFrom, setSearchFrom] = useState<Coordinates>(FOODIE_INITIAL_REGION);
  const movedMap = useRef(false);
  const markMapMoved = useCallback((moved: boolean) => { movedMap.current = moved; }, []);
  useEffect(() => {
    if (submittedQuery.trim() || person) setSearchFrom(searchOrigin(here, visibleRegion, movedMap.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submittedQuery, person]);
  const [liveResults, setLiveResults] = useState<PatioDishMatch[]>([]);
  const [searchRunning, setSearchRunning] = useState(false);
  // La búsqueda que ya contestó. Lo pedido espera desde el primer cuadro, antes de que su
  // efecto corra: así nunca se ve «Sin resultados» ni se encuadra lo de antes mientras llega
  // (QA de Parco, 22 dic 2026).
  const [answeredQuery, setAnsweredQuery] = useState('');
  const searchUnanswered = submittedQuery.trim().length > 0 && answeredQuery !== submittedQuery;
  const searchPending = searchRunning || searchUnanswered;
  const [aiNote, setAiNote] = useState('');
  // «El mejor lugar de la Portales»: con la IA, el orden lo pide la persona (16 dic 2026).
  const [aiOrder, setAiOrder] = useState<AiSearchOrder>('relevancia');
  const searchInputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (!submittedQuery.trim()) {
      setLiveResults([]);
      setSearchRunning(false);
      setAnsweredQuery('');
      setAiNote('');
      setAiOrder('relevancia');
      return;
    }

    let cancelled = false;
    setSearchRunning(true);
    // Ya no hace falta un debounce de 300ms — antes existía para no
    // recalcular en cada tecla; ahora esto solo corre una vez, al
    // confirmar la búsqueda.
    (async () => {
      // Primero la heurística local (instantánea, siempre disponible). En
      // modo IA se intenta reemplazarla con la interpretación real de Claude
      // (supabase/functions/search-intent) — expande vocabulario culinario de
      // verdad en vez de las 3 reglas fijas de abajo. Si la llamada falla o
      // tarda (sin red, función caída), la búsqueda sigue con la heurística
      // local en vez de quedarse sin resultados.
      const localIntent = interpretAiQuery(submittedQuery);
      let terms = aiMode && (localIntent.terms.length || localIntent.reviews.length) ? localIntent.terms : [submittedQuery.trim()];
      let openNow = localIntent.openNow;
      let reviewTerms = aiMode ? localIntent.reviews : [];
      let zone = '';
      let order: AiSearchOrder = aiMode ? localIntent.order : 'relevancia';
      let savedOnly = aiMode && localIntent.savedOnly;
      let note = '';
      if (aiMode) {
        const aiIntent = await fetchAiSearchIntent(submittedQuery);
        if (cancelled) return;
        if (aiIntent && (aiIntent.terminos.length || aiIntent.resenas.length || aiIntent.zona || aiIntent.soloGuardados || aiIntent.orden !== 'relevancia')) {
          terms = aiIntent.terminos;
          reviewTerms = aiIntent.resenas;
          zone = aiIntent.zona;
          order = aiIntent.orden;
          savedOnly = aiIntent.soloGuardados;
          openNow = aiIntent.abiertoAhora;
          note = aiIntent.nota;
        }
      }
      const [groups, reviewHits] = await Promise.all([
        Promise.all(terms.map((term) => searchLiveMenus(term, allPatios))),
        // Lo que dicen las reseñas, solo con la IA (lib/review-search.ts).
        aiMode && reviewTerms.length && isFlagOn('busqueda_en_resenas') ? searchReviews(reviewTerms) : Promise.resolve(new Map<string, ReviewHit>()),
      ]);
      if (!cancelled) {
        const merged = new Map<string, PatioDishMatch>();
        const wantedZone = normalizeIntent(zone).trim();
        const keep = (patio: Patio) => !(aiMode && openNow && (!patio.weeklyHours || !estaAbiertoAhora(patio.weeklyHours)))
          && (!wantedZone || normalizeIntent(placeAreas(patio)).includes(wantedZone))
          && (!savedOnly || savedIdsRef.current.includes(patio.id));
        groups.flat().forEach((result) => {
          if (!keep(result.patio)) return;
          const key = `${result.patio.id}-${result.section}-${result.item.name}`;
          const previous = merged.get(key);
          if (!previous || result.score > previous.score) merged.set(key, result);
        });
        // Un lugar que sus reseñas describen así entra con su fila de siempre; sin platillo
        // pedido («el mejor lugar de la Portales»), todos los de la zona o los que sigues.
        const byId = new Map(allPatios.map((patio) => [patio.id, patio]));
        reviewHits.forEach((hit) => {
          const patio = byId.get(hit.negocioId);
          if (!patio || !keep(patio) || merged.has(`${patio.id}-LUGAR-${patio.name}`)) return;
          merged.set(`${patio.id}-LUGAR-${patio.name}`, placeMatch(patio, 70 + Math.min(9, hit.matches)));
        });
        if (aiMode && !terms.length && !reviewTerms.length && (wantedZone || savedOnly || order !== 'relevancia')) {
          allPatios.filter(keep).forEach((patio) => merged.set(`${patio.id}-LUGAR-${patio.name}`, placeMatch(patio, 60)));
        }
        setLiveResults([...merged.values()]);
        // Qué se busca, cuándo y en qué zona (lib/analytics): la materia de las
        // recomendaciones al negocio («buscaron mole los viernes cerca de ti»).
        const found = [...merged.values()];
        track('search', {
          q: submittedQuery.trim().toLowerCase().slice(0, 60),
          mode: aiMode ? 'ia' : 'normal',
          results: new Set(found.map((result) => result.patio.id)).size,
          dish: found.some((result) => result.section !== 'LUGAR'),
          open_now: openNow,
        });
        setAiNote(note);
        setAiOrder(order);
        setAnsweredQuery(submittedQuery);
        setSearchRunning(false);
      }
    })().catch(() => {
      if (cancelled) return;
      setAnsweredQuery(submittedQuery);
      setSearchRunning(false);
      Alert.alert(noWidow('No pudimos completar la búsqueda'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    });

    return () => {
      cancelled = true;
    };
  }, [submittedQuery, allPatios, aiMode]);

  // Los lugares llegan cuando llegan (22 dic 2026): antes el Mapa se tapaba al menos 0.9 s con
  // una rueda aunque ya estuvieran. Los pines aparecen sobre el mapa, como en Apple Maps.
  // Al volver al Mapa (23 dic 2026; Parco: «¿es cuestión de que carguen bien o es porque es lenta la
  // app?»), los que ya se sabían salen de una vez y se piden una sola vez por visita (antes dos, y
  // cada visita empezaba sin ninguno). Si la petición falla, se quedan los que había; sin ninguno, el
  // Mapa lo dice y deja reintentar (28 dic 2026: antes se veía vacío sin explicación).
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);
  const loadPlaces = useCallback(() => {
    const ask = () => fetchPublicFonditas({ throwOnError: true });
    return (__DEV__ ? import('@/lib/demo').then((demo) => demo.seedDemoFoodie()).then(ask) : ask())
      .then((patios) => { if (alive.current) { setAllPatios(patios); setLoadFailed(false); } })
      .catch(() => { if (alive.current) setLoadFailed(true); })
      .finally(() => { if (alive.current) setInitialLoading(false); });
  }, []);
  const retryPlaces = useCallback(() => {
    setPlacesRetrying(true);
    void loadPlaces().finally(() => { if (alive.current) setPlacesRetrying(false); });
  }, [loadPlaces]);
  useFocusEffect(
    useCallback(() => {
      let mounted = true;
      Promise.all([getFavoritePatioIds(), getSavedMapCategories()]).then(([ids, categories]) => {
        if (!mounted) return;
        setSavedIds(ids);
        setActiveSavedCategories(categories);
      }).catch(() => {});
      void loadPlaces();
      return () => {
        mounted = false;
      };
    }, [loadPlaces])
  );

  // Visitas reales (4 dic 2026, «Qué tan lleno» 100 % automático): el mapa le
  // pasa al teléfono los lugares que ya cargó, para vigilar los cercanos si la
  // persona dio la ubicación «Siempre».
  useEffect(() => {
    if (!allPatios.length) return;
    rememberVisitPlaces(allPatios, getFonditaId() ?? null).catch(() => {});
  }, [allPatios]);

  // Con varias sucursales basta con que se vea una: antes, al alejarte de la principal, los
  // pines de las demás desaparecían aunque las tuvieras enfrente (13 dic 2026).
  const visiblePatios = useMemo(() => allPatios.filter(
    (patio) =>
      (activeSavedCategories.length === 0 ||
        (savedIds.includes(patio.id) && patio.categories.some((c) => activeSavedCategories.includes(c)))) &&
      !patio.offMap &&
      [patio, ...(patio.extraPositions ?? [])].some((point) => point.latitude !== 0 && inRegion(point, visibleRegion))
  ), [visibleRegion, allPatios, activeSavedCategories, savedIds]);

  const mapFilteredPatios = useMemo(
    () => activeSavedCategories.length === 0
      ? allPatios
      : allPatios.filter((patio) => savedIds.includes(patio.id) && patio.categories.some((c) => activeSavedCategories.includes(c))),
    [activeSavedCategories, allPatios, savedIds],
  );

  const clearSavedMapFilter = useCallback(async () => {
    setActiveSavedCategories([]);
    await setSavedMapCategories([]);
  }, []);

  const searchResults = useMemo(() => {
    const asked = submittedQuery.trim();
    if (!asked && !person) return [];
    // Con alguien en el buscador: lo que escribiste, solo en sus lugares; sin texto, todos ellos,
    // del más cercano al más lejano.
    const ofGiro = personGiro ? new Set(allPatios.filter((patio) => patio.categories.includes(personGiro)).map((patio) => patio.id)) : null;
    const his = person ? new Set(person.placeIds.filter((id) => !ofGiro || ofGiro.has(id))) : null;
    const found = !asked
      ? allPatios.filter((patio) => his!.has(patio.id)).map((patio) => placeMatch(patio, 60))
      : his ? liveResults.filter(({ patio }) => his.has(patio.id)) : liveResults;
    const far = new Map(found.map(({ patio }) => {
      const where = placeWhere(patio, searchFrom, { asked: submittedQuery });
      const km = where.km ?? distanceKm(searchFrom, where);
      return [patio.id, Number.isFinite(km) ? km : Number.MAX_VALUE];
    }));
    return [...found].sort((a, b) => {
      const ratingA = Number.parseFloat(a.patio.rating ?? '') || 0;
      const ratingB = Number.parseFloat(b.patio.rating ?? '') || 0;
      const nearer = far.get(a.patio.id)! - far.get(b.patio.id)!;
      // Lo que pidió la persona con la IA: «el mejor…» o «lo más cerca…» (16 dic 2026).
      if (aiMode && aiOrder === 'mejor') return ratingB - ratingA || nearer || b.score - a.score;
      if (aiMode && aiOrder === 'cerca') return nearer || b.score - a.score;
      // Relevance decides the tier; distance from where the search started
      // (`searchFrom`) orders equivalent matches. This prevents a nearby weak
      // tag from outranking an exact dish while keeping useful results walkable.
      const relevanceTierA = Math.floor(a.score / 20);
      const relevanceTierB = Math.floor(b.score / 20);
      if (relevanceTierA !== relevanceTierB) return relevanceTierB - relevanceTierA;
      return (aiMode ? ratingB - ratingA : 0) || nearer || b.score - a.score;
    });
  }, [aiMode, aiOrder, allPatios, liveResults, person, personGiro, searchFrom, submittedQuery]);

  const matchingPatioIds = useMemo(() => new Set(searchResults.map((result) => result.patio.id)), [searchResults]);
  const isFiltering = submittedQuery.trim().length > 0 || person !== null;
  const idleMode = !searchActive && !showHeader && !isFiltering;

  const topMatchPerPatio = useMemo(() => {
    const seen = new Set<string>();
    return searchResults.filter((result) => {
      if (seen.has(result.patio.id)) return false;
      seen.add(result.patio.id);
      return true;
    });
  }, [searchResults]);

  const savedPatios = useMemo(
    () => allPatios.filter((patio) => savedIds.includes(patio.id)),
    [allPatios, savedIds]
  );
  const selectedPatio = selectedId ? (allPatios.find((patio) => patio.id === selectedId) ?? null) : null;
  const featuredMatch = showHeader && isFiltering && selectedId
    ? (searchResults.find((result) => result.patio.id === selectedId) ?? null)
    : null;
  const selectedSaved = selectedId ? savedIds.includes(selectedId) : false;

  const selectPatio = useCallback((id: string) => {
    setSelectedId(id);
    setShowHeader(true);
    setSheetMode((current) => current ?? 'nearby');
  }, []);

  const deselect = useCallback(() => {
    setSelectedId(null);
    setShowHeader(false);
  }, []);

  const closeSheet = useCallback(() => {
    Keyboard.dismiss();
    setSheetMode(null);
    setSearchActive(false);
    setAiMode(false);
    setQuery('');
    setSubmittedQuery('');
    setPerson(null);
    setPersonGiro(null);
    deselect();
  }, [deselect]);

  const openNearby = useCallback(() => {
    Keyboard.dismiss();
    setSearchActive(false);
    setAiMode(false);
    setQuery('');
    setSubmittedQuery('');
    setPerson(null);
    setSheetMode('nearby');
    deselect();
  }, [deselect]);

  const openSaved = useCallback(() => {
    Keyboard.dismiss();
    setSearchActive(false);
    setAiMode(false);
    setQuery('');
    setSubmittedQuery('');
    setPerson(null);
    setSheetMode('saved');
    deselect();
  }, [deselect]);

  const toggleSaved = useCallback(async () => {
    if (!selectedId) return;
    try {
      const next = await toggleFavoritePatio(selectedId);
      setSavedIds(next);
      if (next.includes(selectedId)) void offerLunchReminderOnce();
    } catch {
      Alert.alert(noWidow('No pudimos guardar el lugar'), noWidow('Inténtalo otra vez.'));
    }
  }, [selectedId]);

  const handleShareSelected = useCallback(() => {
    if (!selectedPatio) return;
    const mapsUrl = `https://maps.apple.com/?q=${selectedPatio.latitude},${selectedPatio.longitude}`;
    Share.share({
      message: `${selectedPatio.name}\n${selectedPatio.categories[0] ?? 'Fondita'} · ${selectedPatio.area}\n${selectedPatio.open}\n\n${selectedPatio.address}\n${mapsUrl}`,
    });
  }, [selectedPatio]);

  const openSearch = useCallback(() => {
    // Focus is not a query. Keep the map quiet until la persona confirma la
    // búsqueda (ver `handleSubmitSearch`) — igual que Apple Maps y Google
    // Maps, que no mueven el mapa ni comprometen resultados solo por
    // escribir.
    setSheetMode(null);
    setSearchAutoFocus(true);
    setSearchActive(true);
    setTimeout(() => searchInputRef.current?.focus(), 80);
  }, []);

  const closeSearch = useCallback(() => {
    Keyboard.dismiss();
    setSearchActive(false);
    setAiMode(false);
    setQuery('');
    setSubmittedQuery('');
    setPerson(null);
    setSheetMode(null);
    deselect();
  }, [deselect]);

  const handleQueryChange = useCallback((text: string) => {
    setQuery(text);
    if (!text.trim()) {
      // Borrar el texto sí limpia de inmediato — no hay ambigüedad en
      // mostrar nada cuando el campo está vacío, a diferencia de escribir
      // texto nuevo sin confirmar, que debe dejar los resultados anteriores
      // en paz hasta que se confirme o se borre.
      setSubmittedQuery('');
      deselect();
    }
  }, [deselect]);

  const handleSubmitSearch = useCallback(() => {
    Keyboard.dismiss();
    setSubmittedQuery(query);
  }, [query]);

  // Para las pills de sugerencia rápida ("mole", "pozole"…) y la tiendita de una ficha: busca de
  // inmediato, como si se hubiera escrito y confirmado en un solo gesto — no basta con
  // `handleQueryChange` porque ya no dispara la búsqueda por sí sola (ver `submittedQuery`
  // arriba). Lo buscado siempre se ve en el buscador, como en Mapas, y sin teclado: antes la
  // tiendita dejaba los resultados sin buscador y los filtros flotando más abajo (QA de Parco,
  // 22 dic 2026).
  const searchFor = useCallback((text: string) => {
    Keyboard.dismiss();
    setSheetMode(null);
    setSearchAutoFocus(false);
    setSearchActive(true);
    setQuery(text);
    setSubmittedQuery(text);
    setPerson(null);
    deselect();
  }, [deselect]);

  // Desde su perfil: el buscador a la vista con su nombre, sin teclado ni texto, y sus lugares en
  // el mapa; el panel con todos ellos sube al tocar el buscador (el Mapa lo deja abajo).
  const showPerson = useCallback((next: PersonOnMap, giro?: string) => {
    Keyboard.dismiss();
    setSheetMode(null);
    setSearchAutoFocus(false);
    setSearchActive(true);
    setAiMode(false);
    setQuery('');
    setSubmittedQuery('');
    setPerson(next);
    setPersonGiro(giro ?? null);
    deselect();
  }, [deselect]);

  // Quitar a la persona deja lo que escribiste buscando en todo el mapa, como quitar un token en Mail.
  const removePerson = useCallback(() => {
    setPerson(null);
    setPersonGiro(null);
    deselect();
  }, [deselect]);

  // Quitar el giro deja a la persona: todos sus lugares.
  const removePersonGiro = useCallback(() => {
    setPersonGiro(null);
    deselect();
  }, [deselect]);

  // La ✕ del buscador borra todo: el texto y a la persona, como en iOS.
  const clearSearch = useCallback(() => {
    setQuery('');
    setSubmittedQuery('');
    setPerson(null);
    deselect();
  }, [deselect]);

  return {
    activeSavedCategories,
    aiMode,
    aiNote,
    allPatios,
    clearSavedMapFilter,
    clearSearch,
    closeSheet,
    closeSearch,
    deselect,
    featuredMatch,
    handleQueryChange,
    handleSubmitSearch,
    searchFor,
    searchAutoFocus,
    handleShareSelected,
    here,
    idleMode,
    initialLoading,
    isFiltering,
    markMapMoved,
    matchingPatioIds,
    mapFilteredPatios,
    openSearch,
    openNearby,
    openSaved,
    person,
    personGiro,
    placesFailed: loadFailed && allPatios.length === 0,
    placesRetrying,
    retryPlaces,
    query,
    submittedQuery,
    savedIds,
    savedPatios,
    searchActive,
    searchFrom,
    searchInputRef,
    searchPending,
    searchUnanswered,
    removePerson,
    removePersonGiro,
    setAiMode,
    selectPatio,
    selectedId,
    selectedPatio,
    selectedSaved,
    setVisibleRegion,
    sheetMode,
    showHeader,
    showPerson,
    toggleSaved,
    topMatchPerPatio,
    visiblePatios,
  };
}
