import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, RefreshControl, Share, StyleSheet, Text, TextInput, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeScrollView } from '@/components/top-content-fade';
import { BackLight } from '@/components/back-light';
import { LoadError } from '@/components/load-error';
import { Segmented } from '@/components/choice';
import { closeOpenSwipeRow, closeSwipeRowOnTouch, SwipeRow } from '@/components/swipe-row';
import { Button } from '@/components/button';
import { TextButton, textButtonText } from '@/components/text-button';
import { Group, GroupLabel, IconTile, Row } from '@/components/group';
import { NavBar } from '@/components/nav-bar';
import { AvatarCircle } from '@/components/avatar-circle';
import { SettingsGroup, SettingsRow, settingsColors } from '@/components/settings-list';
import { Loading } from '@/components/loading';
import { BusySwap } from '@/components/busy';
import { ListShape } from '@/components/placeholder';
import { getFonditaName } from '@/lib/menu-store';
import {
  cancelInvite, getMyRole, getTeam, inviteMessage, inviteToTeam, isValidEmail, removeFromTeam,
  ROLE_HELP, ROLE_LABEL, teamErrorMessage, type MyRole, type TeamEntry, type TeamRole,
} from '@/lib/team';
import { Layout, Radius, type Theme, Type, useTheme } from '@/lib/theme';
import { noWidow } from '@/lib/typography';
import { supabase } from '@/lib/supabase';
import { usePullRefresh } from '@/lib/use-pull-refresh';
import { getFonditaId } from '@/lib/user-store';

