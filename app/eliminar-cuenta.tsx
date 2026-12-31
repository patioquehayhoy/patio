import { router, Stack } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { Button } from '@/components/button';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { NavBar } from '@/components/nav-bar';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { deleteAccount } from '@/lib/account-session';
import { openStoreSubscriptions } from '@/lib/billing';
import { getMyPlan } from '@/lib/business-pro';
import { supabase } from '@/lib/supabase';
import { Layout, Type, useTheme, type Theme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

// Eliminar la cuenta (Parco, 5 dic 2026): Ajustes → Tu cuenta → al final. Un panel completo
// que dice qué se va antes de borrar nada. Apple pide que la cuenta se pueda borrar desde la
// app (App Review 5.1.1(v)) y, si se paga una suscripción, avisar que la tienda sigue cobrando
// hasta cancelarla y llevar ahí: «Administrar suscripción». «Eliminar cuenta» confirma una
// vez más, como todo lo que no se deshace, y regresa a la entrada.

type Scope = { userId: string; business: string | null; storePro: boolean };

async function loadScope(): Promise<Scope> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw new Error('Sin sesión');
  const userId = data.session.user.id;
  // Con la cuenta se va el negocio del que es dueño (no el de un equipo al que pertenece).
  const [owned, plan] = await Promise.all([
    supabase.from('negocios').select('nombre').eq('owner_id', userId).limit(1),
    getMyPlan().catch(() => null),
  ]);
  if (owned.error) throw owned.error;
  const business = ((owned.data ?? []) as { nombre: string | null }[]).map((row) => row.nombre?.trim()).find(Boolean) ?? null;
  return { userId, business, storePro: plan?.source === 'store' };
}

export default function DeleteAccountScreen() {
  const { theme } = useTheme();
  const s = makeStyles(theme);
  const insets = useSafeAreaInsets();
  const [scope, setScope] = useState<Scope | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const load = useCallback(() => {
    setFailed(false);
    loadScope().then(setScope).catch(() => setFailed(true));
  }, []);
  useEffect(() => { load(); }, [load]);

  const remove = async (userId: string) => {
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    try {
      await deleteAccount(userId);
      // Sin camino de regreso a los ajustes de una cuenta que ya no existe.
      if (router.canDismiss()) router.dismissAll();
      router.replace('/entrada');
    } catch (error) {
      Alert.alert(noWidow('No pudimos eliminar tu cuenta'), noWidow(error instanceof Error ? error.message : 'Inténtalo otra vez.'));
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  const confirm = (userId: string) => Alert.alert(
    noWidow('¿Eliminar tu cuenta?'),
    noWidow('Es para siempre: no se puede deshacer.'),
    [{ text: 'Cancelar', style: 'cancel' }, { text: 'Eliminar cuenta', style: 'destructive', onPress: () => { void remove(userId); } }],
  );

  const manage = () => {
    openStoreSubscriptions().catch(() => Alert.alert(noWidow('No pudimos abrir tus suscripciones'), noWidow(
      Platform.OS === 'android' ? 'Ábrelas en Google Play, en Pagos y suscripciones.' : 'Ábrelas en Ajustes del iPhone, en tu nombre y luego Suscripciones.',
    )));
  };
  const store = Platform.OS === 'android' ? 'Google Play' : 'Apple';

  return (
    <View style={[s.root, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      {!scope ? (
        failed ? <View style={[s.center, { paddingTop: Layout.nav, paddingBottom: insets.bottom }]}><LoadError title="No pudimos cargar tu cuenta" onRetry={load} /></View> : <Loading top={Layout.nav} label="Cargando tu cuenta" shape={<ListShape rows={4} label={false} intro={1} />} style={s.content} />
      ) : (
        <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]} showsVerticalScrollIndicator={false}>
          <Text style={s.lead} allowFontScaling={true}>{noWidow('Se borra para siempre, y con ella:')}</Text>
          <Group style={s.list}>
            <Row lead={<IconTile icon="person-circle-outline" />} title="Tu perfil" sub="Tu nombre, tu foto y tu descripción" />
            <Row lead={<IconTile icon="star-outline" />} title="Tus reseñas" sub="Con sus fotos y sus comentarios" />
            <Row lead={<IconTile icon="bookmark-outline" />} title="Lo que guardaste" sub="Tus listas y los lugares que sigues" />
            {!!scope.business && <Row lead={<IconTile icon="storefront-outline" />} title={scope.business} strong sub="Su ficha, sus menús, sus avisos y quienes lo siguen" />}
          </Group>

          {scope.storePro && <>
            <GroupLabel>Tu suscripción</GroupLabel>
            <Group padded>
              <Text style={s.notice} allowFontScaling={true}>
                {noWidow(`${store} te sigue cobrando Pro aunque borres tu cuenta. Cancélalo primero en tus suscripciones.`)}
              </Text>
              <Button label="Administrar suscripción" tone="neutral" onPress={manage} style={s.manage} />
            </Group>
          </>}

          <Button
            label="Eliminar cuenta"
            tone="danger"
            busy={busy}
            onPress={() => confirm(scope.userId)}
            accessibilityHint="Pide confirmar antes de borrar"
            style={s.delete}
          />
        </FadeScrollView>
      )}
      <NavBar floating title="Eliminar cuenta" onBack={() => (router.canGoBack() ? router.back() : router.replace('/tu-cuenta'))} />
      </BackLight>
    </View>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    content: { paddingHorizontal: Layout.screen, paddingTop: 8 },
    lead: { ...Type.body, color: t.text },
    list: { marginTop: Layout.screen },
    notice: { ...Type.body, color: t.text },
    manage: { marginTop: Layout.inset },
    delete: { marginTop: Layout.end },
  });
}
