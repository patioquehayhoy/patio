import { EmptyState } from '@/components/empty-state';
import { LoadError } from '@/components/load-error';
import { CompactButton } from '@/components/compact-button';
import { AvatarCircle } from '@/components/avatar-circle';
import { Group, GroupLabel, Row, Tile } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { PlaceIcon } from '@/components/place-icon';
import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContentSafetyMenu } from '@/components/content-safety-menu';
import { followProfile, getFollowStatus, unfollowProfile, type FollowStatus } from '@/lib/profile-privacy';
import { supabase } from '@/lib/supabase';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { DEMO_ME, demoList, isDemoFollowing, isDemoProfileId, setDemoFollow } from '@/lib/demo-community';
import { getPatioById } from '@/lib/patios';

type Collection = { id: string; title: string; description: string; owner_id: string };
type Place = { id: string; nombre: string };
type LoadState = 'loading' | 'ready' | 'missing' | 'error';

export default function PublicCollection() {
  const params = useLocalSearchParams<{ id: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [item, setItem] = useState<Collection | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  // Se sigue a la persona que armó la lista, como en Instagram se sigue la
  // cuenta y no cada publicación: sus listas viven en su perfil.
  const [ownerName, setOwnerName] = useState('');
  const [follow, setFollow] = useState<FollowStatus>('none');
  const [own, setOwn] = useState(false);
  const [state, setState] = useState<LoadState>('loading');
  const [saving, setSaving] = useState(false);
  const requestRef = useRef(0);
  const savingRef = useRef(false);

  const load = useCallback(async () => {
    const request = ++requestRef.current;
    setState('loading');
    setItem(null);
    setPlaces([]);
    setOwnerName('');
    setFollow('none');
    setOwn(false);
    try {
      if (!id) { setState('missing'); return; }
      // Lista de ejemplo (solo en desarrollo, lib/demo-community).
      if (isDemoProfileId(id)) {
        const list = demoList(id);
        if (!list) { setState('missing'); return; }
        setItem({ id: list.id, title: list.title, description: list.description, owner_id: list.ownerId });
        setPlaces(list.placeIds.flatMap((placeId) => { const place = getPatioById(placeId); return place ? [{ id: place.id, nombre: place.name }] : []; }));
        setOwnerName(list.ownerName);
        setOwn(list.ownerId === DEMO_ME.id);
        setFollow(isDemoFollowing(list.ownerId) ? 'accepted' : 'none');
        setState('ready');
        return;
      }
      const [collection, rows, auth] = await Promise.all([
        supabase.from('collections').select('id,title,description,owner_id').eq('id', id).maybeSingle(),
        supabase.from('collection_places').select('negocio_id,sort_order,negocios(id,nombre,categorias)').eq('collection_id', id).order('sort_order'),
        supabase.auth.getUser(),
      ]);
      if (request !== requestRef.current) return;
      if (collection.error || rows.error) throw new Error('Collection unavailable');
      if (!collection.data) { setState('missing'); return; }
      const user = auth.data.user;
      const [owner, relation] = await Promise.all([
        supabase.from('user_profiles').select('display_name').eq('user_id', collection.data.owner_id).maybeSingle(),
        getFollowStatus(collection.data.owner_id),
      ]);
      if (request !== requestRef.current) return;
      setOwnerName(owner.data?.display_name?.trim() ?? '');
      setFollow(relation);
      setItem(collection.data);
      setPlaces((rows.data ?? []).flatMap((row): Place[] => {
        const place = Array.isArray(row.negocios) ? row.negocios[0] : row.negocios;
        return place ? [place as Place] : [];
      }));
      setOwn(user?.id === collection.data.owner_id);
      setState('ready');
    } catch {
      if (request === requestRef.current) setState('error');
    }
  }, [id]);

  useFocusEffect(useCallback(() => {
    void load();
    return () => { requestRef.current += 1; };
  }, [load]));

  const toggleFollow = async () => {
    if (!item || own || savingRef.current) return;
    if (isDemoProfileId(item.id)) {
      setDemoFollow({ userId: item.owner_id, name: ownerName }, follow === 'none');
      setFollow(follow === 'none' ? 'accepted' : 'none');
      return;
    }
    savingRef.current = true;
    setSaving(true);
    const request = requestRef.current;
    try {
      const { data, error } = await supabase.auth.getUser();
      if (request !== requestRef.current) return;
      if (!data.user || data.user.is_anonymous) {
        router.push({ pathname: '/comunidad-acceso', params: { returnTo: `/coleccion-publica/${id}` } });
        return;
      }
      if (error) throw error;
      if (follow === 'none') {
        const next = await followProfile(item.owner_id);
        if (request === requestRef.current) setFollow(next);
      } else {
        await unfollowProfile(item.owner_id);
        if (request === requestRef.current) setFollow('none');
      }
    } catch {
      if (request === requestRef.current) Alert.alert(noWidow('No se pudo actualizar'), noWidow('Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const share = async () => {
    if (!item) return;
    try {
      await Share.share({ message: `${item.title}\npatio://coleccion-publica/${item.id}` });
    } catch {
      Alert.alert(noWidow('No se pudo compartir'), noWidow('Inténtalo otra vez.'));
    }
  };
  const back = () => { if (router.canGoBack()) router.back(); else router.replace('/explorar'); };
  const blocked = () => { requestRef.current += 1; setItem(null); setPlaces([]); setFollow('none'); setState('missing'); };
  const firstName = ownerName.split(/\s+/)[0] ?? '';
  const followLabel = follow === 'accepted' ? 'Siguiendo' : follow === 'pending' ? 'Solicitado' : firstName ? `Seguir a ${firstName}` : 'Seguir';

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      <NavBar onBack={back} style={s.nav} right={item ? (
        <View style={s.navActions}>
          <TouchableOpacity activeOpacity={0.7} style={s.navButton} accessibilityRole="button" accessibilityLabel="Compartir lista" onPress={share}><Ionicons name="share-outline" size={20} color={theme.text} /></TouchableOpacity>
          {!own && <ContentSafetyMenu targetType="collection" targetId={item.id} authorId={item.owner_id} onBlocked={blocked} />}
        </View>
      ) : undefined} />
      {state === 'loading' ? <ActivityIndicator style={s.feedback} color={theme.textSecondary} accessibilityLabel="Cargando lista" /> : state !== 'ready' ? (
        state === 'error'
          ? <LoadError title="No pudimos cargar esta lista" onRetry={() => { void load(); }} />
          : <EmptyState icon="list-outline" title="Esta lista no está disponible" />
      ) : item && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + Layout.end }}>
          <Text style={[s.title, { color: theme.text }]}>{noWidow(item.title)}</Text>
          {!!item.description && <Text style={[s.desc, { color: theme.textSecondary }]}>{noWidow(item.description)}</Text>}
          {!own && <CompactButton style={s.button} tone={follow === 'none' ? 'accent' : 'neutral'} label={followLabel} busy={saving} selected={follow !== 'none'} onPress={toggleFollow}
            accessibilityLabel={follow === 'accepted' ? `Dejar de seguir a ${ownerName || 'esta persona'}` : follow === 'pending' ? 'Retirar solicitud para seguir' : `Seguir a ${ownerName || 'esta persona'}`} />}
          <GroupLabel>De</GroupLabel>
          <Group>
            <Row lead={<AvatarCircle name={ownerName || '?'} backgroundColor={theme.surface2} textColor={theme.textSecondary} />} title={ownerName ? ownerName : 'Quien la armó'} strong sub="Ver perfil" chevron
              accessibilityLabel={ownerName ? `Ver perfil de ${ownerName}` : 'Ver perfil de quien la armó'} onPress={() => router.push({ pathname: '/foodie/[id]', params: { id: item.owner_id } })} />
          </Group>
          {!!places.length && <GroupLabel right={String(places.length)}>En esta lista</GroupLabel>}
          <Group>
            {places.map((place) => <Row key={place.id} lead={<Tile><PlaceIcon size={22} color={theme.textSecondary} /></Tile>} title={place.nombre} strong chevron accessibilityLabel={`Abrir ${place.nombre}`} onPress={() => router.push(`/patio/${place.id}`)} />)}
          </Group>
          {!places.length && <Text style={[s.desc, { color: theme.textSecondary }]}>{noWidow('Esta lista todavía no tiene lugares disponibles.')}</Text>}
        </ScrollView>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: Layout.screen },
  nav: { marginHorizontal: -Layout.screen },
  navButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  navActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  feedback: { alignItems: 'center', marginTop: 48 },
  title: { ...Type.screen, marginTop: 4 },
  desc: { ...Type.body, marginTop: 8 },
  button: { alignSelf: 'flex-start', marginTop: 16 },
});