// Equipo del negocio (fase 1, docs/SUCURSALES_Y_EQUIPO_2026-11-23.md §3):
// cada persona entra con su propio correo y el dueño la invita con un rol.
// Nunca se comparte la cuenta. Quien invita le manda el mensaje por donde
// quiera (WhatsApp, SMS) con la hoja de compartir del sistema.
export default function EquipoScreen() {
  const { theme } = useTheme();
  const s = useMemo(() => makeStyles(theme), [theme]);
  const sc = settingsColors(theme);
  const insets = useSafeAreaInsets();
  const negocioId = getFonditaId();
  const [team, setTeam] = useState<TeamEntry[]>([]);
  const [me, setMe] = useState<MyRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<TeamRole>('administrador');
  const [inviting, setInviting] = useState(false);
  const [inviteError, setInviteError] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [myUserId, setMyUserId] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!negocioId) { setLoading(false); return; }
    try {
      const [people, mine, session] = await Promise.all([getTeam(negocioId), getMyRole(negocioId), supabase.auth.getSession()]);
      setTeam(people);
      setMe(mine);
      setMyUserId(session.data.session?.user.id ?? null);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [negocioId]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const pull = usePullRefresh(load);

  const canManage = me?.rol === 'propietario';
  const businessName = getFonditaName();

  const shareInvite = async (to: string) => {
    await Share.share({ message: inviteMessage(businessName, to) }).catch(() => {});
  };

  const invite = async () => {
    if (!negocioId || inviting) return;
    if (!isValidEmail(email)) { setInviteError('Revisa el correo: le falta algo.'); return; }
    setInviting(true);
    setInviteError('');
    const to = email.trim().toLowerCase();
    try {
      await inviteToTeam(negocioId, to, role);
      setEmail('');
      await load();
      await shareInvite(to);
    } catch (error) {
      // Si la invitación sí quedó (se perdió la respuesta), se ofrece mandarla.
      const pending = await getTeam(negocioId).then((entries) => entries.some((entry) => entry.kind === 'invite' && entry.email.toLowerCase() === to), () => false);
      if (pending) {
        setEmail('');
        await load();
        await shareInvite(to);
        return;
      }
      setInviteError(teamErrorMessage(error, 'No pudimos invitar. Revisa tu conexión e inténtalo otra vez.'));
    } finally {
      setInviting(false);
    }
  };

  const remove = (entry: Extract<TeamEntry, { kind: 'person' }>, self: boolean) => {
    Alert.alert(
      noWidow(self ? 'Salir del equipo' : `Quitar a ${entry.name}`),
      noWidow(self ? 'Dejarás de publicar y de ver Hoy de este negocio.' : 'Ya no podrá publicar ni ver Hoy de este negocio.'),
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: self ? 'Salir' : 'Quitar', style: 'destructive', onPress: async () => {
            setBusy(entry.id);
            try {
              await removeFromTeam(entry.id);
              if (self) { router.replace('/'); return; }
              await load();
            } catch (error) {
              Alert.alert(noWidow('No se guardó el cambio'), noWidow(teamErrorMessage(error, 'Revisa tu conexión e inténtalo otra vez.')));
            } finally {
              setBusy(null);
            }
          },
        },
      ],
    );
  };

  const inviteActions = (entry: Extract<TeamEntry, { kind: 'invite' }>) => {
    Alert.alert(entry.email, noWidow(`Invitación como ${ROLE_LABEL[entry.role].toLowerCase()}.`), [
      { text: 'Volver a mandar el mensaje', onPress: () => { void shareInvite(entry.email); } },
      {
        text: 'Cancelar invitación', style: 'destructive', onPress: async () => {
          setBusy(entry.id);
          try { await cancelInvite(entry.id); await load(); } catch (error) {
            Alert.alert(noWidow('No se canceló la invitación'), noWidow(teamErrorMessage(error, 'Revisa tu conexión e inténtalo otra vez.')));
          } finally { setBusy(null); }
        },
      },
      { text: 'Cerrar', style: 'cancel' },
    ]);
  };

  const people = team.filter((entry): entry is Extract<TeamEntry, { kind: 'person' }> => entry.kind === 'person');
  const invites = team.filter((entry): entry is Extract<TeamEntry, { kind: 'invite' }> => entry.kind === 'invite');
  const mySelf = people.find((entry) => !entry.principal && entry.userId === myUserId) ?? null;

  return (
    <KeyboardAvoidingView style={[s.root, { paddingTop: insets.top }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ headerShown: false }} />
      <BackLight>
      <FadeScrollView top={insets.top} under={Layout.nav}
        keyboardShouldPersistTaps="handled"
        onScrollBeginDrag={() => closeOpenSwipeRow()}
        onTouchStart={(event) => closeSwipeRowOnTouch(event.nativeEvent.pageX, event.nativeEvent.pageY)}
        refreshControl={<RefreshControl refreshing={pull.refreshing} onRefresh={pull.onRefresh} tintColor={theme.textSecondary} />}
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: Layout.screen, paddingTop: 8, paddingBottom: insets.bottom + Layout.end }}
        showsVerticalScrollIndicator={false}>
        <Text style={s.lead}>{noWidow('Cada persona entra con su propio correo. Nadie comparte su cuenta.')}</Text>

        {loading ? <Loading label="Cargando el equipo" shape={<ListShape rows={3} lead="round" />} /> : failed ? (
          <LoadError title="No pudimos cargar tu equipo" onRetry={() => { setLoading(true); void load(); }} />
        ) : (
          <>
            <GroupLabel first>Personas</GroupLabel>
            <Group>
              {people.map((entry) => {
                const removable = canManage && !entry.principal && (entry.role === 'administrador' || me?.principal);
                const sub = entry.principal ? 'Propietario principal' : ROLE_LABEL[entry.role];
                const row = (
                  <Row
                    key={entry.id}
                    lead={<AvatarCircle name={entry.name} backgroundColor={theme.surface2} textColor={theme.textSecondary} />}
                    title={entry.name}
                    strong
                    sub={sub}
                    detail={entry.email && entry.email !== entry.name ? entry.email : undefined}
                    right={removable ? (
                      <TouchableOpacity activeOpacity={0.7} onPress={() => remove(entry, false)} disabled={busy !== null} hitSlop={8}
                        accessibilityRole="button" accessibilityLabel={`Quitar a ${entry.name} del equipo`} accessibilityState={{ disabled: busy !== null, busy: busy === entry.id }} style={s.rowAction}>
                        <BusySwap busy={busy === entry.id} color={theme.danger}><Text style={textButtonText(theme, 'danger', 15)}>Quitar</Text></BusySwap>
                      </TouchableOpacity>
                    ) : undefined}
                  />
                );
                return removable ? (
                  <SwipeRow key={entry.id} enabled={busy === null} background={[theme.surface]} actions={[{ label: 'Quitar', color: theme.danger, accessibilityLabel: `Quitar a ${entry.name} del equipo`, onPress: () => remove(entry, false) }]}>
                    {row}
                  </SwipeRow>
                ) : row;
              })}
              {invites.map((entry) => {
                const days = Math.max(1, Math.ceil((new Date(entry.expiresAt).getTime() - Date.now()) / 86_400_000));
                return (
                  <Row
                    key={entry.id}
                    lead={<IconTile icon="mail-outline" />}
                    title={entry.email}
                    strong
                    sub={`${ROLE_LABEL[entry.role]} · invitación pendiente`}
                    detail={`Vence en ${days} ${days === 1 ? 'día' : 'días'}`}
                    right={<Ionicons name="ellipsis-horizontal" size={20} color={theme.textMute} />}
                    busy={busy === entry.id}
                    onPress={() => inviteActions(entry)}
                    disabled={busy !== null}
                    accessibilityLabel={`Invitación pendiente para ${entry.email}, ${ROLE_LABEL[entry.role]}, vence en ${days} ${days === 1 ? 'día' : 'días'}`}
                  />
                );
              })}
            </Group>

            {canManage && (
              <>
                <GroupLabel>Invitar</GroupLabel>
                <Group padded>
                  <Text style={s.fieldLabel}>Correo</Text>
                  <TextInput
                    style={s.input}
                    value={email}
                    onChangeText={(value) => { setEmail(value); if (inviteError) setInviteError(''); }}
                    placeholder="nombre@correo.com"
                    placeholderTextColor={theme.textMute}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="email"
                    textContentType="emailAddress"
                    returnKeyType="send"
                    onSubmitEditing={() => { void invite(); }}
                    accessibilityLabel="Correo de la persona"
                  />
                  {!!inviteError && <Text style={s.error}>{noWidow(inviteError)}</Text>}
                  <Text style={[s.fieldLabel, { marginTop: 16 }]}>Rol</Text>
                  <Segmented role="radio" value={role} onChange={setRole} options={[{ key: 'administrador', label: ROLE_LABEL.administrador }, { key: 'propietario', label: ROLE_LABEL.propietario }]} />
                  <Text style={s.help}>{noWidow(ROLE_HELP[role])}</Text>
                </Group>
                <Button label="Invitar" disabled={!email.trim()} busy={inviting} onPress={() => { void invite(); }} style={s.cta} />
                <Text style={s.help}>{noWidow('Después le mandas un mensaje con qué hacer. La invitación dura 7 días.')}</Text>

                <SettingsGroup c={sc}>
                  <SettingsRow c={sc} icon="time-outline" title="Registro de actividad" sub="Quién publicó o cambió algo, y a qué hora"
                    onPress={() => router.push('/registro-actividad')} />
                </SettingsGroup>
              </>
            )}

            {mySelf && (
              <TextButton label="Salir del equipo" tone="danger" onPress={() => remove(mySelf, true)} style={s.leave} />
            )}
          </>
        )}
      </FadeScrollView>
      <NavBar floating title="Equipo" onBack={() => router.canGoBack() ? router.back() : router.replace('/perfil')} />
      </BackLight>
    </KeyboardAvoidingView>
  );
}

function makeStyles(t: Theme) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: t.bg },
    lead: { ...Type.body, color: t.textSecondary, marginBottom: 8 },
    rowAction: { minHeight: 44, minWidth: 44, alignItems: 'flex-end', justifyContent: 'center' },
    fieldLabel: { fontSize: 13, lineHeight: 18, fontWeight: '700', color: t.text, marginBottom: 6 },
    input: { minHeight: Layout.field, borderRadius: Radius.control, borderCurve: 'continuous', paddingHorizontal: 16, fontSize: 16, color: t.text, backgroundColor: t.fill },
    error: { marginTop: 6, fontSize: 13, lineHeight: 18, color: t.danger },
    help: { marginTop: 8, fontSize: 13, lineHeight: 18, color: t.textSecondary },
    cta: { marginTop: 16 },
    leave: { marginTop: 32 },
  });
}
