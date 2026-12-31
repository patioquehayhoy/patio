import { router, Stack } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { BusinessTypePicker, typesFromLabels } from '@/components/business-type-picker';
import { LoadError } from '@/components/load-error';
import { Loading } from '@/components/loading';
import { NavBar } from '@/components/nav-bar';
import { ListShape } from '@/components/placeholder';
import { TextButton } from '@/components/text-button';
import { TYPE_CHANGE_LIMIT_MESSAGE, writeErrorMessage } from '@/lib/content-safety';
import { setTipoNegocio } from '@/lib/menu-store';
import { nameLockEnd } from '@/lib/name-changes';
import { goBack } from '@/lib/navigation';
import { categoryLabel, type BusinessType } from '@/lib/smart-setup';
import { supabase } from '@/lib/supabase';
import { Layout, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { getFonditaId } from '@/lib/user-store';

type Choice = { tipos: BusinessType[]; otroGiro?: string };

/**
 * Tipo de lugar (Parco, 28 dic 2026): se cambia aquí con el mismo selector del alta, hasta dos
 * veces cada 14 días, como el nombre (el servidor lo cumple, migración 20261228210000). Antes se
 * pedía a soporte y el servidor ignoraba el cambio sin decir nada.
 */
export default function TipoLugarScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const negocioId = getFonditaId();
  const [saved, setSaved] = useState<Choice | null>(null);
  const [choice, setChoice] = useState<Choice>({ tipos: [] });
  const [lockedUntil, setLockedUntil] = useState<Date | null>(null);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!negocioId) { setSaved({ tipos: [] }); return; }
    let active = true;
    const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
    Promise.all([
      supabase.from('negocios').select('categorias, tipo_negocio').eq('id', negocioId).single(),
      supabase.from('negocio_type_history').select('changed_at').eq('negocio_id', negocioId).gte('changed_at', since),
    ]).then(([place, history]) => {
      if (!active) return;
      if (place.error) throw place.error;
      const labels = (place.data?.categorias as string[] | null) ?? [];
      const current = labels.length ? typesFromLabels(labels) : { tipos: place.data?.tipo_negocio ? [place.data.tipo_negocio as BusinessType] : [] };
      setSaved(current);
      setChoice(current);
      setLockedUntil(nameLockEnd((history.data ?? []).map((row: { changed_at: string }) => row.changed_at)));
      setFailed(false);
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [negocioId, attempt]);

  const key = (value: Choice) => `${value.tipos.join(',')}|${value.tipos.includes('otro') ? value.otroGiro?.trim() ?? '' : ''}`;
  const changed = !!saved && key(choice) !== key(saved);
  const missing = !choice.tipos.length ? 'Elige el tipo de lugar' : choice.tipos.includes('otro') && !choice.otroGiro?.trim() ? 'Escribe de qué es' : null;

  const save = async () => {
    if (!changed) { goBack('/perfil-editar'); return; }
    if (missing) { Alert.alert(missing); return; }
    if (!negocioId) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('negocios').update({
        tipo_negocio: choice.tipos[0],
        categorias: choice.tipos.map((id) => categoryLabel(id, choice.otroGiro)),
      }).eq('id', negocioId);
      if (error) throw error;
      setTipoNegocio(choice.tipos[0]);
      goBack('/perfil-editar');
    } catch (error) {
      const limited = String((error as { message?: string })?.message ?? '').includes('TYPE_CHANGE_LIMIT');
      Alert.alert('No se guardó', limited ? TYPE_CHANGE_LIMIT_MESSAGE : writeErrorMessage(error, 'Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setSaving(false);
    }
  };

  const locked = !!lockedUntil;
  return (
    <View style={[s.container, { paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={[s.content, { paddingBottom: insets.bottom + Layout.end }]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        {failed ? (
          <LoadError title="No pudimos ver tu tipo de lugar" onRetry={() => { setFailed(false); setAttempt((n) => n + 1); }} />
        ) : !saved ? (
          <Loading label="Cargando tu tipo de lugar" shape={<ListShape rows={[13]} sub={false} label={false} />} />
        ) : (
          <>
            <Text style={s.note}>{noWidow(locked
              ? `Ya lo cambiaste dos veces. Podrás cambiarlo a partir del ${lockedUntil!.toLocaleDateString('es-MX', { day: 'numeric', month: 'long' })}.`
              : 'Así te encuentran por lo que preparas. Elige hasta tres; puedes cambiarlo dos veces cada 14 días.')}</Text>
            <BusinessTypePicker tipos={choice.tipos} otroGiro={choice.otroGiro} onChange={setChoice} disabled={locked} />
          </>
        )}
      </FadeScrollView>
      <NavBar floating title="Tipo de lugar" onBack={() => (router.canGoBack() ? router.back() : goBack('/perfil-editar'))}
        right={saved && !locked ? <TextButton label="Listo" tone="accent" busy={saving} onPress={() => { void save(); }} /> : undefined} />
      </BackLight>
    </View>
  );
}

const makeStyles = (t: ReturnType<typeof useTheme>['theme']) => StyleSheet.create({
  container: { flex: 1, backgroundColor: t.bg },
  content: { flexGrow: 1, paddingHorizontal: Layout.screen, paddingTop: 8 },
  note: { ...Type.note, color: t.textSecondary, marginBottom: 12, marginHorizontal: 12 },
});
