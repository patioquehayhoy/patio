import { router, Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackLight } from '@/components/back-light';
import { FadeScrollView } from '@/components/top-content-fade';
import { EmptyState } from '@/components/empty-state';
import { Group, IconTile, Row } from '@/components/group';
import { LoadError } from '@/components/load-error';
import { NavBar } from '@/components/nav-bar';
import { SuggestionRows, usePeopleSuggestions } from '@/components/people-suggestions';
import { Loading } from '@/components/loading';
import { ListShape } from '@/components/placeholder';
import { useFlag } from '@/lib/flags';
import { getMyReferrals, referralLine, shareInvite, type ReferralSummary } from '@/lib/invites';
import { Layout, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';

/**
 * «Sugerencias para ti» completo (16 dic 2026): el «Ver todo» de Actividad y de tus seguidos, y
 * a donde llegas al usar un código de invitación (quien te invitó sale primero). A pantalla
 * completa y con ✕, como «Personas que sigues». Arriba, «Invita a tus amigos».
 */
export default function PeoplePanel() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const state = usePeopleSuggestions(30);
  const invites = useFlag('invitaciones');
  const [referrals, setReferrals] = useState<ReferralSummary | null>(null);
  const [sharing, setSharing] = useState(false);
  useEffect(() => {
    if (!invites) return;
    let active = true;
    getMyReferrals().then((summary) => { if (active) setReferrals(summary); }).catch(() => {});
    return () => { active = false; };
  }, [invites]);

  const close = () => { if (router.canGoBack()) router.back(); else router.replace('/explorar'); };
  const invite = async () => {
    if (sharing) return;
    setSharing(true);
    try {
      await shareInvite('amigos');
    } catch {
      Alert.alert(noWidow('No pudimos compartir'), noWidow('Entra a tu cuenta y revisa tu conexión.'));
    } finally {
      setSharing(false);
    }
  };

  return (
    <View style={[s.root, { backgroundColor: theme.bg, paddingTop: insets.top }]}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Lo que sube se desvanece bajo la barra (QA de Parco, 31 dic 2026). */}
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav} contentContainerStyle={{ flexGrow: 1, paddingHorizontal: Layout.screen, paddingBottom: insets.bottom + Layout.end }}>
        {invites && (
          <Group plain>
            <Row lead={<IconTile icon="person-add-outline" color={theme.accent} />} title="Invita a tus amigos" strong
              sub={referralLine('amigos', referrals)} disabled={sharing} onPress={() => { void invite(); }} chevron />
          </Group>
        )}
        {state.people === null ? (
          <Loading label="Cargando personas" shape={<ListShape rows={6} lead="round" right="button" label={false} plain />} />
        ) : state.failed && !state.people.length ? (
          <LoadError title="No pudimos cargar las sugerencias" onRetry={() => { void state.reload(); }} />
        ) : !state.people.length ? (
          <EmptyState icon="people-outline" title="Sigue a más gente y aquí salen otras que quizá conozcas." />
        ) : (
          <SuggestionRows state={state} people={state.people} />
        )}
      </FadeScrollView>
      <NavBar floating title="Sugerencias para ti" icon="close" backLabel="Cerrar" onBack={close} />
      </BackLight>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1 },
});
